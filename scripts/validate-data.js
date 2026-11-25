import fs from 'node:fs'
import path from 'node:path'

const root = path.resolve(process.cwd(), 'src/data')
function readJson(rel) { return JSON.parse(fs.readFileSync(path.join(root, rel), 'utf-8')) }

const parts = readJson('parts.json').parts
const systems = readJson('systems.json').systems
const systemIds = new Set(systems.map((s) => s.id))

let errors = 0
for (const p of parts) {
  if (!p.id) { console.error('part missing id'); errors++ }
  if (!p.system || !systemIds.has(p.system)) { console.error(`part ${p.id}: invalid system ${p.system}`); errors++ }
  if (!p.layerType) { console.error(`part ${p.id}: missing layerType`); errors++ }
  if (!p.meshNode) { console.error(`part ${p.id}: missing meshNode`); errors++ }
  if (!p.info || !p.info.role) { console.error(`part ${p.id}: missing info.role`); errors++ }
  if (!p.parent && p.requires_removed?.length) {}
  if (p.parent && !parts.find((x) => x.id === p.parent)) { console.error(`part ${p.id}: unknown parent ${p.parent}`); errors++ }
}
console.log(`Validated ${parts.length} parts, ${systems.length} systems. Errors: ${errors}`)
process.exit(errors > 0 ? 1 : 0)
