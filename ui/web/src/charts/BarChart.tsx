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
import { clamp, linear, niceTicks, topRounded } from './scale'

export interface BarDatum extends Point {
  /** Meeting days of this calendar week, drawn as small dots under the label. */
  days?: string[]
}

interface Props {
  title: string
  subtitle?: string
  summary: string
  data: BarDatum[]
  tone?: 'light' | 'dark'
  valueHead?: string
  height?: number | 'fill'
  axisHead?: string
}

const M = { l: 36, r: 8, t: 28, b: 44 }

/** Thin columns (24px at most), 4px rounded data end, square baseline. Only the highest column is petrol and labelled. */
export function BarChart({ title, subtitle, summary, data, tone = 'light', valueHead = 'Value', height = 220, axisHead = 'Day' }: Props) {
  const table: DataTable = { head: [axisHead, valueHead, 'Meeting days'], rows: data.map((d) => [d.label, d.value, (d.days ?? []).join(', ') || 'none']) }
  const maxValue = Math.max(...data.map((d) => d.value), 1)
  const ticks = niceTicks(maxValue, 3)
  const top = ticks[ticks.length - 1] ?? maxValue
  const slotOf = (w: number) => (w - M.l - M.r) / data.length
  const centre = (w: number, i: number) => M.l + slotOf(w) * (i + 0.5)
  const yAt = (h: number) => linear(0, top, h - M.b, M.t)
  return (
    <ChartFrame title={title} subtitle={subtitle} summary={summary} height={height} tone={tone} table={table}
      interactive={{
        count: data.length,
        start: data.findIndex((d) => d.value === maxValue),
        locate: (px, w) => clamp(Math.floor((px - M.l) / slotOf(w)), 0, data.length - 1),
        tip: (i, w, h) => ({
          x: centre(w, i), y: yAt(h)(data[i]?.value ?? 0), title: data[i]?.label ?? '',
          rows: [
            { label: valueHead.toLowerCase(), value: String(data[i]?.value ?? 0), key: 'a' as const },
            ...(data[i]?.days?.length ? [{ label: `meeting days (${data[i]?.days?.join(', ')})`, value: String(data[i]?.days?.length), key: 'b' as const }] : []),
          ],
        }),
      }}>
      {(w, h, active) => {
        const bw = Math.min(24, slotOf(w) * 0.6)
        // Skip every other label when the slots are too narrow for them.
        const every = slotOf(w) < 52 ? 2 : 1
        const y = yAt(h)
        return (
          <g className="bc">
            {ticks.map((t) => (
              <g key={t}>
                <line className="grid" x1={M.l} x2={w - M.r} y1={y(t)} y2={y(t)} />
                <text className="tick" x={M.l - 8} y={y(t)} textAnchor="end" dominantBaseline="middle">
                  {t}
                </text>
              </g>
            ))}
            {data.map((d, i) => {
              const cx = centre(w, i)
              const t = y(d.value)
              const isMax = d.value === maxValue
              return (
                <g key={d.label}>
                  <path className={`bar${isMax ? ' bar--max' : ''}${active === i ? ' bar--on' : ''}`} d={topRounded(cx - bw / 2, t, bw, h - M.b - t, 4)} />
                  {isMax && (
                    <text className="value" x={cx} y={t - 8} textAnchor="middle">
                      {d.value}
                    </text>
                  )}
                  {(i % every === 0 || i === data.length - 1) && (i === data.length - 1 || data.length - 1 - i >= every) && (
                    <text className="tick" x={cx} y={h - 22} textAnchor="middle">
                      {d.label}
                    </text>
                  )}
                  {(d.days ?? []).map((day, k, all) => (
                    <circle key={day} className="daydot" cx={cx + (k - (all.length - 1) / 2) * 10} cy={h - 8} r={3} />
                  ))}
                </g>
              )
            })}
          </g>
        )
      }}
    </ChartFrame>
  )
}
