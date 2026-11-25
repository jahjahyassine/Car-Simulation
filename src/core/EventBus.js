/**
 * AUTO3D — minimal typed-ish event bus.
 *
 * Decouples modules (assembly, systems, education, maintenance, drawing2d)
 * from the UI and from each other. Payloads are plain objects.
 *
 * Usage:
 *   const off = eventBus.on('part:removed', (payload) => {...})
 *   eventBus.emit('part:removed', { id })
 *   off() // unsubscribe
 */

const listeners = new Map()

export const eventBus = {
  on(event, handler) {
    if (!listeners.has(event)) listeners.set(event, new Set())
    listeners.get(event).add(handler)
    return () => {
      const set = listeners.get(event)
      if (set) set.delete(handler)
    }
  },
  off(event, handler) {
    const set = listeners.get(event)
    if (set) set.delete(handler)
  },
  emit(event, payload) {
    const set = listeners.get(event)
    if (!set) return
    for (const handler of [...set]) {
      try {
        handler(payload)
      } catch (error) {
        // eslint-disable-next-line no-console
        console.error(`[EventBus] handler for "${event}" threw:`, error)
      }
    }
  },
  clear(event) {
    if (event) listeners.delete(event)
    else listeners.clear()
  },
  listenerCount(event) {
    return listeners.get(event)?.size ?? 0
  },
}

export default eventBus
