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
import type { Point } from '../mock/types'
import { ChartFrame, type DataTable } from './ChartFrame'
import { clamp, linePath, linear } from './scale'

interface Props {
  title: string
  subtitle?: string
  summary: string
  data: Point[]
  yMin: number
  yMax: number
  yTicks: number[]
  format: (v: number) => string
  tickFormat?: (v: number) => string
  tone?: 'light' | 'dark'
  valueHead?: string
  height?: number | 'fill'
}

const M = { l: 44, r: 28, t: 24, b: 30 }

/** One line, 2px, with a soft area and a solder dot (the Leiterbahn motif) on the latest value. Dot = 5x stroke. */
export function LineChart({ title, subtitle, summary, data, yMin, yMax, yTicks, format, tickFormat = format, tone = 'light', valueHead = 'Value', height = 240 }: Props) {
  const table: DataTable = { head: ['Period', valueHead], rows: data.map((d) => [d.label, format(d.value)]) }
  const n = data.length
  const xAt = (w: number) => linear(0, Math.max(1, n - 1), M.l, w - M.r)
  const yAt = (h: number) => linear(yMin, yMax, h - M.b, M.t)
  return (
    <ChartFrame title={title} subtitle={subtitle} summary={summary} height={height} tone={tone} table={table}
      interactive={{
        count: n,
        start: n - 1,
        locate: (px, w) => clamp(Math.round(((px - M.l) / (w - M.l - M.r)) * (n - 1)), 0, n - 1),
        tip: (i, w, h) => ({
          x: xAt(w)(i), y: yAt(h)(data[i]?.value ?? 0), title: data[i]?.label ?? '',
          rows: [{ label: valueHead.toLowerCase(), value: format(data[i]?.value ?? 0), key: 'line' }],
        }),
      }}>
      {(w, h, active) => {
        const x = xAt(w)
        const y = yAt(h)
        const pts = data.map((d, i): [number, number] => [x(i), y(d.value)])
        const last = pts[pts.length - 1]
        const lastValue = data[n - 1]
        const step = Math.ceil((n * 40) / (w - M.l - M.r))
        const line = linePath(pts)
        const cur = active === null ? undefined : pts[active]
        return (
          <g className="lc">
            {yTicks.map((t) => (
              <g key={t}>
                <line className="grid" x1={M.l} x2={w - M.r} y1={y(t)} y2={y(t)} />
                <text className="tick" x={M.l - 10} y={y(t)} textAnchor="end" dominantBaseline="middle">
                  {tickFormat(t)}
                </text>
              </g>
            ))}
            {n > 0 && <path className="area" d={`${line} L${w - M.r} ${h - M.b} L${M.l} ${h - M.b} Z`} />}
            {data.map((d, i) =>
              i === n - 1 || (i % step === 0 && n - 1 - i >= step) ? (
                <text key={d.label} className="tick" x={pts[i]?.[0]} y={h - 8} textAnchor="middle">
                  {d.label}
                </text>
              ) : null,
            )}
            <path className="series-line" d={line} />
            {cur && <line className="cross" x1={cur[0]} x2={cur[0]} y1={M.t} y2={h - M.b} />}
            {cur && <circle className="dot" cx={cur[0]} cy={cur[1]} r={5} />}
            {last && lastValue && (
              <>
                <circle className="dot" cx={last[0]} cy={last[1]} r={5} />
                <text className="value" x={last[0]} y={last[1] - 14} textAnchor="end">
                  {format(lastValue.value)}
                </text>
              </>
            )}
          </g>
        )
      }}
    </ChartFrame>
  )
}
