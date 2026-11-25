import * as THREE from 'three'

export const VIEWS = [
  { id: 'front', label: 'Vue de face', dir: new THREE.Vector3(0, 0, 1), up: new THREE.Vector3(0, 1, 0) },
  { id: 'rear', label: 'Vue de derrière', dir: new THREE.Vector3(0, 0, -1), up: new THREE.Vector3(0, 1, 0) },
  { id: 'top', label: 'Vue de dessus', dir: new THREE.Vector3(0, 1, 0), up: new THREE.Vector3(0, 0, -1) },
  { id: 'bottom', label: 'Vue de dessous', dir: new THREE.Vector3(0, -1, 0), up: new THREE.Vector3(0, 0, 1) },
  { id: 'right', label: 'Vue de droite', dir: new THREE.Vector3(1, 0, 0), up: new THREE.Vector3(0, 1, 0) },
  { id: 'left', label: 'Vue de gauche', dir: new THREE.Vector3(-1, 0, 0), up: new THREE.Vector3(0, 1, 0) },
  { id: 'iso', label: 'Isométrique', dir: new THREE.Vector3(1, 1, 1).normalize(), up: new THREE.Vector3(0, 1, 0) },
]

// Project a 3D point to 2D for a given view direction.
export function project(point, view) {
  const dir = view.dir.clone().normalize()
  // build basis: right = up x dir? We'll use a simple orthonormal basis.
  const up = view.up.clone().normalize()
  const right = new THREE.Vector3().crossVectors(up, dir).normalize()
  const trueUp = new THREE.Vector3().crossVectors(dir, right).normalize()
  const x = point.dot(right)
  const y = point.dot(trueUp)
  return [x, y]
}

export function getPartMeshes(part, registry) {
  if (!part || !registry) return []
  const meshes = []
  const node = registry.scene.getObjectByName(part.meshNode)
  if (node) node.traverse((o) => { if (o.isMesh) meshes.push(o) })
  return meshes
}

// Extract unique edges from geometry (by vertex index pairs).
export function extractEdges(geometry) {
  const edges = new Set()
  const pos = geometry.attributes.position
  const idx = geometry.index
  if (!pos) return []
  const getTri = (i) => (idx ? idx.array[i] : i)
  const triCount = idx ? idx.count / 3 : pos.count / 3
  for (let t = 0; t < triCount; t++) {
    const a = getTri(t * 3)
    const b = getTri(t * 3 + 1)
    const c = getTri(t * 3 + 2)
    const pairs = [[a, b], [b, c], [c, a]]
    for (const [u, v] of pairs) {
      const key = u < v ? `${u}-${v}` : `${v}-${u}`
      edges.add(key)
    }
  }
  const result = []
  for (const key of edges) {
    const [u, v] = key.split('-').map(Number)
    const p1 = new THREE.Vector3().fromBufferAttribute(pos, u)
    const p2 = new THREE.Vector3().fromBufferAttribute(pos, v)
    result.push([p1, p2])
  }
  return result
}

// Classify an edge as visible or hidden by raycasting from midpoint toward camera.
export function classifyEdge(mesh, p1, p2, view, raycaster) {
  const mid = new THREE.Vector3().addVectors(p1, p2).multiplyScalar(0.5)
  const worldMid = mid.clone().applyMatrix4(mesh.matrixWorld)
  const worldP1 = p1.clone().applyMatrix4(mesh.matrixWorld)
  const worldP2 = p2.clone().applyMatrix4(mesh.matrixWorld)
  const edgeLen = worldP1.distanceTo(worldP2)
  const dir = view.dir.clone().normalize() // camera looks along -dir? We'll ray from mid toward camera (dir)
  const origin = worldMid.clone().addScaledVector(dir, 1e-4)
  raycaster.set(origin, dir)
  const hits = raycaster.intersectObject(mesh, false)
  // If the first hit is very close to origin, edge is visible; else hidden.
  if (hits.length === 0) return 'visible'
  const dist = hits[0].distance
  // If hit point is farther than a small epsilon along the edge normal, consider hidden.
  if (dist < edgeLen * 0.5 + 1e-3) return 'visible'
  return 'hidden'
}

export default { VIEWS, project, getPartMeshes, extractEdges, classifyEdge }
