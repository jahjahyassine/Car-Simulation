import { useEffect, useRef, useState } from 'react'
import { Play, Pause, SkipBack, SkipForward, RotateCcw, Wrench } from 'lucide-react'
import { PARTS, SYSTEMS } from '../modules/assembly'
import * as graph from '../modules/assembly/dependencyGraph'
import * as controller from '../modules/assembly/disassemblyController'
import { useAssemblyStore } from '../state/useAssemblyStore'
import { useAppStore } from '../store/useAppStore'

export function DisassemblyPanel() {
  const registry = useAppStore((s) => s.modelRegistry)
  const removed = useAssemblyStore((s) => s.removed)
  const removeStore = useAssemblyStore((s) => s.remove)
  const installStore = useAssemblyStore((s) => s.install)
  const canRemoveStore = useAssemblyStore((s) => s.canRemove)
  const canInstallStore = useAssemblyStore((s) => s.canInstall)
  const resetStore = useAssemblyStore((s) => s.reset)

  const [targetId, setTargetId] = useState(PARTS[0]?.id ?? '')
  const [steps, setSteps] = useState([])
  const [stepIndex, setStepIndex] = useState(0)
  const [isPlaying, setIsPlaying] = useState(false)
  const [busy, setBusy] = useState(false)
  const [message, setMessage] = useState('')
  const [systemId, setSystemId] = useState(SYSTEMS[0]?.id ?? '')
  const [systemAmount, setSystemAmount] = useState(0)
  const playTimer = useRef(null)

  const removedSet = new Set(removed)

  // Build removal steps when target changes
  useEffect(() => {
    if (!targetId) return
    const order = graph.removalOrder(PARTS, targetId)
    setSteps(order)
    setStepIndex(0)
  }, [targetId])

  const clearMessage = () => setMessage('')

  const doRemoveOne = async (id) => {
    const check = canRemoveStore(id)
    if (!check.ok) {
      if (check.reason === 'dependencies') {
        setMessage(`Retirez d'abord : ${check.missing.join(', ')}`)
      } else if (check.reason === 'already_removed') {
        setMessage('Pièce déjà démontée.')
      } else {
        setMessage('Impossible de démonter cette pièce.')
      }
      return false
    }
    const part = controller.findPart(id)
    setBusy(true)
    await controller.animateRemove(part, registry)
    const res = removeStore(id)
    setBusy(false)
    if (!res.ok) {
      setMessage("Échec de la mise à jour de l'état.")
      return false
    }
    eventBusSafe.emit('part:removed', { id })
    return true
  }

  const handleRemoveTarget = async () => {
    clearMessage()
    // Remove in dependency order, skipping already removed
    const order = graph.removalOrder(PARTS, targetId)
    for (const id of order) {
      if (removedSet.has(id)) continue
      const ok = await doRemoveOne(id)
      if (!ok) return
    }
    setMessage('Démontage terminé.')
  }

  const handleInstallAll = async () => {
    clearMessage()
    // Install in reverse dependency order
    const toInstall = [...removed].reverse()
    for (const id of toInstall) {
      const check = canInstallStore(id)
      if (!check.ok) continue
      const part = controller.findPart(id)
      // show first
      installStore(id)
      setBusy(true)
      await controller.animateInstall(part, registry)
      setBusy(false)
    }
    setMessage('Remontage terminé.')
  }

  const handleReset = () => {
    clearMessage()
    resetStore()
    // animate all back? positions remain; reset bases
    controller.resetBases()
    setMessage('Réinitialisé.')
  }

  // Timeline step navigation
  const stepForward = async () => {
    if (busy) return
    clearMessage()
    // find next not-removed step
    let idx = stepIndex
    while (idx < steps.length && removedSet.has(steps[idx])) idx++
    if (idx >= steps.length) {
      setMessage('Toutes les étapes sont démontées.')
      return
    }
    const ok = await doRemoveOne(steps[idx])
    if (ok) setStepIndex(Math.min(idx + 1, steps.length))
  }

  const stepBackward = async () => {
    if (busy) return
    clearMessage()
    // install the last removed step in reverse
    let idx = stepIndex - 1
    while (idx >= 0 && !removedSet.has(steps[idx])) idx--
    if (idx < 0) {
      setMessage('Rien à remonter.')
      return
    }
    const id = steps[idx]
    const check = canInstallStore(id)
    if (!check.ok) {
      setMessage('Impossible de remonter (dépendances).')
      return
    }
    const part = controller.findPart(id)
    installStore(id)
    setBusy(true)
    await controller.animateInstall(part, registry)
    setBusy(false)
    setStepIndex(idx)
  }

  // Auto-play
  useEffect(() => {
    if (!isPlaying) {
      if (playTimer.current) {
        clearInterval(playTimer.current)
        playTimer.current = null
      }
      return
    }
    playTimer.current = setInterval(() => {
      stepForward()
    }, 1200)
    return () => {
      if (playTimer.current) clearInterval(playTimer.current)
    }
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [isPlaying])

  // System explode (only when nothing is removed, to avoid clobbering disassembly offsets)
  useEffect(() => {
    if (!registry || removed.length > 0) return
    const parts = PARTS.filter((p) => p.system === systemId)
    for (const part of parts) {
      const node = registry.scene.getObjectByName(part.meshNode)
      if (!node) continue
      if (!node.userData.auto3dSystemBase) {
        node.userData.auto3dSystemBase = node.position.clone()
      }
      const base = node.userData.auto3dSystemBase
      const dir = new THREE.Vector3(...(part.explode?.direction ?? [0, 0, 0]))
      const dist = (part.explode?.distance ?? 0) * systemAmount
      node.position.copy(base).addScaledVector(dir, dist)
    }
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [systemAmount, systemId, removed.length])

  const handleSystemAmount = (v) => setSystemAmount(Number(v))

  return (
    <div className="disassembly-panel">
      <div className="panel-content">
        <span className="overline">Démontage réaliste</span>
        <h3>Atelier de démontage</h3>
        <p className="subtle-note">
          Respecte l'ordre des dépendances. Une pièce ne se démonte que si ses
          prérequis sont déjà retirés.
        </p>

        <section className="config-section">
          <SectionTitle>Pièce cible</SectionTitle>
          <select
            value={targetId}
            onChange={(e) => setTargetId(e.target.value)}
            className="disassembly-select"
          >
            {PARTS.map((p) => (
              <option key={p.id} value={p.id}>
                {p.name}
              </option>
            ))}
          </select>
          <div className="disassembly-actions">
            <button
              type="button"
              className="primary-button compact-button"
              onClick={handleRemoveTarget}
              disabled={busy}
            >
              <Wrench size={15} /> Démonter
            </button>
            <button
              type="button"
              className="secondary-button compact-button"
              onClick={handleInstallAll}
              disabled={busy || removed.length === 0}
            >
              <RotateCcw size={15} /> Remonter tout
            </button>
            <button
              type="button"
              className="secondary-button compact-button"
              onClick={handleReset}
              disabled={busy}
            >
              Réinitialiser
            </button>
          </div>
        </section>

        <section className="config-section">
          <SectionTitle>Chronologie</SectionTitle>
          <div className="disassembly-timeline">
            <div className="timeline-controls">
              <button type="button" onClick={stepBackward} disabled={busy} aria-label="Étape précédente">
                <SkipBack size={15} />
              </button>
              <button
                type="button"
                onClick={() => setIsPlaying((v) => !v)}
                disabled={busy}
                aria-label={isPlaying ? 'Pause' : 'Lecture'}
              >
                {isPlaying ? <Pause size={15} /> : <Play size={15} />}
              </button>
              <button type="button" onClick={stepForward} disabled={busy} aria-label="Étape suivante">
                <SkipForward size={15} />
              </button>
              <span className="timeline-progress">
                {stepIndex} / {steps.length}
              </span>
            </div>
            <ol className="timeline-steps">
              {steps.map((id, i) => {
                const part = PARTS.find((p) => p.id === id)
                const isDone = removedSet.has(id)
                return (
                  <li
                    key={id}
                    className={`${i < stepIndex ? 'is-done' : ''} ${isDone ? 'is-removed' : ''}`}
                  >
                    <span className="timeline-index">{i + 1}</span>
                    <span>{part?.name ?? id}</span>
                    {isDone ? <Wrench size={12} /> : null}
                  </li>
                )
              })}
            </ol>
          </div>
        </section>

        <section className="config-section">
          <SectionTitle>Éclatement par système</SectionTitle>
          <select
            value={systemId}
            onChange={(e) => setSystemId(e.target.value)}
            className="disassembly-select"
          >
            {SYSTEMS.map((s) => (
              <option key={s.id} value={s.id}>
                {s.name}
              </option>
            ))}
          </select>
          <input
            type="range"
            min="0"
            max="100"
            step="1"
            value={Math.round(systemAmount * 100)}
            onChange={(e) => handleSystemAmount(Number(e.target.value) / 100)}
            aria-label="Éclatement du système"
          />
          <span className="deck-value">{Math.round(systemAmount * 100)}%</span>
        </section>

        {message ? <p className="info-callout">{message}</p> : null}
        {removed.length > 0 ? (
          <p className="subtle-note">Démontées : {removed.length} pièce(s).</p>
        ) : null}
      </div>
    </div>
  )
}

function SectionTitle({ children }) {
  return <h4 className="detail-section-title">{children}</h4>
}

// helper to check base capture without importing three internals
function controllerBaseHas(node) {
  return Boolean(node.userData.auto3dSystemBase)
}

// Avoid require() in browser bundle: import THREE at top instead.
import * as THREE from 'three'
import { eventBus as eventBusSafe } from '../core/EventBus'
