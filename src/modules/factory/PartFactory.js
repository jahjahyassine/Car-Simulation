import * as THREE from 'three'

export const materials = {
  metal: () => new THREE.MeshStandardMaterial({ color: 0x8a9098, metalness: 0.85, roughness: 0.3 }),
  aluminum: () => new THREE.MeshStandardMaterial({ color: 0xc9cdd2, metalness: 0.9, roughness: 0.25 }),
  iron: () => new THREE.MeshStandardMaterial({ color: 0x4a4f55, metalness: 0.7, roughness: 0.5 }),
  rubber: () => new THREE.MeshStandardMaterial({ color: 0x1a1a1a, metalness: 0.05, roughness: 0.9 }),
  gasket: () => new THREE.MeshStandardMaterial({ color: 0xd9c9a3, metalness: 0.02, roughness: 0.85 }),
}

function group(name) {
  const g = new THREE.Group()
  g.name = name
  return g
}

export function bolt(params = {}) {
  const { radius = 0.006, length = 0.02, headRadius = 0.01, headHeight = 0.006 } = params
  const g = group('bolt')
  const shaft = new THREE.Mesh(new THREE.CylinderGeometry(radius, radius, length, 16), materials.metal())
  shaft.name = 'shaft'
  shaft.position.y = -length / 2
  g.add(shaft)
  const head = new THREE.Mesh(new THREE.CylinderGeometry(headRadius, headRadius, headHeight, 6), materials.metal())
  head.name = 'head'
  head.position.y = 0
  g.add(head)
  return g
}

export function nut(params = {}) {
  const { radius = 0.01, height = 0.008 } = params
  const g = group('nut')
  const m = new THREE.Mesh(new THREE.CylinderGeometry(radius, radius, height, 6), materials.metal())
  m.name = 'body'
  g.add(m)
  return g
}

export function piston(params = {}) {
  const { bore = 0.082, height = 0.07, pinRadius = 0.012 } = params
  const g = group('piston')
  const crown = new THREE.Mesh(new THREE.CylinderGeometry(bore / 2, bore / 2 * 0.98, height * 0.35, 32), materials.aluminum())
  crown.name = 'crown'
  crown.position.y = height * 0.325
  g.add(crown)
  const skirt = new THREE.Mesh(new THREE.CylinderGeometry(bore / 2 * 0.98, bore / 2 * 0.97, height * 0.65, 32), materials.aluminum())
  skirt.name = 'skirt'
  skirt.position.y = -height * 0.175
  g.add(skirt)
  // pin bosses
  for (const s of [-1, 1]) {
    const boss = new THREE.Mesh(new THREE.CylinderGeometry(pinRadius * 1.4, pinRadius * 1.4, 0.012, 16), materials.aluminum())
    boss.name = `boss_${s > 0 ? 'r' : 'l'}`
    boss.rotation.z = Math.PI / 2
    boss.position.set(s * (bore / 2 - 0.008), 0, 0)
    g.add(boss)
  }
  // rings (visual)
  for (let i = 0; i < 3; i++) {
    const ring = new THREE.Mesh(new THREE.TorusGeometry(bore / 2 + 0.0005, 0.0012, 8, 48), materials.iron())
    ring.name = `ring_${i}`
    ring.rotation.x = Math.PI / 2
    ring.position.y = height * 0.45 - i * 0.004
    g.add(ring)
  }
  return g
}

export function connectingRod(params = {}) {
  const { length = 0.14, bigEndRadius = 0.025, smallEndRadius = 0.012, width = 0.018 } = params
  const g = group('connecting_rod')
  // shaft (box)
  const shaft = new THREE.Mesh(new THREE.BoxGeometry(width, length * 0.7, width * 0.6), materials.metal())
  shaft.name = 'shaft'
  shaft.position.y = 0
  g.add(shaft)
  // big end
  const big = new THREE.Mesh(new THREE.CylinderGeometry(bigEndRadius, bigEndRadius, width, 24), materials.metal())
  big.name = 'big_end'
  big.rotation.z = Math.PI / 2
  big.position.y = -length / 2
  g.add(big)
  // small end
  const small = new THREE.Mesh(new THREE.CylinderGeometry(smallEndRadius, smallEndRadius, width, 24), materials.metal())
  small.name = 'small_end'
  small.rotation.z = Math.PI / 2
  small.position.y = length / 2
  g.add(small)
  return g
}

