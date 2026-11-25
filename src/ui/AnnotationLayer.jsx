import { useEffect, useState } from 'react'
import { Html } from '@react-three/drei'
import * as THREE from 'three'
import annotationsData from '../data/annotations.json'
import { PARTS } from '../modules/assembly'
import { useAssemblyStore } from '../state/useAssemblyStore'
import { useAppStore } from '../store/useAppStore'

const ANNOTATIONS = annotationsData.annotations

function partById(id) {
  return PARTS.find((p) => p.id === id)
}

export function AnnotationLayer() {
  const registry = useAppStore((s) => s.modelRegistry)
  const showAnnotations = useAssemblyStore((s) => s.showAnnotations)
  const [positions, setPositions] = useState({})

  useEffect(() => {
    if (!registry) return
    const update = () => {
      const next = {}
      for (const ann of ANNOTATIONS) {
        const part = partById(ann.partId)
        if (!part) continue
        const node = registry.scene.getObjectByName(part.meshNode)
        if (!node) continue
        const world = new THREE.Vector3()
        node.getWorldPosition(world)
        if (ann.offset) world.add(new THREE.Vector3(...ann.offset))
        next[ann.id] = [world.x, world.y, world.z]
      }
      setPositions(next)
    }
    update()
    const interval = setInterval(update, 200)
    return () => clearInterval(interval)
  }, [registry])

  if (!showAnnotations) return null
  if (!registry) return null

  return (
    <>
      {ANNOTATIONS.map((ann) => {
        const pos = positions[ann.id]
        if (!pos) return null
        const part = partById(ann.partId)
        if (!part) return null
        return (
          <Html key={ann.id} position={pos} distanceFactor={8} zIndexRange={[100, 0]}>
            <div className="annotation-label">{ann.text}</div>
          </Html>
        )
      })}
    </>
  )
}
