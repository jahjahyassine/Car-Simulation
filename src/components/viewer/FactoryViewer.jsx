import { Canvas } from '@react-three/fiber'
import { OrbitControls, Environment } from '@react-three/drei'
import * as THREE from 'three'
import { inline4Engine } from '../../modules/factory/PartFactory'

export function FactoryViewer() {
  const engine = inline4Engine()
  return (
    <div className="viewer factory-viewer">
      <Canvas camera={{ position: [1.2, 0.8, 1.2], fov: 40 }} gl={{ antialias: true }}>
        <ambientLight intensity={0.85} />
        <directionalLight position={[3, 4, 2]} intensity={1.35} />
        <primitive object={engine} scale={2} />
        <OrbitControls enableDamping enablePan={false} />
        <gridHelper args={[4, 40, '#cbc8c1', '#e2dfd8']} />
      </Canvas>
      <div className="factory-caption">
        <span className="stage-overline stage-overline-compact">
          <span className="stage-rule" aria-hidden="true" />
          Atelier procédural
        </span>
        <strong>Quatre cylindres en ligne</strong>
        <span>Géométrie générée · aucune donnée Porsche</span>
      </div>
    </div>
  )
}
