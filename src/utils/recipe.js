/**
 * Shared, browser-safe validation for the Gemini-generated assembly recipe.
 * The same module is used by the Vite server middleware and the React client,
 * so the schema cannot drift between the API and the renderer.
 */

export const PART_TYPES = [
  'block',
  'cylinder',
  'plate',
  'tube',
  'gear',
  'sphere',
  'bolt',
  'nut',
  'piston',
  'connectingRod',
  'crankshaft',
  'cylinderBlock',
  'cylinderHead',
  'oilPan',
  'gasket',
  'valve',
  'wheelAssembly',
  'brakeDisc',
  'brakeCaliper',
  'battery',
]

export const GENERATED_ID_PREFIX = 'gen-'

export const PART_TYPE_LABELS = {
  block: 'Bloc',
  cylinder: 'Cylindre',
  plate: 'Plaque',
  tube: 'Tube',
  gear: 'Engrenage',
  sphere: 'Sphère',
  bolt: 'Vis',
  nut: 'Écrou',
  piston: 'Piston',
  connectingRod: 'Bielle',
  crankshaft: 'Vilebrequin',
  cylinderBlock: 'Bloc moteur',
  cylinderHead: 'Culasse',
  oilPan: 'Carter',
  gasket: 'Joint',
  valve: 'Soupape',
  wheelAssembly: 'Roue',
  brakeDisc: 'Disque',
  brakeCaliper: 'Étrier',
  battery: 'Batterie',
}

export const MAX_PARTS = 24

const DEFAULTS = {
  position: [0, 0, 0],
  rotation: [0, 0, 0], // degrees in the recipe, radians in the scene
  scale: [1, 1, 1],
  explode: [0, 0, 0],
}

const LIMITS = {
  position: [-5, 5],
  rotation: [-180, 180],
  scale: [0.05, 8],
  explode: [-1, 1],
}

function clamp(value, min, max) {
  return Math.min(max, Math.max(min, value))
}

function finiteNumber(value, fallback, min, max) {
  const numeric = Number(value)
  return Number.isFinite(numeric) ? clamp(numeric, min, max) : fallback
}

function vector3(value, key) {
  const fallback = DEFAULTS[key]
  const [min, max] = LIMITS[key]
  if (!Array.isArray(value)) return [...fallback]
  return [0, 1, 2].map((index) => finiteNumber(value[index], fallback[index], min, max))
}

function text(value, fallback, maxLength = 320) {
  if (typeof value !== 'string') return fallback
  const trimmed = value.trim()
  return trimmed ? trimmed.slice(0, maxLength) : fallback
}

function slug(value) {
  return String(value ?? '')
    .normalize('NFD')
    .replace(/[\u0300-\u036f]/g, '')
    .toLowerCase()
    .replace(/[^a-z0-9]+/g, '-')
    .replace(/^-|-$/g, '')
    .slice(0, 36)
}

/**
 * Normalize any model output into the exact shape the renderer expects.
 * Unknown part types become a neutral block instead of crashing the scene.
 */
export function normalizeRecipe(input) {
  const source = input && typeof input === 'object' ? input : {}
  const usedIds = new Set()

  const parts = Array.isArray(source.parts)
    ? source.parts.slice(0, MAX_PARTS).map((raw, index) => {
        const item = raw && typeof raw === 'object' ? raw : {}
        const type = PART_TYPES.includes(item.type) ? item.type : 'block'
        const name = text(item.name, `${PART_TYPE_LABELS[type]} ${index + 1}`, 90)
        // Namespace generated parts so they can never be mistaken for a real
        // AUTO3D component id in the shared selection store.
        const baseId = slug(item.id) || slug(name) || `${type}-${index + 1}`
        let id = `${GENERATED_ID_PREFIX}${baseId}`
        while (usedIds.has(id)) id = `${id}-${index + 1}`
        usedIds.add(id)

        return {
          id,
          name,
          type,
          system: text(item.system, 'assembly', 60),
          material: text(item.material, 'metal', 60),
          description: text(item.description, '', 500),
          position: vector3(item.position, 'position'),
          rotation: vector3(item.rotation, 'rotation'),
          scale: vector3(item.scale, 'scale'),
          explode: vector3(item.explode, 'explode'),
          color: /^#[0-9a-f]{6}$/i.test(item.color) ? item.color.toLowerCase() : null,
          confidence: finiteNumber(item.confidence, 0.5, 0, 1),
        }
      })
    : []

  return {
    objectLabel: text(source.objectLabel, 'Assemblage détecté', 120),
    summary: text(source.summary, '', 900),
    limitations: text(source.limitations, '', 600),
    parts,
  }
}

export function getGeneratedPart(recipe, id) {
  if (!recipe || !id) return null
  return recipe.parts.find((part) => part.id === id) ?? null
}

export function explodeVector(part, amount = 1) {
  if (!part) return [0, 0, 0]
  return part.explode.map((value) => value * amount)
}