export function crankshaft(params = {}) {
  const { mainRadius = 0.028, throwRadius = 0.022, length = 0.3, crankThrow = 0.04 } = params
  const g = group('crankshaft')
  // main journal
  const main = new THREE.Mesh(new THREE.CylinderGeometry(mainRadius, mainRadius, length, 24), materials.metal())
  main.name = 'main_journal'
  main.rotation.z = Math.PI / 2
  g.add(main)
  // throws (4)
  for (let i = 0; i < 4; i++) {
    const t = group(`throw_${i}`)
    const pin = new THREE.Mesh(new THREE.CylinderGeometry(throwRadius, throwRadius, 0.02, 24), materials.metal())
    pin.name = 'pin'
    pin.rotation.z = Math.PI / 2
    pin.position.set(0, 0, (i - 1.5) * 0.08)
    pin.position.y = (i % 2 === 0 ? crankThrow : -crankThrow)
    t.add(pin)
    const web = new THREE.Mesh(new THREE.BoxGeometry(0.012, crankThrow, 0.02), materials.metal())
    web.name = 'web'
    web.position.set(0, (i % 2 === 0 ? crankThrow / 2 : -crankThrow / 2), (i - 1.5) * 0.08)
    t.add(web)
    g.add(t)
  }
  return g
}

export function cylinderBlock(params = {}) {
  const { width = 0.22, height = 0.18, depth = 0.32, bore = 0.082 } = params
  const g = group('engine_block')
  const block = new THREE.Mesh(new THREE.BoxGeometry(width, height, depth), materials.iron())
  block.name = 'block'
  g.add(block)
  // cylinder holes (visual: cylinders)
  for (let i = 0; i < 4; i++) {
    const cyl = new THREE.Mesh(new THREE.CylinderGeometry(bore / 2 + 0.002, bore / 2 + 0.002, height * 0.9, 24), materials.aluminum())
    cyl.name = `cylinder_${i}`
    cyl.position.set(0, 0, (i - 1.5) * 0.08)
    g.add(cyl)
  }
  return g
}

export function cylinderHead(params = {}) {
  const { width = 0.22, height = 0.06, depth = 0.32 } = params
  const g = group('cylinder_head')
  const head = new THREE.Mesh(new THREE.BoxGeometry(width, height, depth), materials.aluminum())
  head.name = 'head'
  g.add(head)
  return g
}

export function oilPan(params = {}) {
  const { width = 0.22, height = 0.06, depth = 0.32 } = params
  const g = group('oil_pan')
  const pan = new THREE.Mesh(new THREE.BoxGeometry(width, height, depth), materials.iron())
  pan.name = 'pan'
  g.add(pan)
  // drain plug
  const plug = bolt({ radius: 0.007, length: 0.015, headRadius: 0.012, headHeight: 0.005 })
  plug.name = 'drain_plug'
  plug.position.set(0, -height / 2 - 0.01, depth * 0.3)
  plug.rotation.x = Math.PI / 2
  g.add(plug)
  return g
}

export function gasket(params = {}) {
  const { width = 0.22, height = 0.002, depth = 0.32 } = params
  const g = group('gasket')
  const m = new THREE.Mesh(new THREE.BoxGeometry(width, height, depth), materials.gasket())
  m.name = 'body'
  g.add(m)
  return g
}

export function valve(params = {}) {
  const { stemRadius = 0.004, stemLength = 0.06, headRadius = 0.018, headHeight = 0.004 } = params
  const g = group('valve')
  const stem = new THREE.Mesh(new THREE.CylinderGeometry(stemRadius, stemRadius, stemLength, 12), materials.metal())
  stem.name = 'stem'
  stem.position.y = stemLength / 2
  g.add(stem)
  const head = new THREE.Mesh(new THREE.CylinderGeometry(headRadius, headRadius * 0.9, headHeight, 24), materials.metal())
  head.name = 'head'
  head.position.y = 0
  g.add(head)
  return g
}

