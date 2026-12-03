import { useEffect, useMemo, useRef } from 'react'
import {
  ArrowUpRight,
  BookOpen,
  Check,
  ChevronDown,
  ChevronRight,
  Crosshair,
  Eye,
  EyeOff,
  Info,
  LampCeiling,
  Layers,
  Lightbulb,
  MapPin,
  RotateCcw,
  Ruler,
  Settings2,
  Sparkles,
  TriangleAlert,
  X,
} from 'lucide-react'
import {
  CATEGORY_BY_ID,
  COMPONENT_BY_ID,
  COMPONENTS,
  MODEL_SUMMARY,
} from '../../data/components'
import { ENVIRONMENTS, PAINTS, RIM_COLOURS } from '../../data/config'
import { useAppStore } from '../../store/useAppStore'
import { ComponentIcon } from '../common/ComponentIcon'
import { Switch } from '../common/Switch'
import { DisassemblyPanel } from '../../ui/DisassemblyPanel'
import { LayersPanel } from '../../ui/LayersPanel'
import { EducationPanel } from '../../ui/EducationPanel'
import { MaintenancePanel } from '../../ui/MaintenancePanel'
import { Drawing2DPanel } from '../../ui/Drawing2DPanel'
import { UploadPanel } from '../../ui/UploadPanel'

const numberFormatter = new Intl.NumberFormat('fr-FR')
const decimalFormatter = new Intl.NumberFormat('fr-FR', {
  maximumFractionDigits: 2,
  minimumFractionDigits: 0,
})

function formatNumber(value) {
  return value === null || value === undefined ? '—' : numberFormatter.format(value)
}

function formatDimensions(dimensions) {
  if (!dimensions) return '—'
  return `${decimalFormatter.format(dimensions.length)} × ${decimalFormatter.format(dimensions.width)} × ${decimalFormatter.format(dimensions.height)} m`
}

function AvailabilityBadge({ available }) {
  return (
    <span className={`availability-badge ${available ? 'availability-badge--available' : 'availability-badge--info-only'}`}>
      {available ? <Check size={12} /> : <BookOpen size={12} />}
      {available ? 'Géométrie présente' : 'Fiche pédagogique'}
    </span>
  )
}

function SectionTitle({ children }) {
  return <h4 className="detail-section-title">{children}</h4>
}

