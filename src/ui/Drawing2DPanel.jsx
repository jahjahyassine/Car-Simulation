import { useEffect, useState } from 'react'
import { Download, FileText } from 'lucide-react'
import { VIEWS, project, getPartMeshes, extractEdges, classifyEdge } from '../modules/drawing2d/projection'
import { PARTS } from '../modules/assembly'
import { useAppStore } from '../store/useAppStore'
import * as THREE from 'three'
import jsPDF from 'jspdf'

export function Drawing2DPanel() {
  const registry = useAppStore((s) => s.modelRegistry)
  const [partId, setPartId] = useState(PARTS[0]?.id ?? '')
  const [viewId, setViewId] = useState('front')
  const [svg, setSvg] = useState('')
  const [bounds, setBounds] = useState(null)

  const view = VIEWS.find((v) => v.id === viewId)

  const generate = () => {
    if (!registry) return
    const part = PARTS.find((p) => p.id === partId)
    if (!part) return
    const meshes = getPartMeshes(part, registry)
    if (meshes.length === 0) {
      setSvg('')
      return
    }
    const raycaster = new THREE.Raycaster()
    const allEdges = []
    for (const mesh of meshes) {
      const geom = mesh.geometry
      if (!geom) continue
      // clone geometry with world matrix baked? We'll transform vertices manually.
      const edges = extractEdges(geom)
      for (const [p1, p2] of edges) {
        const w1 = p1.clone().applyMatrix4(mesh.matrixWorld)
        const w2 = p2.clone().applyMatrix4(mesh.matrixWorld)
        // transform to part-local? project in world is fine for single part
        const cls = classifyEdge(mesh, p1, p2, view, raycaster)
        allEdges.push({ p1: w1, p2: w2, cls })
      }
    }

    // Project all to 2D
    const pts2d = allEdges.flatMap((e) => [project(e.p1, view), project(e.p2, view)])
    let minX = Infinity, minY = Infinity, maxX = -Infinity, maxY = -Infinity
    for (const [x, y] of pts2d) {
      minX = Math.min(minX, x); maxX = Math.max(maxX, x)
      minY = Math.min(minY, y); maxY = Math.max(maxY, y)
    }
    const pad = 2
    const w = (maxX - minX) || 1
    const h = (maxY - minY) || 1
    const scale = 80 / Math.max(w, h)
    const cx = (minX + maxX) / 2
    const cy = (minY + maxY) / 2

    const toSvg = (p) => {
      const [x, y] = project(p, view)
      const sx = (x - cx) * scale + 100
      const sy = -(y - cy) * scale + 100
      return [sx, sy]
    }

    let lines = ''
    for (const e of allEdges) {
      const [x1, y1] = toSvg(e.p1)
      const [x2, y2] = toSvg(e.p2)
      const dash = e.cls === 'hidden' ? 'stroke-dasharray="4 3"' : ''
      const color = e.cls === 'hidden' ? '#888' : '#111'
      lines += `<line x1="${x1.toFixed(2)}" y1="${y1.toFixed(2)}" x2="${x2.toFixed(2)}" y2="${y2.toFixed(2)}" stroke="${color}" stroke-width="0.6" ${dash} />\n`
    }

    // Bounding box dims
    const bw = w.toFixed(2), bh = h.toFixed(2)
    const svgStr = `<?xml version="1.0" encoding="UTF-8"?>
<svg xmlns="http://www.w3.org/2000/svg" width="200" height="200" viewBox="0 0 200 200">
  <rect x="5" y="5" width="190" height="190" fill="none" stroke="#333" stroke-width="0.5" />
  <g>${lines}</g>
  <text x="10" y="192" font-size="6" fill="#333">Échelle approx. · L=${bw} H=${bh}</text>
</svg>`
    setSvg(svgStr)
    setBounds({ w, h })
  }

  useEffect(() => {
    generate()
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [partId, viewId, registry])

  const exportSVG = () => {
    if (!svg) return
    const blob = new Blob([svg], { type: 'image/svg+xml' })
    const url = URL.createObjectURL(blob)
    const a = document.createElement('a')
    a.href = url
    a.download = `${partId}_${viewId}.svg`
    a.click()
    URL.revokeObjectURL(url)
  }

  const exportPDF = () => {
    if (!svg) return
    const img = new Image()
    const svgBlob = new Blob([svg], { type: 'image/svg+xml;charset=utf-8' })
    const url = URL.createObjectURL(svgBlob)
    img.onload = () => {
      const canvas = document.createElement('canvas')
      canvas.width = 400
      canvas.height = 400
      const ctx = canvas.getContext('2d')
      ctx.fillStyle = '#ffffff'
      ctx.fillRect(0, 0, canvas.width, canvas.height)
      ctx.drawImage(img, 0, 0, canvas.width, canvas.height)
      const dataUrl = canvas.toDataURL('image/png')
      const pdf = new jsPDF({ orientation: 'portrait', unit: 'mm', format: 'a4' })
      pdf.text(`Dessin 2D — ${partId} — ${view.label}`, 10, 10)
      pdf.addImage(dataUrl, 'PNG', 10, 20, 180, 180)
      pdf.save(`${partId}_${viewId}.pdf`)
      URL.revokeObjectURL(url)
    }
    img.src = url
  }

  return (
    <div className="disassembly-panel">
      <div className="panel-content">
        <span className="overline">Dessin 2D type CATIA</span>
        <h3>Vues orthographiques</h3>
        <p className="subtle-note">Arêtes visibles en trait plein, cachées en pointillés.</p>

        <section className="config-section">
          <SectionTitle>Pièce</SectionTitle>
          <select value={partId} onChange={(e) => setPartId(e.target.value)} className="disassembly-select">
            {PARTS.map((p) => <option key={p.id} value={p.id}>{p.name}</option>)}
          </select>
          <SectionTitle>Vue</SectionTitle>
          <select value={viewId} onChange={(e) => setViewId(e.target.value)} className="disassembly-select">
            {VIEWS.map((v) => <option key={v.id} value={v.id}>{v.label}</option>)}
          </select>
        </section>

        <div className="drawing-preview" dangerouslySetInnerHTML={{ __html: svg }} />

        <div className="disassembly-actions">
          <button type="button" className="primary-button compact-button" onClick={exportSVG}>
            <Download size={15} /> Export SVG
          </button>
          <button type="button" className="secondary-button compact-button" onClick={exportPDF}>
            <FileText size={15} /> Export PDF
          </button>
        </div>
        {bounds ? <p className="subtle-note">L={bounds.w.toFixed(2)} H={bounds.h.toFixed(2)} (unités scène)</p> : null}
      </div>
    </div>
  )
}

function SectionTitle({ children }) {
  return <h4 className="detail-section-title">{children}</h4>
}
