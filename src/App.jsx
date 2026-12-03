import { useEffect } from 'react'
import { TopBar } from './components/layout/TopBar'
import { LeftExplorer } from './components/layout/LeftExplorer'
import { RightPanel } from './components/layout/RightPanel'
import { BottomBar } from './components/layout/BottomBar'
import { StageHud } from './components/layout/StageHud'
import { LoadingOverlay } from './components/layout/LoadingOverlay'
import { Viewer } from './components/viewer/Viewer'
import { FactoryViewer } from './components/viewer/FactoryViewer'
import { GeneratedViewer } from './components/viewer/GeneratedViewer'
import { useAppStore } from './store/useAppStore'
import { modeController } from './core/ModeController'
import { eventBus } from './core/EventBus'

export default function App() {
  const mobileLeft = useAppStore((state) => state.mobileLeft)
  const mobileRight = useAppStore((state) => state.mobileRight)
  const closeMobilePanels = useAppStore((state) => state.closeMobilePanels)
  const openMobileLeft = useAppStore((state) => state.openMobileLeft)
  const mode = useAppStore((state) => state.mode)

  useEffect(() => {
    const onKeyDown = (event) => {
      const target = event.target
      const isTyping =
        target instanceof HTMLElement &&
        (target.tagName === 'INPUT' ||
          target.tagName === 'TEXTAREA' ||
          target.tagName === 'SELECT' ||
          target.isContentEditable)

      if (event.key === 'Escape') {
        const state = useAppStore.getState()
        // A single Escape should dismiss the sheet and its selection together.
        // selectComponent marks the right sheet open even on desktop, so
        // checking panels first used to swallow the first keypress.
        if (state.mobileLeft || state.mobileRight) {
          state.closeMobilePanels()
        }
        if (state.selectedId) {
          state.clearSelection()
        }
        return
      }

      if (event.key === '/' && !isTyping) {
        event.preventDefault()
        if (window.matchMedia('(max-width: 1290px)').matches) {
          openMobileLeft()
        } else {
          useAppStore.getState().setLeftOpen(true)
        }
        window.setTimeout(() => {
          document.querySelector('[data-explorer-search]')?.focus()
        }, 160)
      }
    }

    window.addEventListener('keydown', onKeyDown)
    return () => window.removeEventListener('keydown', onKeyDown)
  }, [openMobileLeft])

  // Mode controller: register lightweight handlers once
  useEffect(() => {
    const handlers = {
      explore: {
        enter: (ctx) => { useAppStore.getState().setExplosion?.(0) },
        exit: () => {},
      },
      layers: {
        enter: () => { useAppStore.getState() },
        exit: () => {},
      },
    }
    for (const [m, h] of Object.entries(handlers)) modeController.register(m, h)
    return () => { for (const m of Object.keys(handlers)) modeController.unregister(m) }
  }, [])

  // React to mode changes
  useEffect(() => {
    const ctx = { registry: useAppStore.getState().modelRegistry }
    modeController.switchTo(mode, ctx)
  }, [mode])

  return (
    <div className="app-shell">
      <a className="skip-link" href="#stage">
        Aller à la scène 3D
      </a>
      <TopBar />
      <main className="workspace">
        <LeftExplorer />
        <section className="stage-shell" id="stage" aria-label="Scène 3D interactive">
          <div className="stage-viewport">
            {mode === 'upload' ? (
              <GeneratedViewer />
            ) : mode === 'factory' ? (
              <FactoryViewer />
            ) : (
              <Viewer />
            )}
            {mode !== 'factory' && mode !== 'upload' ? <StageHud /> : null}
          </div>
          {mode !== 'factory' && mode !== 'upload' ? <BottomBar /> : null}
        </section>
        <RightPanel />
        <div
          className={`panel-scrim ${mobileLeft || mobileRight ? 'is-visible' : ''}`}
          onClick={closeMobilePanels}
          aria-hidden="true"
        />
      </main>
      <LoadingOverlay />
    </div>
  )
}