function OverviewContent() {
  const setMode = useAppStore((state) => state.setMode)
  const openMobileLeft = useAppStore((state) => state.openMobileLeft)
  const selectComponent = useAppStore((state) => state.selectComponent)
  const modelStats = useAppStore((state) => state.modelStats)
  const availableCount = COMPONENTS.filter((component) => component.available).length

  const startExploring = () => {
    setMode('explore')
    if (window.matchMedia('(max-width: 1290px)').matches) openMobileLeft()
  }

  const showInfoOnly = (id) => selectComponent(id)

  return (
    <div className="panel-content overview-content">
      <div className="overview-hero">
        <span className="panel-eyebrow">Porsche 992 GT3 R</span>
        <h3>
          L'architecture
          <br />
          <span>de la performance.</span>
        </h3>
        <p>
          Un modèle 3D local, explorable dans ses moindres détails documentés.
          Sélectionnez une pièce pour comprendre sa fonction, sa place et sa
          représentation réelle dans le fichier.
        </p>
      </div>

      <div className="overview-actions">
        <button type="button" className="btn btn--primary btn--full" onClick={startExploring}>
          Explorer les {availableCount} composants
          <ArrowUpRight size={16} />
        </button>
        <button type="button" className="btn btn--secondary btn--full" onClick={() => setMode('config')}>
          <Settings2 size={15} />
          Configurer la voiture
        </button>
      </div>

      <div className="stat-ledger" aria-label="Statistiques du modèle">
        <div>
          <span>Maillages</span>
          <strong>{formatNumber(modelStats?.meshes)}</strong>
        </div>
        <div>
          <span>Triangles</span>
          <strong>{formatNumber(modelStats?.triangles)}</strong>
        </div>
        <div>
          <span>Matériaux</span>
          <strong>{formatNumber(modelStats?.materials)}</strong>
        </div>
        <div>
          <span>Textures</span>
          <strong>{formatNumber(modelStats?.textures)}</strong>
        </div>
      </div>

      <div className="dimension-strip">
        <Ruler size={16} aria-hidden="true" />
        <div>
          <span>Boîte englobante du fichier</span>
          <strong>{formatDimensions(modelStats?.dimensions)}</strong>
        </div>
        <span className="dimension-note">L × l × H</span>
      </div>

      <div className="callout callout--accent">
        <Info size={17} aria-hidden="true" />
        <div>
          <strong>Ce que le fichier ne contient pas</strong>
          <p>
            Aucun moteur, aucune transmission et aucun bras de suspension ne sont
            modélisés. Ces fiches restent accessibles comme contenu pédagogique, sans
            sélectionner une géométrie fictive.
          </p>
          <div className="inline-links">
            <button type="button" onClick={() => showInfoOnly('moteur')}>
              Fiche moteur <ChevronRight size={12} />
            </button>
            <button type="button" onClick={() => showInfoOnly('transmission')}>
              Transmission <ChevronRight size={12} />
            </button>
            <button type="button" onClick={() => showInfoOnly('suspension')}>
              Suspension <ChevronRight size={12} />
            </button>
          </div>
        </div>
      </div>

      <details className="disclosure">
        <summary>
          Comment explorer le modèle
          <ChevronDown size={15} aria-hidden="true" />
        </summary>
        <ol className="guide-list">
          <li>
            <span>01</span>
            Faites glisser la scène pour tourner autour du véhicule. Utilisez la
            molette ou le pincement pour zoomer.
          </li>
          <li>
            <span>02</span>
            Survolez une pièce puis cliquez pour ouvrir sa fiche et la mettre en
            évidence.
          </li>
          <li>
            <span>03</span>
            Utilisez le dock inférieur pour changer de vue, écarter la structure ou
            révéler l'habitacle.
          </li>
        </ol>
      </details>

      <div className="attribution-card">
        <span className="panel-kicker">Crédits du modèle</span>
        <p>
          Modèle 3D par{' '}
          <a href={MODEL_SUMMARY.sourceUrl} target="_blank" rel="noreferrer">
            {MODEL_SUMMARY.sourceAuthor}
          </a>{' '}
          sur {MODEL_SUMMARY.sourcePlatform}.
        </p>
        <a
          href={MODEL_SUMMARY.licenseUrl}
          target="_blank"
          rel="noreferrer"
          className="license-link"
        >
          Licence {MODEL_SUMMARY.license}
          <ArrowUpRight size={12} />
        </a>
      </div>
    </div>
  )
}

function ExploreContent() {
  const openMobileLeft = useAppStore((state) => state.openMobileLeft)
  const setLeftOpen = useAppStore((state) => state.setLeftOpen)
  const modelStats = useAppStore((state) => state.modelStats)
  const availableCount = COMPONENTS.filter((component) => component.available).length

  const openExplorer = () => {
    if (window.matchMedia('(max-width: 1290px)').matches) openMobileLeft()
    else setLeftOpen(true)
  }

  return (
    <div className="panel-content explore-content">
      <div className="large-panel-icon">
        <Crosshair size={23} />
      </div>
      <span className="panel-eyebrow">Mode exploration</span>
      <h3>La scène est prête.</h3>
      <p>
        Survolez le véhicule, puis cliquez sur une pièce pour révéler sa fonction, sa
        localisation et les observations faites sur le fichier 3D.
      </p>

      <div className="explore-prompt">
        <div className="prompt-line">
          <span className="prompt-index">01</span>
          <span>Survoler</span>
          <span className="prompt-hint">pièce identifiée</span>
        </div>
        <div className="prompt-line">
          <span className="prompt-index">02</span>
          <span>Cliquer</span>
          <span className="prompt-hint">fiche + cadrage</span>
        </div>
        <div className="prompt-line">
          <span className="prompt-index">03</span>
          <span>Écarter</span>
          <span className="prompt-hint">éclaté ou transparence</span>
        </div>
      </div>

      <button type="button" className="btn btn--primary btn--full" onClick={openExplorer}>
        Ouvrir la bibliothèque
        <ChevronRight size={16} />
      </button>

      <div className="mini-stats-row">
        <span>{availableCount} pièces sélectionnables</span>
        <span className="summary-dot" />
        <span>{formatNumber(modelStats?.meshes)} maillages</span>
      </div>

      <p className="subtle-note">
        Touche <kbd>Échap</kbd> pour désélectionner la pièce active.
      </p>
    </div>
  )
}

