import { normalizeRecipe } from '../utils/recipe'

function dataUrlToImage(image) {
  const dataUrl = typeof image === 'string' ? image : image?.dataUrl
  const match = /^data:([^;,]+);base64,(.*)$/s.exec(dataUrl ?? '')
  if (!match) throw new Error('The selected image could not be read.')
  return {
    mimeType: match[1],
    data: match[2],
  }
}

/**
 * Send the uploaded picture to the server-only Gemini proxy. The API key
 * never reaches the browser bundle.
 */
export async function analyzeImage(image, { signal } = {}) {
  const response = await fetch('/api/analyze-image', {
    method: 'POST',
    headers: { 'Content-Type': 'application/json' },
    body: JSON.stringify({ image: dataUrlToImage(image) }),
    signal,
  })

  const payload = await response.json().catch(() => ({}))
  if (!response.ok) {
    throw new Error(payload?.error ?? `Image analysis failed (HTTP ${response.status}).`)
  }

  return normalizeRecipe(payload.recipe)
}
