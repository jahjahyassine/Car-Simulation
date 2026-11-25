import { create } from 'zustand'
import { persist } from 'zustand/middleware'
import { SCENARIOS } from '../data/scenarios'
import * as engine from '../modules/maintenance/engine'
import { eventBus } from '../core/EventBus'

export const useMaintenanceStore = create(
  persist(
    (set, get) => ({
      scenarioId: SCENARIOS[0]?.id ?? null,
      session: null,
      tool: null,
      faultPart: null,

      setScenario: (id) => {
        const sc = SCENARIOS.find((s) => s.id === id)
        if (!sc) return
        set({ scenarioId: id, session: engine.createSession(sc), tool: null, faultPart: sc.faultVisual?.part ?? null })
      },
      setTool: (tool) => set({ tool }),

      startDiagnosis: () => {
        const { session } = get()
        if (!session) return
        set({ session: engine.startDiagnosis(session) })
      },
      submitDiagnosis: (choiceIndex) => {
        const { session } = get()
        if (!session) return
        const next = engine.submitDiagnosis(session, choiceIndex)
        set({ session: next })
        eventBus.emit('maintenance:diagnosis', { correct: next.diagnosisCorrect })
      },
      attemptStep: (action, target) => {
        const { session, tool } = get()
        if (!session) return { ok: false, message: 'Aucun scénario.' }
        const res = engine.attemptStep(session, { action, target, tool })
        set({ session: res.session })
        return res
      },
      useHint: () => {
        const { session } = get()
        if (!session) return
        set({ session: engine.useHint(session) })
      },
      finish: () => {
        const { session } = get()
        if (!session) return
        const next = engine.finish(session)
        set({ session: next })
        try {
          localStorage.setItem('auto3d-maintenance-' + next.scenario.id, JSON.stringify(engine.scoreSummary(next)))
        } catch (e) {}
        eventBus.emit('maintenance:done', engine.scoreSummary(next))
      },
      reset: () => {
        const sc = SCENARIOS.find((s) => s.id === get().scenarioId)
        set({ session: sc ? engine.createSession(sc) : null, tool: null, faultPart: sc?.faultVisual?.part ?? null })
      },
    }),
    { name: 'auto3d-maintenance' },
  ),
)

// init default session
const initial = SCENARIOS[0]
if (initial) {
  // defer init
  setTimeout(() => {
    const store = useMaintenanceStore.getState()
    if (!store.session) store.setScenario(initial.id)
  }, 0)
}

export default useMaintenanceStore
export { SCENARIOS }
