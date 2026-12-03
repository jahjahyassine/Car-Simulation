import { useEffect, useRef, useState } from 'react'
import {
  ChevronDown,
  Maximize2,
  Menu,
  Minimize2,
  PanelLeft,
  PanelRight,
  RotateCcw,
  Wrench,
  X,
} from 'lucide-react'
import { APP_MODES, PRIMARY_MODES, TOOL_MODES } from '../../data/config'
import { useAppStore } from '../../store/useAppStore'

function BrandMark() {
  return (
    <span className="brand-mark" aria-hidden="true">
      <span />
      <span />
      <span />
    </span>
  )
}

const NARROW_QUERY = '(max-width: 1290px)'
const PANEL_MODES = new Set([
  'config',
  'education',
  'exploded',
  'disassembly',
  'systems',
  'maintenance',
  'drawing',
  'upload',
])

export function TopBar() {
  const mode = useAppStore((state) => state.mode)
  const setMode = useAppStore((state) => state.setMode)
  const resetAll = useAppStore((state) => state.resetAll)
  const leftOpen = useAppStore((state) => state.leftOpen)
  const rightOpen = useAppStore((state) => state.rightOpen)
  const toggleLeft = useAppStore((state) => state.toggleLeft)
  const toggleRight = useAppStore((state) => state.toggleRight)
  const openMobileLeft = useAppStore((state) => state.openMobileLeft)
  const openMobileRight = useAppStore((state) => state.openMobileRight)
  const closeMobilePanels = useAppStore((state) => state.closeMobilePanels)

  const [fullscreen, setFullscreen] = useState(false)
  const [toolsOpen, setToolsOpen] = useState(false)
  const [mobileMenuOpen, setMobileMenuOpen] = useState(false)
  const toolsRef = useRef(null)

  useEffect(() => {
    const syncFullscreen = () => setFullscreen(Boolean(document.fullscreenElement))
    document.addEventListener('fullscreenchange', syncFullscreen)
    return () => document.removeEventListener('fullscreenchange', syncFullscreen)
  }, [])

  useEffect(() => {
    if (!toolsOpen) return undefined
    const onPointerDown = (event) => {
      if (!toolsRef.current?.contains(event.target)) setToolsOpen(false)
    }
    const onKeyDown = (event) => {
      if (event.key === 'Escape') setToolsOpen(false)
    }
    document.addEventListener('pointerdown', onPointerDown)
    document.addEventListener('keydown', onKeyDown)
    return () => {
      document.removeEventListener('pointerdown', onPointerDown)
      document.removeEventListener('keydown', onKeyDown)
    }
  }, [toolsOpen])

  useEffect(() => {
    if (!mobileMenuOpen) return undefined
    const onKeyDown = (event) => {
      if (event.key === 'Escape') setMobileMenuOpen(false)
    }
    document.addEventListener('keydown', onKeyDown)
    return () => document.removeEventListener('keydown', onKeyDown)
  }, [mobileMenuOpen])

  const toggleFullscreen = async () => {
    try {
      if (document.fullscreenElement) await document.exitFullscreen()
      else await document.documentElement.requestFullscreen()
    } catch {
      /* Fullscreen can be blocked by the browser; the scene remains usable. */
    }
  }

  const isNarrow = () => window.matchMedia(NARROW_QUERY).matches

  const handleLeftPanel = () => {
    if (isNarrow()) openMobileLeft()
    else toggleLeft()
  }

  const handleRightPanel = () => {
    if (isNarrow()) openMobileRight()
    else toggleRight()
  }

  const handleMode = (nextMode) => {
    setMode(nextMode)
    setToolsOpen(false)
    setMobileMenuOpen(false)

    if (!isNarrow()) {
      // Re-selecting a section reveals its panel, even if it was closed.
      if (nextMode === 'explore') useAppStore.getState().setLeftOpen(true)
      else if (PANEL_MODES.has(nextMode)) useAppStore.getState().setRightOpen(true)
      return
    }
    closeMobilePanels()
    if (nextMode === 'explore') {
      window.setTimeout(() => openMobileLeft(), 60)
    } else if (PANEL_MODES.has(nextMode)) {
      window.setTimeout(() => openMobileRight(), 60)
    }
  }

  const handleReset = () => {
    resetAll()
    setToolsOpen(false)
    setMobileMenuOpen(false)
    closeMobilePanels()
  }

  const toolsActive = TOOL_MODES.some((item) => item.id === mode)

  return (
    <header className="topbar">
      <div className="topbar__brand">
        <button
          type="button"
          className="brand-button"
          onClick={() => handleMode('overview')}
          aria-label="AUTO3D — revenir à la vue d'ensemble"
        >
          <BrandMark />
          <span className="brand-copy">
            <span className="brand-name">AUTO3D</span>
            <span className="brand-sub">Visualiseur automobile</span>
          </span>
        </button>
        <span className="brand-divider" aria-hidden="true" />
        <span className="brand-model">
          <span className="brand-model-make">Porsche</span>
          <span className="brand-model-name">992 GT3 R</span>
        </span>
      </div>

      <nav className="primary-nav" aria-label="Navigation principale">
        {PRIMARY_MODES.map((item) => (
          <button
            key={item.id}
            type="button"
            className={`nav-link ${mode === item.id ? 'nav-link--active' : ''}`}
            onClick={() => handleMode(item.id)}
            aria-current={mode === item.id ? 'page' : undefined}
          >
            {item.label}
          </button>
        ))}

        <div className={`tools-nav ${toolsOpen ? 'tools-nav--open' : ''}`} ref={toolsRef}>
          <button
            type="button"
            className={`nav-link tools-trigger ${toolsActive ? 'tools-trigger--active' : ''}`}
            onClick={() => setToolsOpen((open) => !open)}
            aria-haspopup="menu"
            aria-expanded={toolsOpen}
          >
            <Wrench size={14} aria-hidden="true" />
            Outils
            <ChevronDown size={13} className="tools-chevron" aria-hidden="true" />
          </button>

          {toolsOpen ? (
            <div className="tools-menu" role="menu" aria-label="Outils d'ingénierie">
              <span className="tools-menu__kicker">Analyse & ingénierie</span>
              {TOOL_MODES.map((item) => (
                <button
                  key={item.id}
                  type="button"
                  role="menuitem"
                  className={`tools-item ${mode === item.id ? 'tools-item--active' : ''}`}
                  onClick={() => handleMode(item.id)}
                >
                  <span className="tools-index">{item.index}</span>
                  <span className="tools-item__copy">
                    <strong>{item.label}</strong>
                    <small>{item.description}</small>
                  </span>
                </button>
              ))}
            </div>
          ) : null}
        </div>
      </nav>

      <div className="topbar__actions">
        <button
          type="button"
          className={`panel-toggle ${leftOpen ? 'panel-toggle--active' : ''}`}
          onClick={handleLeftPanel}
          aria-label="Afficher les composants"
          aria-pressed={leftOpen}
        >
          <PanelLeft size={16} aria-hidden="true" />
          <span>Composants</span>
        </button>
        <button
          type="button"
          className={`panel-toggle ${rightOpen ? 'panel-toggle--active' : ''}`}
          onClick={handleRightPanel}
          aria-label="Afficher le panneau de détails"
          aria-pressed={rightOpen}
        >
          <PanelRight size={16} aria-hidden="true" />
          <span>Détails</span>
        </button>

        <span className="topbar__divider" aria-hidden="true" />

        <button
          type="button"
          className="topbar__quiet-action"
          onClick={handleReset}
          aria-label="Réinitialiser toute la scène"
          title="Réinitialiser toute la scène"
        >
          <RotateCcw size={16} aria-hidden="true" />
          <span>Réinitialiser</span>
        </button>
        <button
          type="button"
          className="topbar__icon-action"
          onClick={toggleFullscreen}
          aria-label={fullscreen ? 'Quitter le plein écran' : 'Passer en plein écran'}
          title={fullscreen ? 'Quitter le plein écran' : 'Passer en plein écran'}
        >
          {fullscreen ? <Minimize2 size={16} /> : <Maximize2 size={16} />}
        </button>

        <button
          type="button"
          className={`topbar__icon-action nav-toggle ${mobileMenuOpen ? 'is-active' : ''}`}
          onClick={() => setMobileMenuOpen((open) => !open)}
          aria-label={mobileMenuOpen ? 'Fermer le menu' : 'Ouvrir le menu'}
          aria-expanded={mobileMenuOpen}
        >
          {mobileMenuOpen ? <X size={19} /> : <Menu size={19} />}
        </button>
      </div>

      {mobileMenuOpen ? (
        <>
          <button
            type="button"
            className="nav-backdrop"
            onClick={() => setMobileMenuOpen(false)}
            aria-label="Fermer le menu"
          />
          <div className="mobile-nav" aria-label="Menu mobile">
            <div className="mobile-nav__section">
              <span className="mobile-nav__kicker">Découvrir</span>
              {PRIMARY_MODES.map((item) => (
                <button
                  key={item.id}
                  type="button"
                  className={`mobile-nav__link ${mode === item.id ? 'mobile-nav__link--active' : ''}`}
                  onClick={() => handleMode(item.id)}
                >
                  <span className="mobile-nav__index">{item.index}</span>
                  <span>
                    <strong>{item.label}</strong>
                    <small>{item.description}</small>
                  </span>
                </button>
              ))}
            </div>
            <div className="mobile-nav__section">
              <span className="mobile-nav__kicker">Outils d'ingénierie</span>
              {TOOL_MODES.map((item) => (
                <button
                  key={item.id}
                  type="button"
                  className={`mobile-nav__link ${mode === item.id ? 'mobile-nav__link--active' : ''}`}
                  onClick={() => handleMode(item.id)}
                >
                  <span className="mobile-nav__index">{item.index}</span>
                  <span>
                    <strong>{item.label}</strong>
                    <small>{item.description}</small>
                  </span>
                </button>
              ))}
            </div>
            <div className="mobile-nav__footer">
              <button type="button" className="btn btn--secondary btn--full" onClick={handleReset}>
                <RotateCcw size={15} /> Réinitialiser la scène
              </button>
              <span>{APP_MODES.length} espaces · modèle local</span>
            </div>
          </div>
        </>
      ) : null}
    </header>
  )
}