import { Boxes, ImageUp, X } from 'lucide-react'
import { PART_TYPE_LABELS } from '../utils/recipe'
import { useAppStore } from '../store/useAppStore'

export function GeneratedPartsExplorer() {
  const uploadImage = useAppStore((state) => state.uploadImage)
  const uploadRecipe = useAppStore((state) => state.uploadRecipe)
  const selectedId = useAppStore((state) => state.selectedId)
  const selectComponent = useAppStore((state) => state.selectComponent)
  const setHovered = useAppStore((state) => state.setHovered)
  const leftOpen = useAppStore((state) => state.leftOpen)
  const mobileLeft = useAppStore((state) => state.mobileLeft)
  const setLeftOpen = useAppStore((state) => state.setLeftOpen)
  const closeMobilePanels = useAppStore((state) => state.closeMobilePanels)

  const close = () => {
    setLeftOpen(false)
    closeMobilePanels()
  }

  return (
    <aside
      className={`sidebar sidebar-left ${leftOpen ? 'is-desktop-open' : ''} ${mobileLeft ? 'is-open' : ''} generated-explorer`}
      aria-label="Composants générés"
    >
      <div className="panel-heading explorer-heading">
        <div>
          <span className="panel-kicker">Vision → 3D</span>
          <h2>Composants générés</h2>
        </div>
        <button type="button" className="icon-button panel-close" onClick={close} aria-label="Fermer la liste">
          <X size={17} />
        </button>
      </div>

      {!uploadRecipe ? (
        <div className="generated-explorer-empty">
          <ImageUp size={24} />
          <p>Uploadez une image pour générer la liste des composants.</p>
        </div>
      ) : (
        <>
          <div className="explorer-summary">
            <span>{uploadRecipe.objectLabel}</span>
            <span className="summary-dot" aria-hidden="true" />
            <span>{uploadRecipe.parts.length} pièces</span>
          </div>
          {uploadImage ? (
            <div className="generated-source-thumb">
              <img src={uploadImage.dataUrl} alt="Source de la reconstruction" />
            </div>
          ) : null}
          <div className="explorer-scroll">
            {uploadRecipe.parts.map((part) => (
              <button
                key={part.id}
                type="button"
                className={`generated-explorer-item ${selectedId === part.id ? 'is-selected' : ''}`}
                onClick={() => selectComponent(part.id)}
                onMouseEnter={() => setHovered(part.id)}
                onMouseLeave={() => setHovered(null)}
              >
                <span className="explorer-icon">
                  <Boxes size={16} />
                </span>
                <span className="explorer-copy">
                  <span className="explorer-name">{part.name}</span>
                  <span className="explorer-tagline">{PART_TYPE_LABELS[part.type] ?? part.type}</span>
                </span>
              </button>
            ))}
          </div>
        </>
      )}
    </aside>
  )
}
