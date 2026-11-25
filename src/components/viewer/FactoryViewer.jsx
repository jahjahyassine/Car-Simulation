import { Canvas } from '@react-three/fiber'
import { OrbitControls, Environment } from '@react-three/drei'
import * as THREE from 'three'
import { inline4Engine } from '../../modules/factory/PartFactory'

export function FactoryViewer() {
  const engine = inline4Engine()
  return (
    <div className="viewer" style={{ background: '#0b0d12' }}>
      <Canvas camera={{ position: [1.2, 0.8, 1.2], fov: 40 }} gl={{ antialias: true }}>
        <ambientLight intensity={0.6} />
        <directionalLight position={[3, 4, 2]} intensity={1.2} />
        <primitive object={engine} scale={2} />
        <OrbitControls enableDamping />
        <gridHelper args={[4, 40, '#333', '#222']} />
      </Canvas>
    </div>
  )
}
