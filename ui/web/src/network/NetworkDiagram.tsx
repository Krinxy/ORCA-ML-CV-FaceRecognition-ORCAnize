// =============================================================================
// Copyright (c) ORCA - Open Robotic Club Ansbach. All rights reserved.
//
// This source code and all related materials are the property of ORCA - Open Robotic Club Ansbach (ORCA).
// They are made available under the PolyForm Noncommercial License 1.0.0
// (see LICENSE in the repository root). Members of ORCA and Hochschule Ansbach
// may use them for non-commercial purposes. Commercial use, and any use that
// goes beyond the license, requires prior written permission from ORCA.
//
// Written on behalf of ORCA. For questions about the origin, history or rights
// of this code, contact the author named below via GitHub.
//
// Author:         Krinxy
// Last modified:  2026-12-02
// =============================================================================
import { Tag } from 'lucide-react'
import { useMemo, useState, type KeyboardEvent } from 'react'
import { Button } from '../components/Button'
import { EdgeLines } from './EdgeLines'
import { LayerDetail } from './LayerDetail'
import { LayerGlyph } from './LayerGlyph'
import { NetworkLegend } from './NetworkLegend'
import { layoutNetwork } from './layout'
import type { NetworkSpec } from './types'

/** Draws any NetworkSpec: auto layout, highlight on hover or focus, a detail card, a legend and a labels switch. */
export function NetworkDiagram({ spec }: { spec: NetworkSpec }) {
  const layout = useMemo(() => layoutNetwork(spec), [spec])
  const [selected, setSelected] = useState<string | null>(spec.initial ?? null)
  const [hover, setHover] = useState<string | null>(null)
  const [labels, setLabels] = useState(true)
  const activeId = hover ?? selected
  const active = layout.placed.find((p) => p.layer.id === activeId)
  const press = (e: KeyboardEvent, id: string) => {
    if (e.key === 'Enter' || e.key === ' ') {
      e.preventDefault()
      setSelected(id)
    }
  }
  return (
    <figure className="nd">
      <figcaption className="nd__bar">
        <div>
          <h2>{spec.title}</h2>
          {spec.subtitle && <p className="small mute">{spec.subtitle}</p>}
        </div>
        <div className="nd__tools">
          {spec.note && <span className="chip chip--petrol">{spec.note}</span>}
          <Button variant="ghost" icon={Tag} aria-pressed={labels} onClick={() => setLabels((v) => !v)}>
            Labels
          </Button>
        </div>
      </figcaption>
      <div className="nd__scroll">
        <svg className="nd__svg" role="group" aria-label={spec.title} viewBox={`0 0 ${layout.width} ${layout.height}`}
          style={{ minWidth: Math.round(layout.width * 0.85) }}>
          <EdgeLines layout={layout} activeIndex={hover === null ? null : (active?.index ?? null)} />
          {layout.placed.map((p) => {
            const on = active?.index === p.index
            // Only a hover dims the rest. The selected layer just gets its halo, so the diagram stays readable.
            const dim = hover !== null && !on
            const { layer } = p
            return (
              <g key={layer.id} className={`nd-layer${on ? ' nd-layer--on' : ''}${dim ? ' nd-dim' : ''}`} role="button" tabIndex={0}
                aria-pressed={selected === layer.id}
                aria-label={`${layer.label}${layer.shape ? `, ${layer.shape}` : ''}${layer.schematic ? ', schematic' : ''}`}
                onPointerEnter={() => setHover(layer.id)} onPointerLeave={() => setHover(null)}
                onFocus={() => setHover(layer.id)} onBlur={() => setHover(null)}
                onClick={() => setSelected(layer.id)} onKeyDown={(e) => press(e, layer.id)}>
                <rect className="nd-hit" x={p.slot.x} y={0} width={p.slot.w} height={layout.height} />
                {on && <rect className="nd-halo" x={p.x - 8} y={p.y - 8} width={p.w + 16} height={p.h + 16} rx={14} />}
                <LayerGlyph p={p} />
                {labels && (
                  <>
                    {p.labelLines.map((line, i) => (
                      <text key={line} className="nd-label" x={p.cx} y={40 - (p.labelLines.length - 1 - i) * 16} textAnchor="middle">
                        {line}
                      </text>
                    ))}
                    {layer.shape && (
                      <text className="nd-shape" x={p.cx} y={layout.belowY} textAnchor="middle">
                        {layer.shape}
                      </text>
                    )}
                    {p.subLines.map((line, i) => (
                      <text key={line} className="nd-sub" x={p.cx} y={layout.belowY + (layer.shape ? 17 : 0) + i * 15} textAnchor="middle">
                        {line}
                      </text>
                    ))}
                  </>
                )}
              </g>
            )
          })}
          {labels &&
            layout.groups.map((g) => (
              <g key={g.id} className="nd-group">
                <path d={`M${g.x1 + 4} ${layout.groupY - 8}V${layout.groupY}H${g.x2 - 4}V${layout.groupY - 8}`} />
                <text x={(g.x1 + g.x2) / 2} y={layout.groupY + 22} textAnchor="middle">
                  {g.label}
                </text>
              </g>
            ))}
        </svg>
      </div>
      <div className="nd__foot">
        <LayerDetail spec={spec} layer={active?.layer} />
        <NetworkLegend spec={spec} />
      </div>
    </figure>
  )
}
