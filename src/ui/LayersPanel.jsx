import { useEffect, useState } from 'react'
import { Eye, Layers, Zap } from 'lucide-react'
import { systems } from '../modules/systems/systemResolver'
import { applyLayers, resetLayers, captureLayerBases } from '../modules/systems/layerController'
import { useAssemblyStore } from '../state/useAssemblyStore'
import { useAppStore } from '../store/useAppStore'

const ALL_SYSTEMS = systems()

export function LayersPanel() {
  const registry = useAppStore((s) => s.modelRegistry)
  const layersMode = useAssemblyStore((s) => s.layersMode)
  const setLayersMode = useAssemblyStore((s) => s.setLayersMode)
  const soloSystem = useAssemblyStore((s) => s.soloSystem)
  const setSoloSystem = useAssemblyStore((s) => s.setSoloSystem)
  const ghostMode = useAssemblyStore((s) => s.ghostMode)
  const setGhostMode = useAssemblyStore((s) => s.setGhostMode)
  const fluxMode = useAssemblyStore((s) => s.fluxMode)
  const setFluxMode = useAssemblyStore((s) => s.setFluxMode)
  const layerAmount = useAssemblyStore((s) => s.layerAmount)
  const setLayerAmount = useAssemblyStore((s) => s.setLayerAmount)
  const hiddenSystems = useAssemblyStore((s) => s.hiddenSystems)
  const toggleSystem = useAssemblyStore((s) => s.toggleSystemVisibility)

  const [enabledSystems, setEnabledSystems] = useState(() => new Set(ALL_SYSTEMS.map((s) => s.id)))

  useEffect(() => {
    if (!registry) return
    captureLayerBases(registry)
  }, [registry])

  useEffect(() => {
    if (!registry) return
    if (!layersMode) {
      resetLayers(registry)
      return
    }
    const solo = soloSystem && enabledSystems.has(soloSystem) ? soloSystem : null
    applyLayers(registry, {
      enabled: true,
      amount: layerAmount,
      soloSystem: solo,
      ghost: ghostMode,
      flux: fluxMode,
      fluxSystems: new Set(['cooling', 'fuel', 'electrical']),
    })
    // hide systems toggled off: make their meshes invisible? Instead ghost them heavily.
  }, [registry, layersMode, layerAmount, soloSystem, ghostMode, fluxMode, enabledSystems])

  const toggleEnabled = (id) => {
    setEnabledSystems((prev) => {
      const next = new Set(prev)
      if (next.has(id)) next.delete(id)
      else next.add(id)
      return next
    })
    toggleSystem(id)
  }

  return (
    <div className="disassembly-panel">
      <div className="panel-content">
        <span className="overline">Vue par systèmes</span>
        <h3>Couches de la voiture</h3>
        <p className="subtle-note">
          Chaque système devient une couche colorée, semi-transparente et décalée.
        </p>

        <section className="config-section">
          <div className="disassembly-actions">
            <button
              type="button"
              className={`primary-button compact-button ${layersMode ? 'is-active' : ''}`}
              onClick={() => setLayersMode(!layersMode)}
            >
              <Layers size={15} /> {layersMode ? 'Désactiver' : 'Vue Couches'}
            </button>
            <button
              type="button"
              className={`secondary-button compact-button ${ghostMode ? 'is-active' : ''}`}
              onClick={() => setGhostMode(!ghostMode)}
              disabled={!layersMode}
            >
              <Eye size={15} /> Fantôme
            </button>
            <button
              type="button"
              className={`secondary-button compact-button ${fluxMode ? 'is-active' : ''}`}
              onClick={() => setFluxMode(!fluxMode)}
              disabled={!layersMode}
            >
              <Zap size={15} /> Flux
            </button>
          </div>
        </section>

        {layersMode ? (
          <>
            <section className="config-section">
              <SectionTitle>Éclatement des couches</SectionTitle>
              <input
                type="range"
                min="0"
                max="100"
                step="1"
                value={Math.round(layerAmount * 100)}
                onChange={(e) => setLayerAmount(Number(e.target.value) / 100)}
                aria-label="Éclatement des couches"
              />
              <span className="deck-value">{Math.round(layerAmount * 100)}%</span>
            </section>

            <section className="config-section">
              <SectionTitle>Systèmes</SectionTitle>
              <p className="subtle-note">Cliquer pour isoler (solo).</p>
              <ul className="layers-list">
                {ALL_SYSTEMS.map((s) => {
                  const enabled = enabledSystems.has(s.id)
                  const isSolo = soloSystem === s.id
                  return (
                    <li key={s.id} className={`layers-item ${isSolo ? 'is-solo' : ''}`}>
                      <button
                        type="button"
                        className="layers-toggle"
                        onClick={() => toggleEnabled(s.id)}
                        aria-pressed={enabled}
                      >
                        <span className="layers-swatch" style={{ backgroundColor: s.color, opacity: s.available ? 1 : 0.4 }} />
                        <span>{s.name}</span>
                        {!s.available ? <span className="soft-badge">non modélisé</span> : null}
                      </button>
                      <button
                        type="button"
                        className={`layers-solo ${isSolo ? 'is-active' : ''}`}
                        onClick={() => setSoloSystem(isSolo ? null : s.id)}
                        aria-pressed={isSolo}
                        title="Isoler ce système"
                      >
                        Solo
                      </button>
                    </li>
                  )
                })}
              </ul>
            </section>
          </>
        ) : null}
      </div>
    </div>
  )
}

function SectionTitle({ children }) {
  return <h4 className="detail-section-title">{children}</h4>
}
