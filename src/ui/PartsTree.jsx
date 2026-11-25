import { useMemo, useState } from 'react'
import { ChevronDown, ChevronRight, Eye, EyeOff, Wrench } from 'lucide-react'
import { PARTS, SYSTEMS, systemById } from '../modules/assembly'
import { useAssemblyStore } from '../state/useAssemblyStore'

export function PartsTree() {
  const removed = useAssemblyStore((s) => s.removed)
  const hidden = useAssemblyStore((s) => s.hidden)
  const toggleHiddenStore = useAssemblyStore((s) => s.toggleHidden)
  const removedSet = useMemo(() => new Set(removed), [removed])
  const hiddenSet = useMemo(() => new Set(hidden), [hidden])
  const [openSystems, setOpenSystems] = useState(() =>
    Object.fromEntries(SYSTEMS.map((s) => [s.id, true])),
  )
  const [selectedPart, setSelectedPart] = useState(null)

  const toggleHidden = (id) => toggleHiddenStore(id)

  const grouped = useMemo(() => {
    const map = new Map()
    for (const system of SYSTEMS) map.set(system.id, [])
    for (const part of PARTS) {
      if (!map.has(part.system)) map.set(part.system, [])
      map.get(part.system).push(part)
    }
    return map
  }, [])

  const selected = selectedPart ? PARTS.find((p) => p.id === selectedPart) : null

  return (
    <div className="parts-tree">
      <div className="parts-tree-header">
        <span className="panel-kicker">Assemblage</span>
        <h3>Pièces ({PARTS.length})</h3>
      </div>

      <div className="parts-tree-scroll">
        {SYSTEMS.map((system) => {
          const parts = grouped.get(system.id) ?? []
          if (parts.length === 0) return null
          const isOpen = openSystems[system.id]
          return (
            <section key={system.id} className="parts-tree-system">
              <button
                type="button"
                className={`parts-tree-system-toggle ${isOpen ? 'is-open' : ''}`}
                onClick={() =>
                  setOpenSystems((prev) => ({ ...prev, [system.id]: !prev[system.id] }))
                }
                aria-expanded={isOpen}
              >
                <span
                  className="parts-tree-swatch"
                  style={{ backgroundColor: system.color, opacity: system.available ? 1 : 0.4 }}
                />
                <span>{system.name}</span>
                <span className="parts-tree-count">{parts.length}</span>
                {isOpen ? <ChevronDown size={13} /> : <ChevronRight size={13} />}
              </button>
              {isOpen ? (
                <ul className="parts-tree-list">
                  {parts.map((part) => {
                    const isRemoved = removedSet.has(part.id)
                    const isHidden = hiddenSet.has(part.id)
                    const isSelected = selectedPart === part.id
                    return (
                      <li
                        key={part.id}
                        className={[
                          'parts-tree-item',
                          isSelected ? 'is-selected' : '',
                          isRemoved ? 'is-removed' : '',
                          isHidden ? 'is-hidden' : '',
                        ]
                          .filter(Boolean)
                          .join(' ')}
                      >
                        <button
                          type="button"
                          className="parts-tree-name"
                          onClick={() => setSelectedPart(part.id)}
                          title={part.name}
                        >
                          {part.name}
                        </button>
                        <button
                          type="button"
                          className="parts-tree-visibility"
                          onClick={() => toggleHidden(part.id)}
                          aria-label={isHidden ? 'Afficher' : 'Masquer'}
                          title={isHidden ? 'Afficher dans la scène' : 'Masquer dans la scène'}
                        >
                          {isHidden ? <EyeOff size={13} /> : <Eye size={13} />}
                        </button>
                        {isRemoved ? (
                          <span className="parts-tree-removed" title="Démontée">
                            <Wrench size={12} />
                          </span>
                        ) : null}
                      </li>
                    )
                  })}
                </ul>
              ) : null}
            </section>
          )
        })}
      </div>

      {selected ? (
        <div className="parts-tree-detail">
          <strong>{selected.name}</strong>
          <p>{selected.info?.role}</p>
          <dl>
            <dt>Système</dt>
            <dd>{systemById(selected.system)?.name ?? selected.system}</dd>
            <dt>Outil</dt>
            <dd>{selected.tool}</dd>
            <dt>Dépendances</dt>
            <dd>
              {selected.requires_removed?.length
                ? selected.requires_removed.join(', ')
                : 'Aucune'}
            </dd>
          </dl>
        </div>
      ) : null}
    </div>
  )
}
