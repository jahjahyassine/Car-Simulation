import { Canvas } from '@react-three/fiber'
import { OrbitControls, Environment } from '@react-three/drei'
import * as THREE from 'three'
import { useEffect, useMemo } from 'react'
import { PARTS } from '../modules/assembly'
import { useAppStore } from '../store/useAppStore'

export function PartLab({ partId }) {
  const registry = useAppStore((s) => s.modelRegistry)
  const part = PARTS.find((p) => p.id === partId)

  const meshes = useMemo(() => {
    if (!registry || !part) return []
    const node = registry.scene.getObjectByName(part.meshNode)
    if (!node) return []
    const out = []
    node.traverse((o) => { if (o.isMesh) out.push(o) })
    return out
  }, [registry, part])

  // Clone geometry into a group with a pedagogical material
  const group = useMemo(() => {
    const g = new THREE.Group()
    for (const m of meshes) {
      const clone = new THREE.Mesh(m.geometry.clone(), new THREE.MeshStandardMaterial({
        color: 0x4a90d9, metalness: 0.4, roughness: 0.4,
      }))
      clone.position.copy(m.position)
      clone.rotation.copy(m.rotation)
      clone.scale.copy(m.scale)
      // bake world transform approximately by traversing parent? Use mesh.matrixWorld relative to node
      g.add(clone)
    }
    // center
    const box = new THREE.Box3().setFromObject(g)
    const c = box.getCenter(new THREE.Vector3())
    g.position.sub(c)
    return g
  }, [meshes])

  if (!part) return <p className="subtle-note">Pièce introuvable.</p>
  if (meshes.length === 0) return <p className="subtle-note">Géométrie non disponible.</p>

  return (
    <div className="part-lab" style={{ height: 260, borderRadius: 10, overflow: 'hidden' }}>
      <Canvas camera={{ position: [2, 1.5, 2], fov: 40 }}>
        <ambientLight intensity={0.85} />
        <directionalLight position={[3, 4, 2]} intensity={1.2} />
        <primitive object={group} />
        <OrbitControls enableDamping autoRotate autoRotateSpeed={0.8} enablePan={false} />
        <gridHelper args={[4, 20, '#d3d0c8', '#e6e3dc']} />
      </Canvas>
    </div>
  )
}
