import { describe, it, expect } from 'vitest'
import partsData from '../../data/parts.json'
import * as graph from './dependencyGraph'

const PARTS = partsData.parts

describe('dependencyGraph', () => {
  it('loads parts from json', () => {
    expect(PARTS.length).toBeGreaterThan(0)
  })

  it('wheel has no dependencies', () => {
    const res = graph.canRemove(PARTS, 'wheel_lf', new Set())
    expect(res.ok).toBe(true)
  })

  it('caliper requires wheel removed', () => {
    const res = graph.canRemove(PARTS, 'caliper_lf', new Set())
    expect(res.ok).toBe(false)
    expect(res.missing).toContain('wheel_lf')
  })

  it('caliper removable after wheel', () => {
    const res = graph.canRemove(PARTS, 'caliper_lf', new Set(['wheel_lf']))
    expect(res.ok).toBe(true)
  })

  it('disc requires wheel removed', () => {
    const res = graph.canRemove(PARTS, 'disc_lf', new Set())
    expect(res.ok).toBe(false)
  })

  it('removePart adds to set', () => {
    const res = graph.removePart(PARTS, 'wheel_lf', new Set())
    expect(res.ok).toBe(true)
    expect(res.removed.has('wheel_lf')).toBe(true)
  })

  it('removePart refuses already removed', () => {
    const res = graph.removePart(PARTS, 'wheel_lf', new Set(['wheel_lf']))
    expect(res.ok).toBe(false)
    expect(res.reason).toBe('already_removed')
  })

  it('installPart reverse dependency', () => {
    // caliper depends on wheel; cannot install wheel while caliper removed
    let removed = new Set(['wheel_lf', 'caliper_lf'])
    const r = graph.installPart(PARTS, 'wheel_lf', removed)
    expect(r.ok).toBe(false)
    expect(r.blocking).toContain('caliper_lf')
  })

  it('installPart succeeds when dependents restored', () => {
    let removed = new Set(['wheel_lf'])
    const r = graph.installPart(PARTS, 'wheel_lf', removed)
    expect(r.ok).toBe(true)
    expect(r.removed.has('wheel_lf')).toBe(false)
  })

  it('removalOrder includes dependencies first', () => {
    const order = graph.removalOrder(PARTS, 'caliper_lf')
    expect(order.indexOf('wheel_lf')).toBeLessThan(order.indexOf('caliper_lf'))
  })

  it('dependentsOf returns dependents', () => {
    const deps = graph.dependentsOf(PARTS, 'wheel_lf')
    expect(deps).toContain('disc_lf')
    expect(deps).toContain('caliper_lf')
  })
})
