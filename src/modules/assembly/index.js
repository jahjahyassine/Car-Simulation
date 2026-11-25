import partsData from '../../data/parts.json'
import systemsData from '../../data/systems.json'
import * as graph from './dependencyGraph.js'

export const PARTS = partsData.parts
export const SYSTEMS = systemsData.systems

export function partById(id) {
  return graph.getPart(PARTS, id)
}

export function systemById(id) {
  return SYSTEMS.find((s) => s.id === id) ?? null
}

export { graph }
export default { PARTS, SYSTEMS, partById, systemById, graph }
