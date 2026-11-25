import { PARTS } from '../assembly'
import systemsData from '../../data/systems.json'

const SYSTEMS = systemsData.systems

// Component id -> system id mapping (best-effort, based on components.js categories).
const COMPONENT_TO_SYSTEM = {
  carrosserie: 'body',
  portieres: 'body',
  vitres: 'body',
  retroviseurs: 'body',
  jantes: 'wheels',
  pneus: 'wheels',
  moteur: 'engine',
  transmission: 'transmission',
  radiateur: 'cooling',
  echappement: 'exhaust',
  chassis: 'chassis',
  suspension: 'suspension',
  freins: 'brakes',
  disques: 'brakes',
  etriers: 'brakes',
  habitacle: 'interior',
  sieges: 'interior',
  volant: 'interior',
  arceau: 'interior',
  harnais: 'interior',
  ecrans: 'interior',
  phares: 'lighting',
  feux_arriere: 'lighting',
}

export function systemById(id) {
  return SYSTEMS.find((s) => s.id === id) ?? null
}

export function systems() {
  return SYSTEMS
}

// Build a map: node name -> system id, by walking part subtrees is not trivial here,
// so we resolve at runtime using the mesh's auto3dPrimary component and part lookup.
export function resolveSystemForMesh(mesh) {
  // 1. Part lookup by meshNode ancestry: check if mesh name contains a part's meshNode
  const path = mesh.userData?.auto3dPath ?? ''
  for (const part of PARTS) {
    if (path.includes(part.meshNode)) return part.system
  }
  // 2. Component mapping
  const compId = mesh.userData?.auto3dPrimary
  if (compId && COMPONENT_TO_SYSTEM[compId]) return COMPONENT_TO_SYSTEM[compId]
  // 3. Fallback
  return 'body'
}

export default { systemById, systems, resolveSystemForMesh, COMPONENT_TO_SYSTEM }
