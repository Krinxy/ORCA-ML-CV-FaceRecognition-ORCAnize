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
import type { Bin } from '../mock/types'
import { ChartFrame, type DataTable } from './ChartFrame'
import { clamp, linear, niceTicks, topRounded } from './scale'

interface Props {
  title: string
  subtitle?: string
  summary: string
  bins: Bin[]
  /** A candidate threshold. The label says whether it is decided. */
  marker?: { value: number; label: string }
  tone?: 'light' | 'dark'
  height?: number | 'fill'
}

const M = { l: 36, r: 12, t: 44, b: 30 }

export function Histogram({ title, subtitle, summary, bins, marker, tone = 'light', height = 240 }: Props) {
  const table: DataTable = { head: ['Similarity', 'Matches'], rows: bins.map((b) => [`${b.from.toFixed(2)} to ${b.to.toFixed(2)}`, b.count]) }
  const lo = bins[0]?.from ?? 0
  const hi = bins[bins.length - 1]?.to ?? 1
  const max = Math.max(...bins.map((b) => b.count), 1)
  const ticks = niceTicks(max, 3)
  const top = ticks[ticks.length - 1] ?? max
  const axis = bins.filter((_, i) => i % 5 === 0).map((b) => b.from)
  const xAt = (w: number) => linear(lo, hi, M.l, w - M.r)
  const yAt = (h: number) => linear(0, top, h - M.b, M.t)
  return (
    <ChartFrame title={title} subtitle={subtitle} summary={summary} height={height} tone={tone} table={table}
      interactive={{
        count: bins.length,
        start: bins.findIndex((b) => b.count === max),
        locate: (px, w) => clamp(Math.floor(((px - M.l) / (w - M.l - M.r)) * bins.length), 0, bins.length - 1),
        tip: (i, w, h) => {
          const b = bins[i]
          return {
            x: xAt(w)(((b?.from ?? 0) + (b?.to ?? 0)) / 2), y: yAt(h)(b?.count ?? 0),
            title: `Similarity ${b?.from.toFixed(2)} to ${b?.to.toFixed(2)}`, rows: [{ label: 'matches', value: String(b?.count ?? 0), key: 'a' }],
          }
        },
      }}>
      {(w, h, active) => {
        const x = xAt(w)
        const y = yAt(h)
        const mx = marker ? x(marker.value) : 0
        const labelW = marker ? marker.label.length * 7.6 + 20 : 0
        return (
          <g className="hg">
            {ticks.map((t) => (
              <g key={t}>
                <line className="grid" x1={M.l} x2={w - M.r} y1={y(t)} y2={y(t)} />
                <text className="tick" x={M.l - 8} y={y(t)} textAnchor="end" dominantBaseline="middle">
                  {t}
                </text>
              </g>
            ))}
            {bins.map((b, i) => (
              <path key={b.from} className={`bar${active === i ? ' bar--on' : ''}`}
                d={topRounded(x(b.from) + 1, y(b.count), Math.max(1, x(b.to) - x(b.from) - 2), h - M.b - y(b.count), 4)} />
            ))}
            {axis.map((v) => (
              <text key={v} className="tick" x={x(v)} y={h - 8} textAnchor="middle">
                {v.toFixed(1)}
              </text>
            ))}
            {marker && (
              <g className="marker" data-testid="threshold-marker">
                <line x1={mx} x2={mx} y1={M.t - 8} y2={h - M.b} />
                <rect x={Math.min(mx - labelW / 2, w - M.r - labelW)} y={6} width={labelW} height={26} rx={8} />
                <text x={Math.min(mx, w - M.r - labelW / 2)} y={19} textAnchor="middle" dominantBaseline="middle">
                  {marker.label}
                </text>
              </g>
            )}
          </g>
        )
      }}
    </ChartFrame>
  )
}
