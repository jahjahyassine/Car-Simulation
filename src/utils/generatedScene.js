import * as THREE from 'three'
import {
  battery,
  block,
  brakeCaliper,
  brakeDisc,
  cylinder,
  cylinderBlock,
  cylinderHead,
  gear,
  gasket,
  nut,
  oilPan,
  piston,
  plate,
  sphere,
  tube,
  connectingRod,
  crankshaft,
  bolt,
  valve,
  wheelAssembly,
} from '../modules/factory/PartFactory'
import { transformManager } from '../core/TransformManager'
import { explodeVector } from './recipe'

const BUILDERS = {
  block,
  cylinder,
  plate,
  tube,
  gear,
  sphere,
  bolt,
  nut,
  piston,
  connectingRod,
  crankshaft,
  cylinderBlock,
  cylinderHead,
  oilPan,
  gasket,
  valve,
  wheelAssembly,
  brakeDisc,
  brakeCaliper,
  battery,
}

const SELECTED_EMISSIVE = new THREE.Color('#ff2d3d')
const HOVER_EMISSIVE = new THREE.Color('#ffb3a6')

function eachMaterial(mesh, callback) {
  const materials = Array.isArray(mesh.material) ? mesh.material : [mesh.material]
  for (const material of materials) {
    if (material) callback(material)
  }
}

function tintPart(node, colour) {
  if (!colour) return
  const target = new THREE.Color(colour)
  node.traverse((object) => {
    if (!object.isMesh) return
    // Clone so one generated part never mutates a shared PartFactory material.
    if (Array.isArray(object.material)) {
      object.material = object.material.map((material) => {
        const clone = material.clone()
        if (clone.color) clone.color.copy(target)
        return clone
      })
    } else if (object.material) {
      object.material = object.material.clone()
      if (object.material.color) object.material.color.copy(target)
    }
  })
}

function cacheEmissive(mesh) {
  if (!mesh.userData.auto3dBaseEmissive) {
    mesh.userData.auto3dBaseEmissive = []
    eachMaterial(mesh, (material) => {
      mesh.userData.auto3dBaseEmissive.push({
        material,
        color: material.emissive?.clone() ?? null,
        intensity: material.emissiveIntensity ?? 0,
      })
    })
  }
  return mesh.userData.auto3dBaseEmissive
}

function fitToStage(root) {
  root.updateMatrixWorld(true)
  const box = new THREE.Box3().setFromObject(root)
  if (box.isEmpty()) return

  const size = box.getSize(new THREE.Vector3())
  const maxDimension = Math.max(size.x, size.y, size.z, 0.001)
  const scale = THREE.MathUtils.clamp(4 / maxDimension, 0.05, 12)
  root.scale.setScalar(scale)
  root.updateMatrixWorld(true)

  box.setFromObject(root)
  const centre = box.getCenter(new THREE.Vector3())
  root.position.x -= centre.x
  root.position.z -= centre.z
  root.position.y -= box.min.y
  root.updateMatrixWorld(true)
}

export function buildGeneratedScene(recipe) {
  const root = new THREE.Group()
  root.name = 'generated_assembly'
  const nodes = []

  for (const part of recipe?.parts ?? []) {
    const build = BUILDERS[part.type] ?? block
    const node = build({
      colour: part.color ? new THREE.Color(part.color).getHex() : undefined,
    })

    node.name = part.id
    node.userData.auto3dPart = part
    node.position.fromArray(part.position)
    node.rotation.set(
      THREE.MathUtils.degToRad(part.rotation[0]),
      THREE.MathUtils.degToRad(part.rotation[1]),
      THREE.MathUtils.degToRad(part.rotation[2]),
    )
    node.scale.fromArray(part.scale)

    tintPart(node, part.color)

    node.traverse((object) => {
      if (!object.isMesh) return
      object.name = `${part.id}/${object.name || 'mesh'}`
      object.userData.generatedPartId = part.id
      cacheEmissive(object)
    })

    transformManager.register(node)
    // Keep the assembled pose for framing; setExplosionAmount() applies the
    // current target after the scene is mounted.

    root.add(node)
    nodes.push(node)
  }

  fitToStage(root)

  return { root, nodes, parts: recipe?.parts ?? [] }
}

export function setExplosionAmount(sceneData, amount) {
  if (!sceneData) return
  const safeAmount = THREE.MathUtils.clamp(Number(amount) || 0, 0, 1)
  for (const node of sceneData.nodes) {
    transformManager.setChannel(node, 'explode', explodeVector(node.userData.auto3dPart, safeAmount))
  }
}

export function setGeneratedVisibility(sceneData, isolationId) {
  if (!sceneData) return
  for (const node of sceneData.nodes) {
    node.visible = !isolationId || node.userData.auto3dPart?.id === isolationId
  }
}

export function setGeneratedHighlight(sceneData, { selectedId, hoveredId } = {}) {
  if (!sceneData) return
  for (const node of sceneData.nodes) {
    const id = node.userData.auto3dPart?.id
    const isSelected = id && id === selectedId
    const isHovered = id && id === hoveredId
    const emissive = isSelected ? SELECTED_EMISSIVE : isHovered ? HOVER_EMISSIVE : null
    const intensity = isSelected ? 0.55 : isHovered ? 0.3 : 0

    node.traverse((object) => {
      if (!object.isMesh) return
      const base = cacheEmissive(object)
      base.forEach(({ material, color, intensity: baseIntensity }) => {
        if (!material.emissive) return
        material.emissive.copy(emissive ?? color ?? new THREE.Color(0x000000))
        material.emissiveIntensity = emissive ? intensity : baseIntensity
      })
    })
  }
}

export function findGeneratedPartId(object) {
  let cursor = object
  while (cursor) {
    const id = cursor.userData?.auto3dPart?.id
    if (id) return id
    cursor = cursor.parent
  }
  return null
}

export function getGeneratedSceneStats(root) {
  let meshes = 0
  let triangles = 0
  root?.traverse((object) => {
    if (!object.isMesh || !object.geometry) return
    meshes += 1
    const geometry = object.geometry
    triangles += geometry.index
      ? geometry.index.count / 3
      : (geometry.attributes.position?.count ?? 0) / 3
  })
  return { meshes, triangles: Math.round(triangles) }
}

export function disposeGeneratedScene(sceneData) {
  if (!sceneData) return
  for (const node of sceneData.nodes) transformManager.unregister(node)

  sceneData.root?.traverse((object) => {
    if (!object.isMesh) return
    object.geometry?.dispose?.()
    const materials = Array.isArray(object.material) ? object.material : [object.material]
    for (const material of materials) material?.dispose?.()
  })
}
