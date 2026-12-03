import { useEffect, useRef, useState } from 'react'
import {
  ChevronRight,
  ImageUp,
  Layers,
  LoaderCircle,
  RotateCcw,
  ScanSearch,
  Sparkles,
  TriangleAlert,
} from 'lucide-react'
import { analyzeImage } from '../api/analyzeImage'
import { getGeneratedPart, PART_TYPE_LABELS } from '../utils/recipe'
import { useAppStore } from '../store/useAppStore'

const MAX_FILE_BYTES = 12 * 1024 * 1024
const ACCEPTED = ['image/png', 'image/jpeg', 'image/webp']
const EXPLODE_PRESETS = [0, 0.4, 0.7, 1]

function readAsDataUrl(file) {
  return new Promise((resolve, reject) => {
    const reader = new FileReader()
    reader.onload = () => resolve(reader.result)
    reader.onerror = () => reject(new Error('Impossible de lire cette image.'))
    reader.readAsDataURL(file)
  })
}

export function UploadPanel() {
  const inputRef = useRef(null)
  const requestRef = useRef(null)
  const [dragActive, setDragActive] = useState(false)

  const uploadImage = useAppStore((state) => state.uploadImage)
  const uploadRecipe = useAppStore((state) => state.uploadRecipe)
  const uploadStatus = useAppStore((state) => state.uploadStatus)
  const uploadError = useAppStore((state) => state.uploadError)
  const selectedId = useAppStore((state) => state.selectedId)
  const explosionTarget = useAppStore((state) => state.explosionTarget)
  const setUploadImage = useAppStore((state) => state.setUploadImage)
  const setUploadStatus = useAppStore((state) => state.setUploadStatus)
  const setUploadRecipe = useAppStore((state) => state.setUploadRecipe)
  const setUploadError = useAppStore((state) => state.setUploadError)
  const clearUpload = useAppStore((state) => state.clearUpload)
  const setExplosion = useAppStore((state) => state.setExplosion)
  const selectComponent = useAppStore((state) => state.selectComponent)
  const clearSelection = useAppStore((state) => state.clearSelection)

  const selectedPart = getGeneratedPart(uploadRecipe, selectedId)
  const analyzing = uploadStatus === 'analyzing'

  useEffect(() => () => requestRef.current?.abort(), [])

  const handleFile = async (file) => {
    if (!file) return
    requestRef.current?.abort()
    requestRef.current = null
    if (!ACCEPTED.includes(file.type)) {
      setUploadError('Choisissez un PNG, JPEG ou WEBP.')
      return
    }
    if (file.size > MAX_FILE_BYTES) {
      setUploadError('Image trop volumineuse : 12 Mo maximum.')
      return
    }
    try {
      const dataUrl = await readAsDataUrl(file)
      setUploadImage({ dataUrl, name: file.name, mimeType: file.type })
    } catch (error) {
      setUploadError(error.message)
    }
  }

  const handleAnalyze = async () => {
    if (!uploadImage || analyzing) return
    const controller = new AbortController()
    requestRef.current = controller
    setUploadStatus('analyzing')
    try {
      const recipe = await analyzeImage(uploadImage, { signal: controller.signal })
      if (controller.signal.aborted) return
      setUploadRecipe(recipe)
    } catch (error) {
      if (controller.signal.aborted || error.name === 'AbortError') return
      setUploadError(error.message || 'Analyse impossible.')
    } finally {
      if (requestRef.current === controller) requestRef.current = null
    }
  }

  const handleReset = () => {
    requestRef.current?.abort()
    requestRef.current = null
    clearUpload()
  }

  const handleDrop = (event) => {
    event.preventDefault()
    setDragActive(false)
    handleFile(event.dataTransfer.files?.[0])
  }

  return (
    <div className="panel-content upload-panel">
      <div className="upload-intro">
        <span className="large-panel-icon upload-icon">
          <Sparkles size={23} />
        </span>
        <span className="panel-eyebrow">Vision → assemblage</span>
        <h3>Une image, des pièces séparables.</h3>
        <p>
          Envoyez une photo ou un schéma mécanique. Gemini identifie les composants,
          puis AUTO3D construit une scène paramétrique que vous pouvez orbiter, isoler
          et éclater.
        </p>
      </div>

      <input
        ref={inputRef}
        type="file"
        accept="image/png,image/jpeg,image/webp"
        className="visually-hidden"
        onChange={(event) => {
          handleFile(event.target.files?.[0])
          event.target.value = ''
        }}
        aria-label="Choisir une image"
      />

      <button
        type="button"
        className={`upload-dropzone ${dragActive ? 'is-active' : ''} ${uploadImage ? 'has-image' : ''}`}
        onClick={() => inputRef.current?.click()}
        onDragOver={(event) => {
          event.preventDefault()
          setDragActive(true)
        }}
        onDragLeave={() => setDragActive(false)}
        onDrop={handleDrop}
      >
        {uploadImage ? (
          <>
            <img src={uploadImage.dataUrl} alt="Aperçu de l’image téléversée" />
            <span className="upload-dropzone-copy">
              <strong>{uploadImage.name}</strong>
              <small>Cliquer pour changer l’image</small>
            </span>
          </>
        ) : (
          <>
            <ImageUp size={26} aria-hidden="true" />
            <strong>Déposer une image ici</strong>
            <small>PNG, JPEG ou WEBP · 12 Mo maximum</small>
          </>
        )}
      </button>

      <button
        type="button"
        className="primary-button full-button upload-analyze"
        onClick={handleAnalyze}
        disabled={!uploadImage || analyzing}
      >
        {analyzing ? (
          <>
            <LoaderCircle size={16} className="spin" />
            Analyse en cours…
          </>
        ) : (
          <>
            <ScanSearch size={16} />
            Construire la scène 3D
          </>
        )}
      </button>

      {analyzing ? (
        <div className="upload-status" role="status">
          <span className="upload-status-bar">
            <span />
          </span>
          <small>Le modèle analyse les composants visibles et leurs relations spatiales.</small>
        </div>
      ) : null}

      {uploadError ? (
        <div className="upload-error" role="alert">
          <TriangleAlert size={16} />
          <div>
            <strong>Analyse interrompue</strong>
            <p>{uploadError}</p>
          </div>
        </div>
      ) : null}

      {uploadRecipe ? (
        <>
          <div className="recipe-summary">
            <span className="panel-kicker">Scène générée</span>
            <h4>{uploadRecipe.objectLabel}</h4>
            {uploadRecipe.summary ? <p>{uploadRecipe.summary}</p> : null}
            <div className="recipe-stat-row">
              <span>
                <Layers size={13} /> {uploadRecipe.parts.length} composants
              </span>
              <span>Éclaté disponible</span>
            </div>
          </div>

          <div className="generated-explode">
            <div className="generated-explode-head">
              <span className="panel-kicker">Vue éclatée</span>
              <strong>{Math.round(explosionTarget * 100)}%</strong>
            </div>
            <label className="upload-explode-range">
              <span className="visually-hidden">Écartement des composants générés</span>
              <input
                type="range"
                min="0"
                max="1"
                step="0.01"
                value={explosionTarget}
                onChange={(event) => setExplosion(event.target.value)}
              />
            </label>
            <div className="explode-presets" aria-label="Préréglages de la vue éclatée">
              {EXPLODE_PRESETS.map((preset) => (
                <button
                  key={preset}
                  type="button"
                  className={Math.abs(explosionTarget - preset) < 0.02 ? 'is-active' : ''}
                  onClick={() => setExplosion(preset)}
                >
                  {preset === 0 ? 'Assemblé' : `${Math.round(preset * 100)}%`}
                </button>
              ))}
            </div>
          </div>

          <div className="recipe-parts-head">
            <SectionLabel>Composants détectés</SectionLabel>
            {selectedId ? (
              <button type="button" className="text-button" onClick={clearSelection}>
                Tout afficher
              </button>
            ) : null}
          </div>

          <ul className="recipe-parts">
            {uploadRecipe.parts.map((part) => (
              <li key={part.id}>
                <button
                  type="button"
                  className={`recipe-part-button ${selectedId === part.id ? 'is-active' : ''}`}
                  onClick={() => selectComponent(part.id)}
                >
                  <span className="recipe-part-index">{PART_TYPE_LABELS[part.type] ?? part.type}</span>
                  <span className="recipe-part-copy">
                    <strong>{part.name}</strong>
                    <small>
                      {part.system} · confiance {Math.round(part.confidence * 100)}%
                    </small>
                  </span>
                  <ChevronRight size={14} aria-hidden="true" />
                </button>
              </li>
            ))}
          </ul>

          {selectedPart ? (
            <div className="generated-detail">
              <span className="panel-kicker">Pièce sélectionnée</span>
              <h4>{selectedPart.name}</h4>
              {selectedPart.description ? <p>{selectedPart.description}</p> : null}
              <dl>
                <div>
                  <dt>Primitive</dt>
                  <dd>{PART_TYPE_LABELS[selectedPart.type] ?? selectedPart.type}</dd>
                </div>
                <div>
                  <dt>Matériau</dt>
                  <dd>{selectedPart.material}</dd>
                </div>
                <div>
                  <dt>Position</dt>
                  <dd>{selectedPart.position.map((value) => value.toFixed(2)).join(' · ')}</dd>
                </div>
              </dl>
            </div>
          ) : null}

          {uploadRecipe.limitations ? (
            <details className="panel-disclosure upload-limitations">
              <summary>Limites de la reconstruction</summary>
              <p>{uploadRecipe.limitations}</p>
            </details>
          ) : null}

          <button type="button" className="secondary-button full-button upload-reset" onClick={handleReset}>
            <RotateCcw size={15} />
            Recommencer avec une autre image
          </button>
        </>
      ) : (
        <p className="subtle-note upload-note">
          La clé API reste côté serveur : elle n’est jamais incluse dans le bundle React.
        </p>
      )}
    </div>
  )
}

function SectionLabel({ children }) {
  return <h4 className="detail-section-title">{children}</h4>
}
