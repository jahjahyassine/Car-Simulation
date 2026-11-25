/**
 * AUTO3D — assembly dependency graph (pure logic, no Three.js).
 *
 * A part can only be removed when every id in `requires_removed` is already
 * removed. Re-installation is the exact reverse: a part can only be re-installed
 * when every part that depends on it has been re-installed first.
 */

export function normalizeParts(parts) {
  return Array.isArray(parts) ? parts : parts?.parts ?? []
}

export function getPart(parts, id) {
  const list = normalizeParts(parts)
  return list.find((part) => part.id === id) ?? null
}

export function getRequiresRemoved(part) {
  return part?.requires_removed ?? []
}

export function canRemove(parts, id, removedSet) {
  const part = getPart(parts, id)
  if (!part) return { ok: false, reason: 'unknown_part', missing: [] }
  const removed = removedSet instanceof Set ? removedSet : new Set(removedSet ?? [])
  if (removed.has(id)) return { ok: false, reason: 'already_removed', missing: [] }
  const missing = getRequiresRemoved(part).filter((dep) => !removed.has(dep))
  if (missing.length > 0) {
    return { ok: false, reason: 'dependencies', missing }
  }
  return { ok: true, reason: null, missing: [] }
}

export function removePart(parts, id, removedSet) {
  const result = canRemove(parts, id, removedSet)
  if (!result.ok) return { ok: false, removed: removedSet, reason: result.reason, missing: result.missing }
  const next = new Set(removedSet instanceof Set ? removedSet : removedSet ?? [])
  next.add(id)
  return { ok: true, removed: next, reason: null, missing: [] }
}

export function canInstall(parts, id, removedSet) {
  const part = getPart(parts, id)
  if (!part) return { ok: false, reason: 'unknown_part', blocking: [] }
  const removed = removedSet instanceof Set ? removedSet : new Set(removedSet ?? [])
  if (!removed.has(id)) return { ok: false, reason: 'not_removed', blocking: [] }
  // A part can be re-installed only if no removed part depends on it.
  const list = normalizeParts(parts)
  const dependents = list.filter((p) => (p.requires_removed ?? []).includes(id))
  const blocking = dependents.filter((p) => removed.has(p.id)).map((p) => p.id)
  if (blocking.length > 0) {
    return { ok: false, reason: 'dependents_still_removed', blocking }
  }
  return { ok: true, reason: null, blocking: [] }
}

export function installPart(parts, id, removedSet) {
  const result = canInstall(parts, id, removedSet)
  if (!result.ok) return { ok: false, removed: removedSet, reason: result.reason, blocking: result.blocking }
  const next = new Set(removedSet instanceof Set ? removedSet : removedSet ?? [])
  next.delete(id)
  return { ok: true, removed: next, reason: null, blocking: [] }
}

export function removedList(removedSet) {
  return [...(removedSet instanceof Set ? removedSet : new Set(removedSet ?? []))]
}

export function isRemoved(removedSet, id) {
  const removed = removedSet instanceof Set ? removedSet : new Set(removedSet ?? [])
  return removed.has(id)
}

export function dependentsOf(parts, id) {
  const list = normalizeParts(parts)
  return list.filter((p) => (p.requires_removed ?? []).includes(id)).map((p) => p.id)
}

export function removalOrder(parts, targetId) {
  // Returns the ordered list of parts that must be removed to remove targetId,
  // including targetId last. Uses the dependency graph.
  const list = normalizeParts(parts)
  const result = []
  const visited = new Set()
  const visit = (id) => {
    if (visited.has(id)) return
    visited.add(id)
    const part = list.find((p) => p.id === id)
    if (!part) return
    for (const dep of part.requires_removed ?? []) visit(dep)
    result.push(id)
  }
  visit(targetId)
  return result
}

export default {
  normalizeParts,
  getPart,
  canRemove,
  removePart,
  canInstall,
  installPart,
  removedList,
  isRemoved,
  dependentsOf,
  removalOrder,
}