const EXPLODE_PRESETS = [0, 0.4, 0.7, 1]

function ExplodedContent() {
  const explosionTarget = useAppStore((state) => state.explosionTarget)
  const setExplosion = useAppStore((state) => state.setExplosion)
  const selectComponent = useAppStore((state) => state.selectComponent)
  const percent = Math.round(explosionTarget * 100)

  return (
    <div className="panel-content exploded-content">
      <div className="large-panel-icon large-panel-icon--accent">
        <Layers size={23} />
      </div>
      <span className="panel-eyebrow">Anatomie de la structure</span>
      <h3>Une lecture en profondeur.</h3>
      <p>
        Les groupes réellement présents dans le fichier sont écartés depuis leur
        position d'origine. La vue reste réversible et chaque pièce revient exactement
        à sa place.
      </p>

      <div className="explode-readout">
        <div>
          <span className="panel-kicker">Écartement actuel</span>
          <strong>{percent}%</strong>
        </div>
        <Layers size={22} aria-hidden="true" />
      </div>

      <div className="explode-presets" aria-label="Préréglages de vue éclatée">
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

      {percent > 0 ? (
        <button
          type="button"
          className="btn btn--secondary btn--full"
          onClick={() => setExplosion(0)}
        >
          <RotateCcw size={15} />
          Réassembler le véhicule
        </button>
      ) : null}

      <SectionTitle>Groupes mis en mouvement</SectionTitle>
      <ul className="explode-list">
        <li>Roues, jantes et disques</li>
        <li>Étriers fixes et porte-moyeux</li>
        <li>Portières et rétroviseurs</li>
        <li>Optiques avant et arrière</li>
        <li>Vitrage, cockpit et harnais</li>
        <li>Châssis Kevlar, radiateur et échappement</li>
      </ul>

      <div className="callout callout--accent">
        <Info size={17} aria-hidden="true" />
        <div>
          <strong>Une vue fidèle à la hiérarchie</strong>
          <p>
            Certains organes internes ne sont pas modélisés. La vue éclatée ne crée
            donc pas de pièces fictives pour combler les manques.
          </p>
          <button
            type="button"
            className="inline-action"
            onClick={() => selectComponent('moteur')}
          >
            Comprendre le cas du moteur <ChevronRight size={12} />
          </button>
        </div>
      </div>

      <p className="subtle-note">
        Le curseur continu reste accessible dans le dock, sous la scène.
      </p>
    </div>
  )
}

function PaintSelector() {
  const paintId = useAppStore((state) => state.paintId)
  const setPaint = useAppStore((state) => state.setPaint)
  const activePaint = PAINTS.find((paint) => paint.id === paintId)

  return (
    <section className="config-section">
      <div className="config-section-head">
        <SectionTitle>Peinture</SectionTitle>
        <span className="config-value">{activePaint?.name}</span>
      </div>
      <div className="swatch-grid swatch-grid--paint">
        {PAINTS.map((paint) => (
          <button
            key={paint.id}
            type="button"
            className={`paint-swatch ${paint.id === paintId ? 'paint-swatch--active' : ''}`}
            onClick={() => setPaint(paint.id)}
            aria-pressed={paint.id === paintId}
            title={paint.name}
          >
            <span
              className="paint-chip"
              style={{
                background: `radial-gradient(circle at 32% 26%, rgba(255,255,255,.42), transparent 35%), ${paint.swatch}`,
              }}
            />
            <span>{paint.name}</span>
            {paint.id === paintId ? <Check size={12} className="swatch-check" /> : null}
          </button>
        ))}
      </div>
    </section>
  )
}

