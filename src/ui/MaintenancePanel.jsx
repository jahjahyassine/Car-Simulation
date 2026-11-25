import { useEffect, useState } from 'react'
import { Wrench, AlertTriangle, CheckCircle2 } from 'lucide-react'
import { SCENARIOS } from '../data/scenarios'
import { useMaintenanceStore } from '../state/useMaintenanceStore'
import { useAssemblyStore } from '../state/useAssemblyStore'
import * as controller from '../modules/assembly/disassemblyController'
import { useAppStore } from '../store/useAppStore'

const TOOLS = ['wrench_lug', 'socket_14mm', 'wrench_10mm', 'socket_10mm', 'wrench_13mm', 'none']

export function MaintenancePanel() {
  const registry = useAppStore((s) => s.modelRegistry)
  const scenarioId = useMaintenanceStore((s) => s.scenarioId)
  const session = useMaintenanceStore((s) => s.session)
  const tool = useMaintenanceStore((s) => s.tool)
  const setScenario = useMaintenanceStore((s) => s.setScenario)
  const setTool = useMaintenanceStore((s) => s.setTool)
  const startDiagnosis = useMaintenanceStore((s) => s.startDiagnosis)
  const submitDiagnosis = useMaintenanceStore((s) => s.submitDiagnosis)
  const attemptStep = useMaintenanceStore((s) => s.attemptStep)
  const useHintStore = useMaintenanceStore((s) => s.useHint)
  const finish = useMaintenanceStore((s) => s.finish)
  const reset = useMaintenanceStore((s) => s.reset)

  const removeAssembly = useAssemblyStore((s) => s.remove)
  const installAssembly = useAssemblyStore((s) => s.install)
  const canRemoveAssembly = useAssemblyStore((s) => s.canRemove)
  const canInstallAssembly = useAssemblyStore((s) => s.canInstall)

  const [message, setMessage] = useState('')
  const [diagChoice, setDiagChoice] = useState(null)

  useEffect(() => {
    if (!session && scenarioId) setScenario(scenarioId)
  }, [session, scenarioId, setScenario])

  // fault visual: handled by selecting the part
  useEffect(() => {
    if (!registry || !session?.scenario?.faultVisual) return
    const part = controller.findPart(session.scenario.faultVisual.part)
    if (part) {
      // focus camera on the faulty part for visibility
      useAppStore.getState().focusComponent?.(part.id)
    }
  }, [registry, session])

  if (!session) return <div className="disassembly-panel"><div className="panel-content">Chargement…</div></div>

  const sc = session.scenario
  const step = engineCurrentStep(session)

  const handleStartDiagnosis = () => {
    setMessage('')
    startDiagnosis()
  }

  const handleSubmitDiagnosis = () => {
    if (diagChoice === null) return
    submitDiagnosis(diagChoice)
    setMessage(session.diagnosisCorrect ? 'Diagnostic correct.' : 'Diagnostic incorrect.')
  }

  const handleAttempt = async () => {
    if (!step) return
    setMessage('')
    const res = attemptStep(step.action, step.target)
    if (!res.ok) {
      setMessage(res.message)
      return
    }
    // animate + update assembly state
    const part = controller.findPart(step.target)
    if (step.action === 'remove') {
      const check = canRemoveAssembly(step.target)
      if (!check.ok) { setMessage('Dépendances non satisfaites.'); return }
      await controller.animateRemove(part, registry)
      removeAssembly(step.target)
    } else if (step.action === 'install') {
      const check = canInstallAssembly(step.target)
      if (!check.ok) { /* show anyway */ }
      installAssembly(step.target)
      await controller.animateInstall(part, registry)
    }
    setMessage(res.message)
    // auto-finish if done
    if (res.session.state === 'validating') {
      finish()
    }
  }

  const handleHint = () => {
    useHintStore()
    setMessage(step?.hint ?? 'Aucun indice.')
  }

  return (
    <div className="disassembly-panel">
      <div className="panel-content">
        <span className="overline">Maintenance & pannes</span>
        <h3>Atelier de maintenance</h3>

        <section className="config-section">
          <SectionTitle>Scénario</SectionTitle>
          <select value={scenarioId ?? ''} onChange={(e) => setScenario(e.target.value)} className="disassembly-select">
            {SCENARIOS.map((s) => (
              <option key={s.id} value={s.id}>{s.title} (diff. {s.difficulty})</option>
            ))}
          </select>
        </section>

        <section className="config-section">
          <SectionTitle>Symptômes</SectionTitle>
          <ul>
            {sc.symptoms.map((sym, i) => <li key={i}>{sym}</li>)}
          </ul>
        </section>

        {session.state === 'idle' ? (
          <button type="button" className="primary-button compact-button" onClick={handleStartDiagnosis}>
            Commencer le diagnostic
          </button>
        ) : null}

        {session.state === 'diagnosing' ? (
          <section className="config-section">
            <SectionTitle>{sc.diagnosis.question}</SectionTitle>
            {sc.diagnosis.choices.map((c, i) => (
              <button
                key={i}
                type="button"
                className={`quiz-choice ${diagChoice === i ? 'is-chosen' : ''}`}
                onClick={() => setDiagChoice(i)}
              >
                {c}
              </button>
            ))}
            <button type="button" className="primary-button compact-button" onClick={handleSubmitDiagnosis} disabled={diagChoice === null}>
              Valider le diagnostic
            </button>
          </section>
        ) : null}

        {(session.state === 'in_progress' || session.state === 'validating') ? (
          <section className="config-section">
            <SectionTitle>Étape {session.currentStep + 1} / {sc.steps.length}</SectionTitle>
            {step ? (
              <>
                <p>{step.hint}</p>
                <p className="subtle-note">Action : {step.action} · Cible : {step.target} · Outil : {step.tool}</p>
                <label className="subtle-note">Outil sélectionné :</label>
                <select value={tool ?? ''} onChange={(e) => setTool(e.target.value)} className="disassembly-select">
                  {TOOLS.map((t) => <option key={t} value={t}>{t}</option>)}
                </select>
                <div className="disassembly-actions">
                  <button type="button" className="primary-button compact-button" onClick={handleAttempt} disabled={!tool}>
                    <Wrench size={15} /> Valider l'étape
                  </button>
                  <button type="button" className="secondary-button compact-button" onClick={handleHint}>
                    Indice (-3 pts)
                  </button>
                </div>
              </>
            ) : (
              <p>Toutes les étapes sont faites.</p>
            )}
          </section>
        ) : null}

        {session.state === 'done' ? (
          <section className="config-section">
            <SectionTitle>Résultat</SectionTitle>
            <p className="quiz-score">Score : {session.score}</p>
            <p>Erreurs : {session.errors.length}</p>
            <p>Indices utilisés : {session.hintsUsed}</p>
            {session.timeBonus ? <p>Bonus temps : +{session.timeBonus}</p> : null}
          </section>
        ) : null}

        {message ? <p className="info-callout">{message}</p> : null}

        <div className="disassembly-actions">
          <button type="button" className="secondary-button compact-button" onClick={reset}>
            <RotateCcw size={14} /> Réinitialiser
          </button>
        </div>

        {session.errors.length > 0 ? (
          <section className="config-section">
            <SectionTitle>Erreurs</SectionTitle>
            <ul>
              {session.errors.map((e, i) => <li key={i}>{e.message}</li>)}
            </ul>
          </section>
        ) : null}
      </div>
    </div>
  )
}

function SectionTitle({ children }) {
  return <h4 className="detail-section-title">{children}</h4>
}

function engineCurrentStep(session) {
  return session.scenario.steps[session.currentStep] ?? null
}
// avoid name clash with engine import
import * as engine from '../modules/maintenance/engine'
import { RotateCcw } from 'lucide-react'