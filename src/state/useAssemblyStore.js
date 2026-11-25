import { create } from 'zustand'
import { persist } from 'zustand/middleware'
import { PARTS } from '../modules/assembly'
import * as graph from '../modules/assembly/dependencyGraph'
import { eventBus } from '../core/EventBus'

const initialRemoved = []

export const useAssemblyStore = create(
  persist(
    (set, get) => ({
      removed: initialRemoved, // array of part ids
      hidden: [], // array of part ids hidden in the scene
      showAnnotations: false,
      layersMode: false,
      soloSystem: null,
      ghostMode: false,
      fluxMode: false,
      layerAmount: 0,
      hiddenSystems: [],
      selectedTool: null,
      disassemblyMode: false, // true = step-by-step removal mode
      lastError: null,

      removedSet: () => new Set(get().removed),

      canRemove: (id) => graph.canRemove(PARTS, id, new Set(get().removed)),

      remove: (id) => {
        const res = graph.removePart(PARTS, id, new Set(get().removed))
        if (res.ok) {
          set({ removed: [...res.removed], lastError: null })
          eventBus.emit('part:removed', { id })
          return { ok: true }
        }
        set({ lastError: { id, reason: res.reason, missing: res.missing } })
        return { ok: false, reason: res.reason, missing: res.missing }
      },

      canInstall: (id) => graph.canInstall(PARTS, id, new Set(get().removed)),

      install: (id) => {
        const res = graph.installPart(PARTS, id, new Set(get().removed))
        if (res.ok) {
          set({ removed: [...res.removed], lastError: null })
          eventBus.emit('part:installed', { id })
          return { ok: true }
        }
        set({ lastError: { id, reason: res.reason, blocking: res.blocking } })
        return { ok: false, reason: res.reason, blocking: res.blocking }
      },

      reset: () => set({ removed: [], hidden: [], lastError: null }),

      toggleHidden: (id) =>
        set((state) => {
          const setIds = new Set(state.hidden)
          if (setIds.has(id)) setIds.delete(id)
          else setIds.add(id)
          eventBus.emit('part:visibility', { id, hidden: setIds.has(id) })
          return { hidden: [...setIds] }
        }),

      isHidden: (id) => get().hidden.includes(id),

      setTool: (tool) => set({ selectedTool: tool }),
      setDisassemblyMode: (value) => set({ disassemblyMode: value }),
      setLayersMode: (value) => set({ layersMode: value }),
      setSoloSystem: (value) => set({ soloSystem: value }),
      setGhostMode: (value) => set({ ghostMode: value }),
      setFluxMode: (value) => set({ fluxMode: value }),
      setLayerAmount: (value) => set({ layerAmount: value }),
      setShowAnnotations: (value) => set({ showAnnotations: value }),
      toggleSystemVisibility: (id) =>
        set((state) => {
          const setIds = new Set(state.hiddenSystems)
          if (setIds.has(id)) setIds.delete(id)
          else setIds.add(id)
          return { hiddenSystems: [...setIds] }
        }),
    }),
    { name: 'auto3d-assembly' },
  ),
)

export default useAssemblyStore