function RimSelector() {
  const rimColourId = useAppStore((state) => state.rimColourId)
  const setRimColour = useAppStore((state) => state.setRimColour)
  const activeRim = RIM_COLOURS.find((rim) => rim.id === rimColourId)

  return (
    <section className="config-section">
      <div className="config-section-head">
        <SectionTitle>Jantes</SectionTitle>
        <span className="config-value">{activeRim?.name}</span>
      </div>
      <div className="rim-row" role="group" aria-label="Couleur des jantes">
        {RIM_COLOURS.map((rim) => (
          <button
            key={rim.id}
            type="button"
            className={`rim-dot-button ${rim.id === rimColourId ? 'rim-dot-button--active' : ''}`}
            onClick={() => setRimColour(rim.id)}
            aria-label={rim.name}
            aria-pressed={rim.id === rimColourId}
            title={rim.name}
          >
            <span style={{ backgroundColor: rim.hex }} />
          </button>
        ))}
      </div>
    </section>
  )
}

function EnvironmentSelector() {
  const environmentId = useAppStore((state) => state.environmentId)
  const setEnvironment = useAppStore((state) => state.setEnvironment)

  return (
    <section className="config-section">
      <SectionTitle>Ambiance lumineuse</SectionTitle>
      <div className="environment-list">
        {ENVIRONMENTS.map((environment) => (
          <button
            key={environment.id}
            type="button"
            className={`environment-option ${environment.id === environmentId ? 'environment-option--active' : ''}`}
            onClick={() => setEnvironment(environment.id)}
            aria-pressed={environment.id === environmentId}
          >
            <span
              className="environment-preview"
              style={{ backgroundImage: environment.gradient }}
            >
              <span
                className="environment-orb"
                style={{ backgroundColor: environment.accent }}
              />
            </span>
            <span className="environment-copy">
              <strong>{environment.name}</strong>
              <span>{environment.subtitle}</span>
            </span>
            {environment.id === environmentId ? (
              <Check size={14} className="environment-check" />
            ) : null}
          </button>
        ))}
      </div>
    </section>
  )
}

function LightingControls() {
  const headlights = useAppStore((state) => state.headlights)
  const taillights = useAppStore((state) => state.taillights)
  const toggleHeadlights = useAppStore((state) => state.toggleHeadlights)
  const toggleTaillights = useAppStore((state) => state.toggleTaillights)

  return (
    <section className="config-section">
      <SectionTitle>Éclairage</SectionTitle>
      <div className="setting-list">
        <div className="setting-row">
          <span className="setting-icon">
            <Lightbulb size={16} />
          </span>
          <span className="setting-copy">
            <strong>Phares avant</strong>
            <small>Matériaux émissifs et projecteurs</small>
          </span>
          <Switch
            checked={headlights}
            onChange={toggleHeadlights}
            label="Activer les phares avant"
          />
        </div>
        <div className="setting-row">
          <span className="setting-icon">
            <LampCeiling size={16} />
          </span>
          <span className="setting-copy">
            <strong>Feux arrière</strong>
            <small>Signature rouge et feu de pluie</small>
          </span>
          <Switch
            checked={taillights}
            onChange={toggleTaillights}
            label="Activer les feux arrière"
          />
        </div>
      </div>
    </section>
  )
}

function ConfigContent() {
  const resetConfiguration = useAppStore((state) => state.resetConfiguration)

  return (
    <div className="panel-content config-content">
      <div className="config-intro">
        <span className="panel-eyebrow">
          <Settings2 size={13} /> Atelier de personnalisation
        </span>
        <h3>Composez votre spécification.</h3>
        <p>
          Les réglages modifient les matériaux, l'éclairage et l'environnement de la
          scène. La géométrie et les textures d'origine du modèle sont conservées.
        </p>
      </div>

      <PaintSelector />
      <RimSelector />
      <EnvironmentSelector />
      <LightingControls />

      <div className="config-footer-actions">
        <button type="button" className="btn btn--secondary btn--full" onClick={resetConfiguration}>
          <RotateCcw size={15} />
          Réinitialiser la configuration
        </button>
        <p className="subtle-note">
          La transparence, les animations et la vue éclatée restent disponibles dans le
          dock sous la scène.
        </p>
      </div>
    </div>
  )
}

