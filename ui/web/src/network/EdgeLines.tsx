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
import type { NetworkLayout, PlacedLayer } from './layout'

function Kernel({ a, b }: { a: PlacedLayer; b: PlacedLayer }) {
  if (!a.front || !b.front) return null
  const k = Math.max(8, Math.min(14, a.front.w * 0.16))
  const sx = a.front.x + a.front.w * 0.38
  const sy = a.front.y + a.front.h * 0.34
  const tx = b.front.x + b.front.w * 0.5
  const ty = b.front.y + b.front.h * 0.42
  return (
    <>
      <line x1={sx + k} y1={sy} x2={tx} y2={ty} />
      <line x1={sx + k} y1={sy + k} x2={tx} y2={ty} />
      <rect className="nd-kernel" x={sx} y={sy} width={k} height={k} />
      <circle className="nd-target" cx={tx} cy={ty} r={2.5} />
    </>
  )
}

function Funnel({ a, b }: { a: PlacedLayer; b: PlacedLayer }) {
  const f = a.front
  if (!f) return null
  return (
    <>
      <line x1={f.x + f.w} y1={f.y} x2={b.x} y2={b.y} />
      <line x1={f.x + f.w} y1={f.y + f.h} x2={b.x} y2={b.y + b.h} />
    </>
  )
}

function Fan({ a, b }: { a: PlacedLayer; b: PlacedLayer }) {
  const sources = [0.1, 0.5, 0.9].map((t) => ({ x: a.x + a.w, y: a.y + a.h * t }))
  return (
    <>
      {sources.flatMap((s, i) => b.nodes.map((n, j) => <line key={`${i}-${j}`} x1={s.x} y1={s.y} x2={n.x - 9} y2={n.y} />))}
    </>
  )
}

function Dense({ a, b }: { a: PlacedLayer; b: PlacedLayer }) {
  return <>{a.nodes.flatMap((s, i) => b.nodes.map((n, j) => <line key={`${i}-${j}`} x1={s.x + 9} y1={s.y} x2={n.x - 9} y2={n.y} />))}</>
}

function Flow({ a, b }: { a: PlacedLayer; b: PlacedLayer }) {
  const x1 = a.x + a.w + 6
  const x2 = b.x - 6
  return (
    <>
      <line x1={x1} y1={a.cy} x2={x2 - 5} y2={b.cy} />
      <path className="nd-arrow" d={`M${x2} ${b.cy}l-8-4.5v9z`} />
    </>
  )
}

/** Connections between layers: kernel lines, a funnel to the flatten bar, fully connected lines, flow arrows. */
export function EdgeLines({ layout, activeIndex }: { layout: NetworkLayout; activeIndex: number | null }) {
  return (
    <g className="nd-edges" aria-hidden="true">
      {layout.edges.map((e) => {
        const a = layout.placed[e.from]
        const b = layout.placed[e.to]
        if (!a || !b) return null
        const on = activeIndex === null || activeIndex === e.from || activeIndex === e.to
        const Shape = { kernel: Kernel, funnel: Funnel, fan: Fan, dense: Dense, flow: Flow }[e.type]
        return (
          <g key={`${e.from}-${e.to}`} className={`nd-edge nd-edge--${e.type}${on ? '' : ' nd-dim'}`}>
            <Shape a={a} b={b} />
          </g>
        )
      })}
    </g>
  )
}
