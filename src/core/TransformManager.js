import * as THREE from 'three'
import gsap from 'gsap'

const CHANNELS = ['disassembly', 'explode', 'layer', 'procedure']

// node -> { base: Vector3, channels: { [name]: Vector3 } }
const registry = new Map()

function ensure(node) {
  if (!registry.has(node)) {
    registry.set(node, {
      base: node.position.clone(),
      channels: Object.fromEntries(CHANNELS.map((c) => [c, new THREE.Vector3()])),
    })
  }
  return registry.get(node)
}

export const transformManager = {
  register(node) {
    if (!node) return
    ensure(node)
  },
  registerAll(nodes) {
    for (const n of nodes) this.register(n)
  },
  getBase(node) {
    return ensure(node).base
  },
  setBase(node, vec) {
    ensure(node).base.copy(vec)
    this.recompute(node)
  },
  resetBase(node) {
    // re-capture current as base (use carefully)
    ensure(node).base.copy(node.position)
  },
  setChannel(node, channel, value) {
    const entry = ensure(node)
    if (!entry.channels[channel]) entry.channels[channel] = new THREE.Vector3()
    if (value instanceof THREE.Vector3) entry.channels[channel].copy(value)
    else if (Array.isArray(value)) entry.channels[channel].set(...value)
    else if (value && typeof value === 'object') entry.channels[channel].set(value.x ?? 0, value.y ?? 0, value.z ?? 0)
    this.recompute(node)
  },
  getChannel(node, channel) {
    return ensure(node).channels[channel]
  },
  clearChannel(node, channel) {
    const entry = ensure(node)
    if (entry.channels[channel]) entry.channels[channel].set(0, 0, 0)
    this.recompute(node)
  },
  clearAllChannels(node) {
    const entry = ensure(node)
    for (const c of CHANNELS) if (entry.channels[c]) entry.channels[c].set(0, 0, 0)
    this.recompute(node)
  },
  recompute(node) {
    const entry = ensure(node)
    const pos = entry.base.clone()
    for (const c of CHANNELS) {
      const ch = entry.channels[c]
      if (ch) pos.add(ch)
    }
    node.position.copy(pos)
  },
  recomputeAll() {
    for (const node of registry.keys()) this.recompute(node)
  },
  has(node) {
    return registry.has(node)
  },
  forEach(cb) {
    for (const [node, entry] of registry) cb(node, entry)
  },
  // Animate a channel with GSAP using a proxy, then recompute.
  animateChannel(node, channel, target, { duration = 0.8, ease = 'power2.inOut' } = {}) {
    const entry = ensure(node)
    const proxy = { x: entry.channels[channel].x, y: entry.channels[channel].y, z: entry.channels[channel].z }
    const t = Array.isArray(target) ? new THREE.Vector3(...target) : (target.clone ? target.clone() : new THREE.Vector3(target.x, target.y, target.z))
    return new Promise((resolve) => {
      gsap.to(proxy, {
        x: t.x, y: t.y, z: t.z,
        duration, ease,
        onUpdate: () => {
          entry.channels[channel].set(proxy.x, proxy.y, proxy.z)
          this.recompute(node)
        },
        onComplete: () => {
          entry.channels[channel].copy(t)
          this.recompute(node)
          resolve(true)
        },
      })
    })
  },
  unregister(node) {
    registry.delete(node)
  },
  clear() {
    registry.clear()
  },
}

export default transformManager
export { CHANNELS }