function ComponentDetails({ component }) {
  const clearSelection = useAppStore((state) => state.clearSelection)
  const focusComponent = useAppStore((state) => state.focusComponent)
  const isolationId = useAppStore((state) => state.isolationId)
  const exitIsolation = useAppStore((state) => state.exitIsolation)
  const transparency = useAppStore((state) => state.transparency)
  const toggleTransparency = useAppStore((state) => state.toggleTransparency)
  const modelStats = useAppStore((state) => state.modelStats)
  const category = CATEGORY_BY_ID[component.category]
  const componentStats = modelStats?.componentStats?.[component.id]
  const hasGeometry = component.available && (componentStats?.meshes ?? 0) > 0
  const isIsolated = hasGeometry && isolationId === component.id

  return (
    <div className="panel-content component-details" key={component.id}>
      <div className="component-summary">
        <span className={`component-hero-icon ${component.available ? '' : 'component-hero-icon--info-only'}`}>
          <ComponentIcon name={component.icon} size={23} />
        </span>
        <div>
          <span className="component-category">{category?.label}</span>
          <p>{component.tagline}</p>
        </div>
      </div>

      <div className="component-badges">
        <AvailabilityBadge available={component.available} />
        {component.available && !hasGeometry ? (
          <span className="soft-badge">Géométrie non isolable</span>
        ) : null}
      </div>

      {!component.available ? (
        <div className="callout callout--accent">
          <TriangleAlert size={17} aria-hidden="true" />
          <div>
            <strong>Aucune géométrie dans ce fichier</strong>
            <p>
              Cette fiche est exclusivement pédagogique. AUTO3D ne fabrique pas de pièce
              et ne sélectionne aucun maillage pour ce composant.
            </p>
          </div>
        </div>
      ) : null}

      {isIsolated ? (
        <div className="callout callout--accent" data-testid="isolation-callout">
          <Crosshair size={17} aria-hidden="true" />
          <div>
            <strong>Vue isolée active</strong>
            <p>
              Seuls les {formatNumber(componentStats.meshes)} maillages réels de «{' '}
              {component.name} » sont affichés. Le reste du véhicule est masqué pour
              la présentation.
            </p>
          </div>
        </div>
      ) : null}

      <p className="component-description">{component.description}</p>

      <div className="component-actions">
        {hasGeometry ? (
          <button
            type="button"
            className="btn btn--primary btn--compact"
            onClick={() => focusComponent(component.id)}
          >
            <Crosshair size={15} />
            {isIsolated ? 'Recadrer la pièce' : 'Isoler et cadrer'}
          </button>
        ) : null}
        {isIsolated ? (
          <button
            type="button"
            className="btn btn--secondary btn--compact"
            onClick={exitIsolation}
          >
            <EyeOff size={15} />
            Afficher le véhicule
          </button>
        ) : null}
        {hasGeometry &&
        ['habitacle', 'sieges', 'volant', 'ecrans', 'arceau', 'harnais'].includes(component.id) ? (
          <button
            type="button"
            className="btn btn--secondary btn--compact"
            onClick={toggleTransparency}
            aria-pressed={transparency}
          >
            <Eye size={15} />
            {transparency ? 'Masquer la transparence' : 'Voir par transparence'}
          </button>
        ) : null}
      </div>

      {hasGeometry ? (
        <div className="component-metrics">
          <span>
            <strong>{formatNumber(componentStats.meshes)}</strong> maillages
          </span>
          <span>
            <strong>{formatNumber(componentStats.triangles)}</strong> triangles
          </span>
        </div>
      ) : null}

      <div className="detail-block">
        <SectionTitle>Fonction</SectionTitle>
        <p>{component.function}</p>
      </div>

      <div className="detail-block">
        <SectionTitle>Emplacement</SectionTitle>
        <p className="location-line">
          <MapPin size={15} aria-hidden="true" />
          {component.location}
        </p>
      </div>

      {component.technical?.length ? (
        <details className="disclosure">
          <summary>
            Repères techniques
            <ChevronDown size={15} aria-hidden="true" />
          </summary>
          <dl className="tech-list">
            {component.technical.map(([label, value]) => (
              <div key={label}>
                <dt>{label}</dt>
                <dd>{value}</dd>
              </div>
            ))}
          </dl>
        </details>
      ) : null}

      <details className="disclosure" open>
        <summary>
          Dans le fichier 3D
          <ChevronDown size={15} aria-hidden="true" />
        </summary>
        <p className="geometry-note">{component.geometryNote}</p>
      </details>

      {component.didYouKnow ? (
        <div className="did-you-know">
          <Sparkles size={16} aria-hidden="true" />
          <div>
            <span>Le saviez-vous ?</span>
            <p>{component.didYouKnow}</p>
          </div>
        </div>
      ) : null}

      <div className="component-footer">
        <button type="button" className="btn btn--text" onClick={clearSelection}>
          <ChevronRight size={13} className="rotate-180" />
          Revenir au panneau général
        </button>
      </div>
    </div>
  )
}

