import { useCallback, useEffect, useState } from 'react'
import { Canvas, useThree } from '@react-three/fiber'
import { OrbitControls } from '@react-three/drei'
import * as THREE from 'three'
import { ErrorBoundary } from '../common/ErrorBoundary'
import { useAppStore } from '../../store/useAppStore'
import {
  buildGeneratedScene,
  disposeGeneratedScene,
  findGeneratedPartId,
  getGeneratedSceneStats,
  setExplosionAmount,
  setGeneratedHighlight,
  setGeneratedVisibility,
} from '../../utils/generatedScene'

function GeneratedScene({ recipe, explosionTarget, selectedId, hoveredId, isolationId, onStats }) {
  const [sceneData, setSceneData] = useState(null)
  const camera = useThree((state) => state.camera)
  const controls = useThree((state) => state.controls)

  const setHovered = useAppStore((state) => state.setHovered)
  const selectComponent = useAppStore((state) => state.selectComponent)

  useEffect(() => {
    if (!recipe) {
      setSceneData(null)
      return undefined
    }

    const data = buildGeneratedScene(recipe)
    setSceneData(data)
    onStats(getGeneratedSceneStats(data.root))

    return () => {
      disposeGeneratedScene(data)
      setSceneData(null)
    }
  }, [recipe, onStats])

  useEffect(() => {
    if (sceneData) setExplosionAmount(sceneData, explosionTarget)
  }, [sceneData, explosionTarget])

  useEffect(() => {
    if (!sceneData) return
    setGeneratedVisibility(sceneData, isolationId)
    setGeneratedHighlight(sceneData, { selectedId, hoveredId })
  }, [sceneData, isolationId, selectedId, hoveredId])

  useEffect(() => {
    if (!sceneData || !camera) return
    const box = new THREE.Box3().setFromObject(sceneData.root)
    if (box.isEmpty()) return

    const sphere = box.getBoundingSphere(new THREE.Sphere())
    const radius = Math.max(sphere.radius, 0.3)
    const fov = THREE.MathUtils.degToRad(camera.isPerspectiveCamera ? camera.fov : 40)
    const distance = THREE.MathUtils.clamp((radius / Math.tan(fov / 2)) * 1.65, 2.2, 16)
    const direction = new THREE.Vector3(1, 0.55, 1).normalize()

    camera.position.copy(sphere.center).addScaledVector(direction, distance)
    camera.near = Math.max(distance / 100, 0.01)
    // Keep the far plane beyond OrbitControls.maxDistance so the model is
    // never clipped when the user zooms all the way out.
    camera.far = Math.max(distance * 10, 64)
    camera.updateProjectionMatrix()
    camera.lookAt(sphere.center)

    if (controls) {
      controls.target.copy(sphere.center)
      controls.update()
    }
  }, [sceneData, camera, controls])

  const handlePointerOver = (event) => {
    event.stopPropagation()
    const id = findGeneratedPartId(event.object)
    if (id) setHovered(id)
  }

  const handlePointerOut = () => setHovered(null)

  const handleClick = (event) => {
    if (event.delta > 6) return
    event.stopPropagation()
    const id = findGeneratedPartId(event.object)
    if (id) selectComponent(id)
  }

  if (!sceneData) return null

  return (
    <primitive
      object={sceneData.root}
      onPointerOver={handlePointerOver}
      onPointerOut={handlePointerOut}
      onClick={handleClick}
    />
  )
}

export function GeneratedViewer() {
  const uploadRecipe = useAppStore((state) => state.uploadRecipe)
  const generatedStats = useAppStore((state) => state.generatedStats)
  const explosionTarget = useAppStore((state) => state.explosionTarget)
  const selectedId = useAppStore((state) => state.selectedId)
  const hoveredId = useAppStore((state) => state.hoveredId)
  const isolationId = useAppStore((state) => state.isolationId)
  const setGeneratedStats = useAppStore((state) => state.setGeneratedStats)
  const clearSelection = useAppStore((state) => state.clearSelection)
  const setAssetError = useAppStore((state) => state.setAssetError)

  const handleStats = useCallback(
    (stats) => setGeneratedStats(stats),
    [setGeneratedStats],
  )

  const handleError = useCallback(
    (error) => {
      console.error('[AUTO3D] Generated scene failed.', error)
      setAssetError({
        title: 'Scène générée indisponible',
        message: "La reconstruction paramétrique n'a pas pu être affichée.",
      })
    },
    [setAssetError],
  )

  const handlePointerMissed = useCallback(() => {
    const state = useAppStore.getState()
    if (state.selectedId) state.clearSelection()
  }, [])

  return (
    <div className="viewer generated-viewer" data-has-recipe={uploadRecipe ? 'true' : 'false'}>
      <div className="viewer-noise" aria-hidden="true" />
      <ErrorBoundary
        onError={handleError}
        fallback={
          <div className="viewer-error-fallback">
            <span className="eyebrow">Scène générée interrompue</span>
            <p>La reconstruction ne peut pas être affichée.</p>
          </div>
        }
      >
        <Canvas
          shadows={false}
          dpr={[1, 1.75]}
          camera={{ position: [3, 2, 4], fov: 36, near: 0.1, far: 120 }}
          gl={{ alpha: true, antialias: true, powerPreference: 'high-performance' }}
          onCreated={({ gl, scene }) => {
            gl.toneMapping = THREE.ACESFilmicToneMapping
            gl.toneMappingExposure = 1
            gl.outputColorSpace = THREE.SRGBColorSpace
            scene.background = null
            gl.domElement.style.cursor = 'grab'
          }}
          onPointerMissed={handlePointerMissed}
        >
          <ambientLight intensity={0.95} />
          <hemisphereLight args={['#ffffff', '#9aa0a8', 0.65]} />
          <directionalLight position={[4, 6, 4]} intensity={1.4} />
          <directionalLight position={[-4, 3, -2]} intensity={0.5} color="#d8e5ff" />
          <GeneratedScene
            recipe={uploadRecipe}
            explosionTarget={explosionTarget}
            selectedId={selectedId}
            hoveredId={hoveredId}
            isolationId={isolationId}
            onStats={handleStats}
          />
          <gridHelper args={[8, 32, '#cbc8c1', '#e2dfd8']} />
          <OrbitControls makeDefault enableDamping enablePan={false} minDistance={1.5} maxDistance={24} />
        </Canvas>
      </ErrorBoundary>

      {!uploadRecipe ? (
        <div className="generated-empty" aria-hidden="true">
          <span className="generated-empty-mark">AI</span>
          <strong>Uploadez une image pour commencer</strong>
          <span>La scène paramétrique apparaîtra ici.</span>
        </div>
      ) : (
        <div className="generated-caption">
          <span className="stage-overline stage-overline-compact">
            <span className="stage-rule" aria-hidden="true" />
            Reconstruction Gemini
          </span>
          <strong>{uploadRecipe.objectLabel}</strong>
          <span>
            {generatedStats?.parts ?? uploadRecipe.parts.length} composants ·{' '}
            {generatedStats?.meshes ?? 0} maillages · {generatedStats?.triangles ?? 0} triangles
          </span>
        </div>
      )}
    </div>
  )
}
