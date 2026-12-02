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
import { OFFSET, type PlacedLayer } from './layout'
import type { ColorRole } from './types'

export const roleOf = (p: PlacedLayer): ColorRole => p.layer.role ?? (p.layer.kind === 'block' ? 'dense' : p.layer.kind)

/** Flat head and shoulders for the input image. */
function Silhouette({ x, y, w, h }: { x: number; y: number; w: number; h: number }) {
  const cx = x + w / 2
  const r = Math.min(w, h) * 0.17
  return (
    <g className="nd-sil">
      <circle cx={cx} cy={y + h * 0.4} r={r} />
      <path d={`M${x + w * 0.2} ${y + h}c0-${h * 0.26} ${w * 0.13}-${h * 0.38} ${w * 0.3}-${h * 0.38}s${w * 0.3} ${h * 0.12} ${w * 0.3} ${h * 0.38}z`} />
    </g>
  )
}

/** One layer, flat but with the depth of the reference figures: stacked maps, a flatten bar, node columns. */
export function LayerGlyph({ p }: { p: PlacedLayer }) {
  const { kind, schematic } = p.layer
  const cls = `nd-glyph nd-role--${roleOf(p)}${schematic ? ' nd-schematic' : ''}`
  if (kind === 'input' || kind === 'conv' || kind === 'pool') {
    const face = p.front?.w ?? p.w
    return (
      <g className={cls}>
        {Array.from({ length: p.maps }, (_, n) => p.maps - 1 - n).map((i) => (
          <rect key={i} className="nd-face" x={p.x + i * OFFSET} y={p.y + (p.maps - 1 - i) * OFFSET} width={face} height={face} rx={3}
            style={{ fillOpacity: p.maps === 1 ? 1 : 0.45 + 0.55 * (1 - i / (p.maps - 1)) }} />
        ))}
        {kind === 'input' && p.front && <Silhouette {...p.front} />}
        {schematic && (
          <text className="nd-dots" x={p.front ? p.front.x + face / 2 : p.cx} y={p.cy + 8} textAnchor="middle">
            ...
          </text>
        )}
      </g>
    )
  }
  if (kind === 'flatten') {
    const cells = Math.floor(p.h / 11)
    return (
      <g className={cls}>
        <rect className="nd-face" x={p.x} y={p.y} width={p.w} height={p.h} rx={4} />
        {Array.from({ length: cells - 1 }, (_, i) => (
          <line key={i} className="nd-cell" x1={p.x} x2={p.x + p.w} y1={p.y + ((i + 1) * p.h) / cells} y2={p.y + ((i + 1) * p.h) / cells} />
        ))}
      </g>
    )
  }
  if (kind === 'dense' || kind === 'output') {
    const names = p.layer.nodeLabels ?? []
    const dotsY = p.dotsAfter !== undefined ? (p.nodes[p.dotsAfter - 1]?.y ?? 0) + 18 : 0
    return (
      <g className={cls}>
        {p.nodes.map((n, i) => (
          <g key={i}>
            <circle className="nd-node" cx={n.x} cy={n.y} r={9} />
            {names[i] && (
              <text className="nd-nodelabel" x={n.x + 16} y={n.y} dominantBaseline="middle">
                {names[i]}
              </text>
            )}
          </g>
        ))}
        {p.dotsAfter !== undefined && [-6, 0, 6].map((d) => <circle key={d} className="nd-dot" cx={p.cx} cy={dotsY + d} r={1.8} />)}
      </g>
    )
  }
  return (
    <g className={cls}>
      <rect className="nd-face" x={p.x} y={p.y} width={p.w} height={p.h} rx={16} />
      {wrapBlock(p.layer.label).map((line, i, all) => (
        <text key={line} className="nd-blocktext" x={p.cx} y={p.cy + (i - (all.length - 1) / 2) * 17} textAnchor="middle" dominantBaseline="middle">
          {line}
        </text>
      ))}
    </g>
  )
}

const wrapBlock = (label: string): string[] => (label.length <= 13 ? [label] : [label.slice(0, label.lastIndexOf(' ', 13)), label.slice(label.lastIndexOf(' ', 13) + 1)])
