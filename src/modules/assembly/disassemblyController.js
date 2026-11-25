import * as THREE from 'three'
import gsap from 'gsap'
import { PARTS } from './index.js'
import { transformManager } from '../../core/TransformManager'

const basePositions = new Map()

function getBase(node) {
  if (!basePositions.has(node)) {
    basePositions.set(node, node.position.clone())
  }
  return basePositions.get(node)
}

export function resetBases() {
  basePositions.clear()
}

export function animateRemove(part, registry, { duration } = {}) {
  return new Promise((resolve) => {
    const node = registry?.scene?.getObjectByName(part.meshNode)
    if (!node) {
      resolve(false)
      return
    }
    transformManager.register(node)
    const target = new THREE.Vector3(...(part.removal?.vector ?? [0, 0, 0]))
    const dur = duration ?? part.removal?.duration ?? 0.8
    const ch = transformManager.getChannel(node, 'disassembly')
    const proxy = { x: ch.x, y: ch.y, z: ch.z }
    gsap.to(proxy, {
      x: target.x, y: target.y, z: target.z,
      duration: dur,
      ease: 'power2.inOut',
      onUpdate: () => {
        ch.set(proxy.x, proxy.y, proxy.z)
        transformManager.recompute(node)
      },
      onComplete: () => {
        ch.copy(target)
        transformManager.recompute(node)
        resolve(true)
      },
    })
  })
}

export function animateInstall(part, registry, { duration } = {}) {
  return new Promise((resolve) => {
    const node = registry?.scene?.getObjectByName(part.meshNode)
    if (!node) {
      resolve(false)
      return
    }
    transformManager.register(node)
    const dur = duration ?? part.removal?.duration ?? 0.8
    const ch = transformManager.getChannel(node, 'disassembly')
    const proxy = { x: ch.x, y: ch.y, z: ch.z }
    gsap.to(proxy, {
      x: 0, y: 0, z: 0,
      duration: dur,
      ease: 'power2.inOut',
      onUpdate: () => {
        ch.set(proxy.x, proxy.y, proxy.z)
        transformManager.recompute(node)
      },
      onComplete: () => {
        ch.set(0, 0, 0)
        transformManager.recompute(node)
        resolve(true)
      },
    })
  })
}

export function findPart(id) {
  return PARTS.find((p) => p.id === id) ?? null
}

export default { animateRemove, animateInstall, findPart, resetBases }