export function wheelAssembly(params = {}) {
  const { radius = 0.32, width = 0.22 } = params
  const g = group('wheel')
  const rim = new THREE.Mesh(new THREE.CylinderGeometry(radius * 0.7, radius * 0.7, width, 24), materials.aluminum())
  rim.name = 'rim'
  rim.rotation.z = Math.PI / 2
  g.add(rim)
  const tire = new THREE.Mesh(new THREE.TorusGeometry(radius, width / 2.5, 16, 48), materials.rubber())
  tire.name = 'tire'
  tire.rotation.y = Math.PI / 2
  g.add(tire)
  // lug nuts
  for (let i = 0; i < 5; i++) {
    const a = (i / 5) * Math.PI * 2
    const n = nut({ radius: 0.012, height: 0.01 })
    n.name = `lug_${i}`
    n.position.set(Math.cos(a) * radius * 0.75, 0, Math.sin(a) * radius * 0.75)
    g.add(n)
  }
  return g
}

export function brakeDisc(params = {}) {
  const { radius = 0.16, thickness = 0.02 } = params
  const g = group('brake_disc')
  const disc = new THREE.Mesh(new THREE.CylinderGeometry(radius, radius, thickness, 32), materials.iron())
  disc.name = 'disc'
  disc.rotation.z = Math.PI / 2
  g.add(disc)
  return g
}

export function brakeCaliper(params = {}) {
  const { width = 0.12, height = 0.08, depth = 0.1 } = params
  const g = group('brake_caliper')
  const body = new THREE.Mesh(new THREE.BoxGeometry(width, height, depth), materials.metal())
  body.name = 'body'
  g.add(body)
  // bolts
  for (let i = 0; i < 2; i++) {
    const b = bolt({ radius: 0.005, length: 0.015, headRadius: 0.008, headHeight: 0.004 })
    b.name = `bolt_${i}`
    b.position.set((i === 0 ? -1 : 1) * width * 0.35, 0, depth * 0.4)
    g.add(b)
  }
  return g
}

export function battery(params = {}) {
  const { width = 0.2, height = 0.18, depth = 0.1 } = params
  const g = group('battery')
  const body = new THREE.Mesh(new THREE.BoxGeometry(width, height, depth), materials.metal())
  body.name = 'body'
  body.material = new THREE.MeshStandardMaterial({ color: 0x1a1a1a, metalness: 0.3, roughness: 0.6 })
  g.add(body)
  // terminals
  for (const s of [-1, 1]) {
    const t = new THREE.Mesh(new THREE.CylinderGeometry(0.01, 0.01, 0.02, 12), materials.metal())
    t.name = `terminal_${s > 0 ? 'pos' : 'neg'}`
    t.position.set(s * 0.06, height / 2 + 0.01, 0)
    g.add(t)
  }
  return g
}

function colouredMaterial(colour, metalness = 0.55, roughness = 0.4) {
  return new THREE.MeshStandardMaterial({ color: colour, metalness, roughness })
}

// Generic primitives used by the vision-to-scene planner. They keep generated
// assemblies legible when a detected component has no dedicated mechanical part.
export function block(params = {}) {
  const { width = 0.4, height = 0.25, depth = 0.35, colour = 0x8a9098 } = params
  const g = group('block')
  const body = new THREE.Mesh(
    new THREE.BoxGeometry(width, height, depth),
    colouredMaterial(colour),
  )
  body.name = 'body'
  g.add(body)
  return g
}

export function cylinder(params = {}) {
  const { radius = 0.12, length = 0.3, colour = 0xc9cdd2 } = params
  const g = group('cylinder')
  const body = new THREE.Mesh(
    new THREE.CylinderGeometry(radius, radius, length, 32),
    colouredMaterial(colour, 0.8, 0.28),
  )
  body.name = 'body'
  g.add(body)
  return g
}

