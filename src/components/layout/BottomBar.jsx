import { useEffect, useRef, useState } from 'react'
import {
  Armchair,
  ArrowDown,
  ArrowLeft,
  ArrowRight,
  ArrowUp,
  Box,
  Camera,
  ChevronUp,
  DoorOpen,
  Eye,
  Gauge,
  Layers,
  Orbit,
  Pause,
  Play,
  Road,
  RotateCcw,
  SquareDot,
} from 'lucide-react'
import { CAMERA_PRESETS } from '../../data/config'
import { useAppStore } from '../../store/useAppStore'

const CAMERA_ICONS = {
  front: ArrowUp,
  rear: ArrowDown,
  left: ArrowLeft,
  right: ArrowRight,
  top: SquareDot,
  threeQuarter: Box,
  interior: Armchair,
}

const SPEEDS = [0.5, 1, 2]

export function BottomBar() {
  const cameraPreset = useAppStore((state) => state.camera.preset)
  const requestCamera = useAppStore((state) => state.requestCamera)
  const autoRotate = useAppStore((state) => state.autoRotate)
  const toggleAutoRotate = useAppStore((state) => state.toggleAutoRotate)

  const explosionTarget = useAppStore((state) => state.explosionTarget)
  const setExplosion = useAppStore((state) => state.setExplosion)

  const wheelSpin = useAppStore((state) => state.wheelSpin)
  const toggleWheelSpin = useAppStore((state) => state.toggleWheelSpin)
  const driving = useAppStore((state) => state.driving)
  const toggleDriving = useAppStore((state) => state.toggleDriving)
  const wheelSpeed = useAppStore((state) => state.wheelSpeed)
  const setWheelSpeed = useAppStore((state) => state.setWheelSpeed)
  const doorsOpen = useAppStore((state) => state.doorsOpen)
  const toggleDoors = useAppStore((state) => state.toggleDoors)
  const transparency = useAppStore((state) => state.transparency)
  const toggleTransparency = useAppStore((state) => state.toggleTransparency)

  const [motionOpen, setMotionOpen] = useState(false)
  const motionRef = useRef(null)
  const motionActive = wheelSpin || driving || doorsOpen || wheelSpeed !== 1
  const explosionPercent = Math.round(explosionTarget * 100)

  useEffect(() => {
    if (!motionOpen) return undefined
    const onPointerDown = (event) => {
      if (!motionRef.current?.contains(event.target)) setMotionOpen(false)
    }
    const onKeyDown = (event) => {
      if (event.key === 'Escape') setMotionOpen(false)
    }
    document.addEventListener('pointerdown', onPointerDown)
    document.addEventListener('keydown', onKeyDown)
    return () => {
      document.removeEventListener('pointerdown', onPointerDown)
      document.removeEventListener('keydown', onKeyDown)
    }
  }, [motionOpen])

  return (
    <div className="stage-dock" role="toolbar" aria-label="Contrôles de la scène 3D">
      <div className="dock-group dock-camera-group">
        <span className="dock-label">
          <Camera size={14} aria-hidden="true" />
          Caméra
        </span>
        <div className="dock-camera-buttons" role="group" aria-label="Points de vue caméra">
          {CAMERA_PRESETS.map((preset) => {
            const Icon = CAMERA_ICONS[preset.id] ?? Box
            return (
              <button
                key={preset.id}
                type="button"
                className={`dock-camera-button ${cameraPreset === preset.id ? 'dock-camera-button--active' : ''}`}
                onClick={() => requestCamera(preset.id)}
                title={preset.title}
                aria-label={preset.title}
                aria-pressed={cameraPreset === preset.id}
              >
                <Icon size={15} strokeWidth={1.8} />
              </button>
            )
          })}
        </div>
      </div>

      <span className="dock-divider" aria-hidden="true" />

      <div className="dock-utility-group">
        <button
          type="button"
          className={`dock-action ${autoRotate ? 'dock-action--active' : ''}`}
          onClick={toggleAutoRotate}
          title="Rotation automatique"
          aria-label="Activer ou désactiver la rotation automatique"
          aria-pressed={autoRotate}
        >
          <Orbit size={15} />
          <span>Auto</span>
        </button>
        <button
          type="button"
          className="dock-action dock-action--icon"
          onClick={() => requestCamera('threeQuarter')}
          title="Recentrer la caméra"
          aria-label="Recentrer la caméra"
        >
          <RotateCcw size={15} />
        </button>
        <button
          type="button"
          className={`dock-action ${transparency ? 'dock-action--active' : ''}`}
          onClick={toggleTransparency}
          title="Rendre la carrosserie translucide"
          aria-label="Activer ou désactiver la transparence"
          aria-pressed={transparency}
        >
          <Eye size={15} />
          <span>Transparence</span>
        </button>

        <div className={`dock-animation ${motionOpen ? 'is-open' : ''}`} ref={motionRef}>
          <button
            type="button"
            className={`dock-action ${motionActive ? 'dock-action--active' : ''}`}
            onClick={() => setMotionOpen((open) => !open)}
            aria-haspopup="dialog"
            aria-expanded={motionOpen}
            title="Commandes d'animation"
          >
            <Gauge size={15} />
            <span>Animations</span>
            <ChevronUp size={13} className="dock-chevron" aria-hidden="true" />
            {motionActive ? <span className="dock-live-dot" aria-hidden="true" /> : null}
          </button>

          {motionOpen ? (
            <div className="motion-popover" role="dialog" aria-label="Animations du véhicule">
              <div className="motion-popover__head">
                <span>Mouvement</span>
                <small>Roues, route et ouvrants</small>
              </div>
              <div className="motion-popover__actions">
                <button
                  type="button"
                  className={`motion-toggle ${wheelSpin ? 'motion-toggle--active' : ''}`}
                  onClick={toggleWheelSpin}
                  aria-pressed={wheelSpin}
                >
                  {wheelSpin ? <Pause size={15} /> : <Play size={15} />}
                  Rotation des roues
                </button>
                <button
                  type="button"
                  className={`motion-toggle ${driving ? 'motion-toggle--active' : ''}`}
                  onClick={toggleDriving}
                  aria-pressed={driving}
                >
                  <Road size={15} />
                  Simulation de roulage
                </button>
                <button
                  type="button"
                  className={`motion-toggle ${doorsOpen ? 'motion-toggle--active' : ''}`}
                  onClick={toggleDoors}
                  aria-pressed={doorsOpen}
                >
                  <DoorOpen size={15} />
                  Ouvrir les portières
                </button>
              </div>
              <div className="motion-speed">
                <span>Vitesse</span>
                <div role="group" aria-label="Vitesse des animations">
                  {SPEEDS.map((speed) => (
                    <button
                      key={speed}
                      type="button"
                      className={wheelSpeed === speed ? 'is-active' : ''}
                      onClick={() => setWheelSpeed(speed)}
                      aria-pressed={wheelSpeed === speed}
                      aria-label={`Vitesse ${String(speed).replace('.', ',')} fois`}
                    >
                      {String(speed).replace('.', ',')}×
                    </button>
                  ))}
                </div>
              </div>
            </div>
          ) : null}
        </div>
      </div>

      <span className="dock-divider" aria-hidden="true" />

      <div className="dock-group dock-explode-group">
        <span className="dock-label">
          <Layers size={14} aria-hidden="true" />
          Éclaté
        </span>
        <input
          type="range"
          className="dock-slider"
          min="0"
          max="100"
          step="1"
          value={explosionPercent}
          onChange={(event) => setExplosion(Number(event.target.value) / 100)}
          aria-label="Niveau d'éclatement de la vue"
          style={{ '--range-progress': `${explosionPercent}%` }}
        />
        <span className="dock-value" aria-hidden="true">
          {explosionPercent}
          <small>%</small>
        </span>
        <button
          type="button"
          className="dock-reset"
          onClick={() => setExplosion(0)}
          title="Revenir à la vue assemblée"
          aria-label="Revenir à la vue assemblée"
          disabled={explosionPercent === 0}
        >
          <RotateCcw size={13} />
        </button>
      </div>
    </div>
  )
}