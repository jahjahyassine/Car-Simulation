import { COMPONENT_BY_ID, CATEGORY_BY_ID } from '../../data/components'
import { useAppStore } from '../../store/useAppStore'
import { ComponentIcon } from '../common/ComponentIcon'

const numberFormatter = new Intl.NumberFormat('fr-FR')

export function StageHud() {
  const hoveredId = useAppStore((state) => state.hoveredId)
  const selectedId = useAppStore((state) => state.selectedId)
  const isolationId = useAppStore((state) => state.isolationId)
  const modelStats = useAppStore((state) => state.modelStats)
  const mode = useAppStore((state) => state.mode)

  const readout = hoveredId
    ? { label: 'Survol', component: COMPONENT_BY_ID[hoveredId] }
    : selectedId
      ? { label: 'Sélection', component: COMPONENT_BY_ID[selectedId] }
      : null

  const component = readout?.component
  const category = component ? CATEGORY_BY_ID[component.category] : null
  const isolatedStats =
    isolationId && isolationId === selectedId
      ? modelStats?.componentStats?.[isolationId]
      : null
  const isIsolated = Boolean(isolatedStats?.meshes)
  const showCaption = mode === 'overview' || mode === 'explore'

  return (
    <div className="stage-hud">
      {showCaption ? (
        <div className="stage-caption">
          <span className="stage-overline">
            <span className="stage-rule" aria-hidden="true" />
            Porsche · Étude du modèle
          </span>
          <div className="stage-title-row">
            <h1>
              <span>992</span> GT3 R
            </h1>
            <span className="stage-type">Type 992</span>
          </div>
          <p className="stage-meta">
            {modelStats?.meshes
              ? `${numberFormatter.format(modelStats.meshes)} maillages`
              : 'Modèle 3D local'}
            {modelStats?.triangles
              ? ` · ${numberFormatter.format(modelStats.triangles)} triangles`
              : ''}
          </p>
        </div>
      ) : (
        <span className="stage-overline stage-overline-compact">
          <span className="stage-rule" aria-hidden="true" />
          Porsche 992 GT3 R
        </span>
      )}

      {component ? (
        <div className={`stage-readout ${component.available ? 'stage-readout--available' : 'stage-readout--info-only'}`}>
          <span className="readout-kicker">{readout.label}</span>
          <div className="readout-main">
            <span className="readout-icon">
              <ComponentIcon name={component.icon} size={18} />
            </span>
            <div>
              <strong>{component.name}</strong>
              <span>{category?.label}</span>
            </div>
          </div>
          <span className="readout-status">
            <span
              className={`status-dot ${isIsolated ? 'status-dot--isolated' : component.available ? '' : 'status-dot--warning'}`}
            />
            {isIsolated
              ? 'Vue isolée'
              : component.available
                ? 'Sélectionnable'
                : 'Fiche pédagogique'}
          </span>
          {isIsolated ? (
            <span className="readout-isolation" data-testid="isolation-badge">
              {numberFormatter.format(isolatedStats.meshes)} maillages ·{' '}
              {numberFormatter.format(isolatedStats.triangles)} triangles visibles
            </span>
          ) : null}
        </div>
      ) : null}
    </div>
  )
}