import { normalizeRecipe, PART_TYPES } from '../src/utils/recipe.js'

const ALLOWED_MIME = new Set(['image/png', 'image/jpeg', 'image/webp'])
// A 12 MB image becomes ~16 MB as base64 inside the JSON envelope.
const MAX_BODY_BYTES = 18 * 1024 * 1024

// Keep the constrained-decoding schema deliberately small. Gemini rejects
// schemas with long descriptions, numeric bounds or large array limits. The
// detailed semantics live in the prompt; normalizeRecipe() validates values.
const vec3 = () => ({ type: 'array', items: { type: 'number' } })

const responseSchema = {
  type: 'object',
  properties: {
    objectLabel: { type: 'string' },
    summary: { type: 'string' },
    limitations: { type: 'string' },
    parts: {
      type: 'array',
      items: {
        type: 'object',
        properties: {
          id: { type: 'string' },
          name: { type: 'string' },
          type: { type: 'string', enum: PART_TYPES },
          system: { type: 'string' },
          material: { type: 'string' },
          description: { type: 'string' },
          position: vec3(),
          rotation: vec3(),
          scale: vec3(),
          explode: vec3(),
          color: { type: 'string' },
          confidence: { type: 'number' },
        },
        required: [
          'id', 'name', 'type', 'system', 'material', 'description',
          'position', 'rotation', 'scale', 'explode', 'color', 'confidence',
        ],
      },
    },
  },
  required: ['objectLabel', 'summary', 'limitations', 'parts'],
}

const SYSTEM_PROMPT = `You are the scene planner for AUTO3D, a WebGL mechanical visualizer.
You receive one product/mechanical image and output a structured assembly recipe.

Rules:
- Identify every clearly visible major component. Return between 4 and 18 parts.
- Each part must map to one of the allowed primitive types. Prefer specific engine/brake/wheel types when they fit.
- Use generic block/cylinder/plate/tube/gear/sphere for parts that do not match a specific primitive.
- Do NOT invent hidden internal parts that are not suggested by the image.
- Coordinates are in model units, centred around [0,0,0]: x is horizontal in the image, y is vertical, z is depth (positive z is toward the viewer).
- Use z to express occlusion: visible foreground parts get larger z than background parts.
- Rotation values are DEGREES, not radians.
- Scale values are positive multipliers around the primitive's default size.
- Explode vectors point away from the assembly centre; each component should have a distinct direction.
- Colour must be a hex string like #c9cdd2. Use an empty string when uncertain.
- Base every assertion on the image. Mention uncertainty in "limitations".
- Never write Markdown. Return only JSON conforming to the schema.`

const USER_PROMPT = `Convert this image into a reusable AUTO3D assembly recipe.
Think in terms of separate selectable, explodable components, not a single mesh.
Cover all prominent visible components. Keep the geometry simple enough to render fluently in a browser.`

function readJsonBody(req, limit = MAX_BODY_BYTES) {
  return new Promise((resolve, reject) => {
    let size = 0
    let settled = false
    const chunks = []

    const fail = (error) => {
      if (settled) return
      settled = true
      reject(error)
      // Drain the rest of the request so the middleware can still send the
      // JSON error response instead of killing the socket mid-response.
      req.resume()
    }

    req.on('data', (chunk) => {
      if (settled) return
      size += chunk.length
      if (size > limit) {
        const error = new Error('Image payload is too large (18 MB max).')
        error.status = 413
        fail(error)
        return
      }
      chunks.push(chunk)
    })
    req.on('end', () => {
      if (settled) return
      settled = true
      try {
        resolve(JSON.parse(Buffer.concat(chunks).toString('utf8')))
      } catch {
        const error = new Error('Invalid JSON body.')
        error.status = 400
        reject(error)
      }
    })
    req.on('error', (error) => fail(error))
  })
}

function extractText(payload) {
  if (payload?.promptFeedback?.blockReason) {
    throw new Error(`Gemini blocked the request: ${payload.promptFeedback.blockReason}`)
  }
  const parts = payload?.candidates?.[0]?.content?.parts
  const text = Array.isArray(parts)
    ? parts.filter((part) => typeof part.text === 'string').map((part) => part.text).join('')
    : ''
  if (!text.trim()) throw new Error('Gemini returned an empty response.')
  return text
}