export function plate(params = {}) {
  const { width = 0.4, thickness = 0.025, depth = 0.3, colour = 0x4a4f55 } = params
  const g = group('plate')
  const body = new THREE.Mesh(
    new THREE.BoxGeometry(width, thickness, depth),
    colouredMaterial(colour, 0.65, 0.38),
  )
  body.name = 'body'
  g.add(body)
  return g
}

export function tube(params = {}) {
  const { radius = 0.08, length = 0.4, colour = 0x50565e } = params
  const g = group('tube')
  const body = new THREE.Mesh(
    new THREE.CylinderGeometry(radius, radius, length, 24),
    colouredMaterial(colour, 0.6, 0.42),
  )
  body.name = 'body'
  body.rotation.z = Math.PI / 2
  g.add(body)
  return g
}

export function gear(params = {}) {
  const { radius = 0.12, teeth = 12, thickness = 0.04, colour = 0x8a9098 } = params
  const g = group('gear')
  const hub = new THREE.Mesh(
    new THREE.CylinderGeometry(radius, radius, thickness, 32),
    colouredMaterial(colour, 0.85, 0.3),
  )
  hub.name = 'hub'
  hub.rotation.x = Math.PI / 2
  g.add(hub)
  for (let i = 0; i < teeth; i += 1) {
    const angle = (i / teeth) * Math.PI * 2
    const tooth = new THREE.Mesh(
      new THREE.BoxGeometry(radius * 0.24, radius * 0.3, thickness),
      colouredMaterial(colour, 0.85, 0.3),
    )
    tooth.name = `tooth_${i}`
    tooth.position.set(Math.cos(angle) * radius, Math.sin(angle) * radius, 0)
    tooth.rotation.z = angle
    g.add(tooth)
  }
  return g
}

export function sphere(params = {}) {
  const { radius = 0.12, colour = 0xc9cdd2 } = params
  const g = group('sphere')
  const body = new THREE.Mesh(
    new THREE.SphereGeometry(radius, 24, 16),
    colouredMaterial(colour, 0.5, 0.35),
  )
  body.name = 'body'
  g.add(body)
  return g
}

// Assemble a simple inline-4 engine group
export function inline4Engine() {
  const g = group('engine_assembly')
  const block = cylinderBlock({ width: 0.22, height: 0.18, depth: 0.32 })
  block.position.set(0, 0, 0)
  g.add(block)
  const head = cylinderHead({ width: 0.22, height: 0.06, depth: 0.32 })
  head.position.set(0, 0.12, 0)
  g.add(head)
  const hg = gasket({ width: 0.22, height: 0.002, depth: 0.32 })
  hg.position.set(0, 0.09, 0)
  g.add(hg)
  const pan = oilPan({ width: 0.22, height: 0.06, depth: 0.32 })
  pan.position.set(0, -0.12, 0)
  g.add(pan)
  const crank = crankshaft({ length: 0.3, crankThrow: 0.04 })
  crank.position.set(0, -0.02, 0)
  g.add(crank)
  // pistons
  for (let i = 0; i < 4; i++) {
    const p = piston({ bore: 0.082, height: 0.07 })
    p.name = `piston_${i + 1}`
    p.position.set(0, 0.02, (i - 1.5) * 0.08)
    g.add(p)
    const rod = connectingRod({ length: 0.14 })
    rod.name = `connecting_rod_${i + 1}`
    rod.position.set(0, -0.04, (i - 1.5) * 0.08)
    g.add(rod)
  }
  // valves (8)
  for (let i = 0; i < 8; i++) {
    const v = valve({})
    v.name = `valve_${i + 1}`
    v.position.set((i % 2 === 0 ? -0.06 : 0.06), 0.16, (Math.floor(i / 2) - 1.5) * 0.08)
    g.add(v)
  }
  return g
}

export default {
  block, cylinder, plate, tube, gear, sphere,
  bolt, nut, piston, connectingRod, crankshaft, cylinderBlock,
  cylinderHead, oilPan, gasket, valve, wheelAssembly, brakeDisc,
  brakeCaliper, battery, inline4Engine, materials,
}