export function RightPanel() {
  const selectedId = useAppStore((state) => state.selectedId)
  const mode = useAppStore((state) => state.mode)
  const mobileRight = useAppStore((state) => state.mobileRight)
  const rightOpen = useAppStore((state) => state.rightOpen)
  const setRightOpen = useAppStore((state) => state.setRightOpen)
  const closeMobilePanels = useAppStore((state) => state.closeMobilePanels)
  const scrollRef = useRef(null)

  const selectedComponent = selectedId ? COMPONENT_BY_ID[selectedId] : null

  const heading = useMemo(() => {
    if (selectedComponent) {
      return {
        kicker: CATEGORY_BY_ID[selectedComponent.category]?.label ?? 'Composant',
        title: selectedComponent.name,
      }
    }
    if (mode === 'config') return { kicker: 'Atelier', title: 'Configuration' }
    if (mode === 'exploded') return { kicker: 'Anatomie', title: 'Vue éclatée' }
    if (mode === 'disassembly') return { kicker: 'Atelier', title: 'Démontage' }
    if (mode === 'systems') return { kicker: 'Analyse', title: 'Systèmes' }
    if (mode === 'education') return { kicker: 'Pédagogie', title: 'Apprendre' }
    if (mode === 'maintenance') return { kicker: 'Atelier', title: 'Maintenance' }
    if (mode === 'drawing') return { kicker: 'Production', title: 'Dessin 2D' }
    if (mode === 'upload') return { kicker: 'Vision → 3D', title: 'Image' }
    if (mode === 'explore') return { kicker: 'Guide', title: 'Explorer' }
    return { kicker: 'Le projet', title: 'À propos du modèle' }
  }, [mode, selectedComponent])

  useEffect(() => {
    scrollRef.current?.scrollTo({ top: 0 })
  }, [selectedId, mode])

  const handleClose = () => {
    setRightOpen(false)
    closeMobilePanels()
  }

  return (
    <aside
      className={`sidebar sidebar--right ${rightOpen ? 'sidebar--desktop-open' : ''} ${mobileRight ? 'sidebar--open' : ''}`}
      aria-label="Panneau d'informations et de configuration"
    >
      <div className="panel-heading">
        <div>
          <span className="panel-kicker">{heading.kicker}</span>
          <h2>{heading.title}</h2>
        </div>
        <div className="panel-heading-actions">
          <button
            type="button"
            className="panel-close"
            onClick={handleClose}
            aria-label="Fermer le panneau"
          >
            <X size={17} />
          </button>
        </div>
      </div>

      <div className="panel-scroll" ref={scrollRef}>
        {selectedComponent ? (
          <ComponentDetails component={selectedComponent} />
        ) : mode === 'config' ? (
          <ConfigContent />
        ) : mode === 'exploded' ? (
          <ExplodedContent />
        ) : mode === 'disassembly' ? (
          <DisassemblyPanel />
        ) : mode === 'systems' ? (
          <LayersPanel />
        ) : mode === 'education' ? (
          <EducationPanel />
        ) : mode === 'maintenance' ? (
          <MaintenancePanel />
        ) : mode === 'drawing' ? (
          <Drawing2DPanel />
        ) : mode === 'upload' ? (
          <UploadPanel />
        ) : mode === 'explore' ? (
          <ExploreContent />
        ) : (
          <OverviewContent />
        )}
      </div>

      <div className="panel-statusbar">
        <span className="status-dot" />
        <span>WebGL temps réel</span>
        <span className="statusbar-spacer" />
        <span>{formatNumber(COMPONENTS.length)} fiches</span>
      </div>
    </aside>
  )
}