function parseJsonText(text) {
  const cleaned = text
    .replace(/^```json\s*/i, '')
    .replace(/^```\s*/i, '')
    .replace(/```\s*$/i, '')
    .trim()
  const start = cleaned.indexOf('{')
  const end = cleaned.lastIndexOf('}')
  if (start < 0 || end <= start) throw new Error('Gemini did not return a JSON object.')
  return JSON.parse(cleaned.slice(start, end + 1))
}

function sanitize(error, apiKey) {
  const raw = error instanceof Error ? error.message : String(error)
  return apiKey && raw.includes(apiKey) ? raw.split(apiKey).join('[redacted]') : raw
}

function isRecoverableModelError(error) {
  if ([404, 429, 503].includes(error.status)) return true
  if (error.name === 'TimeoutError' || error.name === 'AbortError') return true
  if (error.status !== 400) return false

  // Retry only 400s that concern the model or its constrained schema. A bad
  // image/payload is the same for every candidate and should fail immediately.
  const message = String(error?.message ?? error).toLowerCase()
  return /model|not found|unsupported|deprecated|high demand|overload|rate limit|quota|schema|constraint/i.test(
    message,
  )
}

async function callGemini({ apiKey, model, image }) {
  const url = `https://generativelanguage.googleapis.com/v1beta/models/${encodeURIComponent(model)}:generateContent?key=${encodeURIComponent(apiKey)}`
  const response = await fetch(url, {
    method: 'POST',
    headers: { 'Content-Type': 'application/json' },
    body: JSON.stringify({
      systemInstruction: { parts: [{ text: SYSTEM_PROMPT }] },
      contents: [
        {
          role: 'user',
          parts: [
            { text: USER_PROMPT },
            { inline_data: { mime_type: image.mimeType, data: image.data } },
          ],
        },
      ],
      generationConfig: {
        temperature: 0.2,
        maxOutputTokens: 8192,
        responseMimeType: 'application/json',
        responseSchema,
      },
    }),
    signal: AbortSignal.timeout(60000),
  })

  const payload = await response.json().catch(() => ({}))
  if (!response.ok) {
    const error = new Error(payload?.error?.message ?? `Gemini HTTP ${response.status}`)
    error.status = response.status
    throw error
  }
  return parseJsonText(extractText(payload))
}

export function createGeminiMiddleware({ apiKey, model } = {}) {
  const modelCandidates = [...new Set([
    model,
    'gemini-3.5-flash-lite',
    'gemini-3.8-flash',
    'gemini-4-hydrogen',
  ].filter(Boolean))]

  return async function analyzeImageMiddleware(req, res) {
    res.setHeader('Content-Type', 'application/json; charset=utf-8')

    if (req.method !== 'POST') {
      res.statusCode = 405
      res.end(JSON.stringify({ error: 'Use POST to analyze an image.' }))
      return
    }

    if (!apiKey) {
      res.statusCode = 503
      res.end(JSON.stringify({
        error: 'GEMINI_API_KEY is not configured. Add it to .env and restart the dev server.',
      }))
      return
    }

    try {
      const body = await readJsonBody(req)
      const image = body?.image
      if (!image || typeof image.data !== 'string' || !ALLOWED_MIME.has(image.mimeType)) {
        res.statusCode = 400
        res.end(JSON.stringify({ error: 'A PNG, JPEG or WEBP image is required.' }))
        return
      }

      let lastError
      let rawRecipe
      for (const candidate of modelCandidates) {
        try {
          rawRecipe = await callGemini({ apiKey, model: candidate, image })
          break
        } catch (error) {
          lastError = error
          if (!isRecoverableModelError(error)) throw error
        }
      }

      if (!rawRecipe) throw lastError ?? new Error('No Gemini model was available.')

      const recipe = normalizeRecipe(rawRecipe)
      if (!recipe.parts.length) {
        res.statusCode = 422
        res.end(JSON.stringify({
          error: 'No distinct components were detected. Try a clearer mechanical image.',
        }))
        return
      }

      res.statusCode = 200
      res.end(JSON.stringify({ recipe }))
    } catch (error) {
      console.error('[AUTO3D] Gemini analysis failed:', sanitize(error, apiKey))
      res.statusCode = error.status && error.status < 500 ? error.status : 502
      res.end(JSON.stringify({
        error: sanitize(error, apiKey) || 'Image analysis failed.',
      }))
    }
  }
}

export default createGeminiMiddleware
