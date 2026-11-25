import * as THREE from 'three'
import { systems, resolveSystemForMesh, systemById } from './systemResolver'
import { PARTS } from '../assembly'
import { transformManager } from '../../core/TransformManager'

const baseMaterials = new Map() // mesh -> { color, opacity, transparent, emissiveIntensity }
const basePositions = new Map() // node -> Vector3

function captureBase(mesh, material) {
  if (baseMaterials.has(mesh)) return
  baseMaterials.set(mesh, {
    color: material.color ? material.color.getHex() : 0xffffff,
    opacity: material.opacity,
    transparent: material.transparent,
    depthWrite: material.depthWrite,
    emissiveIntensity: material.emissiveIntensity,
    metalness: material.metalness,
    roughness: material.roughness,
  })
}

export function captureLayerBases(registry) {
  if (!registry) return
  for (const record of registry.records ?? []) {
    const mesh = record.mesh
    const materials = Array.isArray(mesh.material) ? mesh.material : [mesh.material]
    for (const m of materials) if (m) captureBase(mesh, m)
  }
  // capture node bases for offset
  const seen = new Set()
  for (const record of registry.records ?? []) {
    let node = record.mesh
    while (node && node !== registry.scene) {
      if (!seen.has(node)) {
        seen.add(node)
        if (!basePositions.has(node)) basePositions.set(node, node.position.clone())
      }
      node = node.parent
    }
  }
}

export function resetLayers(registry) {
  if (!registry) return
  for (const record of registry.records ?? []) {
    const mesh = record.mesh
    const materials = Array.isArray(mesh.material) ? mesh.material : [mesh.material]
    const base = baseMaterials.get(mesh)
    for (const m of materials) {
      if (!m || !base) continue
      if (m.color) m.color.setHex(base.color)
      m.opacity = base.opacity
      m.transparent = base.transparent
      m.depthWrite = base.depthWrite
      m.emissiveIntensity = base.emissiveIntensity
      m.metalness = base.metalness
      m.roughness = base.roughness
      m.needsUpdate = true
    }
  }
  // restore positions via channels
  transformManager.forEach((node) => {
    transformManager.clearChannel(node, 'layer')
  })
}

export function applyLayers(registry, options) {
  if (!registry) return
  const {
    enabled,
    amount = 1, // 0..1 cascade
    soloSystem = null,
    ghost = false,
    flux = false,
    fluxSystems = new Set(['cooling', 'fuel', 'electrical']),
  } = options

  captureLayerBases(registry)

  // Materials
  for (const record of registry.records ?? []) {
    const mesh = record.mesh
    if (!mesh.visible) continue
    const systemId = resolveSystemForMesh(mesh)
    const system = systemById(systemId)
    if (!system) continue
    const materials = Array.isArray(mesh.material) ? mesh.material : [mesh.material]
    for (const m of materials) {
      if (!m) continue
      captureBase(mesh, m)
      if (!enabled) {
        // restore
        const base = baseMaterials.get(mesh)
        if (base) {
          if (m.color) m.color.setHex(base.color)
          m.opacity = base.opacity
          m.transparent = base.transparent
          m.depthWrite = base.depthWrite
          m.emissiveIntensity = base.emissiveIntensity
        }
        continue
      }
      const isSolo = soloSystem && systemId !== soloSystem
      const color = new THREE.Color(system.color)
      m.color = m.color || new THREE.Color(0xffffff)
      m.color.copy(color)
      if (ghost || isSolo) {
        m.transparent = true
        m.opacity = 0.12
        m.depthWrite = false
      } else {
        m.transparent = true
        m.opacity = system.opacity ?? 0.85
        m.depthWrite = false
      }
      if (flux && fluxSystems.has(systemId)) {
        m.emissive = m.emissive || new THREE.Color(0x000000)
        m.emissive.copy(color)
        m.emissiveIntensity = 0.6
      } else {
        if (m.emissive) m.emissiveIntensity = 0
      }
      m.needsUpdate = true
    }
  }

  // Offsets: apply per-system offset * amount via the 'layer' channel.
  for (const part of PARTS) {
    const node = registry.scene.getObjectByName(part.meshNode)
    if (!node) continue
    transformManager.register(node)
    const system = systemById(part.system)
    if (!system) continue
    const off = system.offset ?? [0, 0, 0]
    if (!enabled || (soloSystem && part.system !== soloSystem)) {
      if (!enabled) transformManager.clearChannel(node, 'layer')
      continue
    }
    const vec = new THREE.Vector3(...off).multiplyScalar(amount)
    transformManager.setChannel(node, 'layer', vec)
  }
}

export default { captureLayerBases, resetLayers, applyLayers }
