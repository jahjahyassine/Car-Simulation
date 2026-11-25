import { eventBus } from './EventBus'

const handlers = new Map()
let current = null

export const modeController = {
  register(mode, handler) {
    handlers.set(mode, handler)
  },
  unregister(mode) {
    handlers.delete(mode)
  },
  async switchTo(nextMode, ctx) {
    if (nextMode === current) return
    const prev = current
    if (prev && handlers.has(prev)) {
      try { await handlers.get(prev).exit?.(ctx) } catch (e) { console.error('[ModeController] exit failed', e) }
    }
    current = nextMode
    if (handlers.has(nextMode)) {
      try { await handlers.get(nextMode).enter?.(ctx) } catch (e) { console.error('[ModeController] enter failed', e) }
    }
    eventBus.emit('mode:changed', { from: prev, to: nextMode })
  },
  current() { return current },
  setCurrent(mode) { current = mode },
  has(mode) { return handlers.has(mode) },
}

export default modeController
