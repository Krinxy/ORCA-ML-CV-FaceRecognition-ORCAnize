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
import { ChartFrame } from './ChartFrame'

export interface Segment {
  label: string
  value: number
  tone: 'a' | 'b'
}

interface Props {
  title: string
  subtitle?: string
  summary: string
  segments: Segment[]
  centerValue: string
  centerLabel: string
  tone?: 'light' | 'dark'
  size?: number
}

const SIZE = 136

/** Ring with a direct legend. Counts are printed, so color is never the only carrier. */
export function Donut({ title, subtitle, summary, segments, centerValue, centerLabel, tone = 'light', size = SIZE }: Props) {
  const stroke = Math.round(size * 0.118)
  const R = (size - stroke) / 2
  const C = 2 * Math.PI * R
  const total = segments.reduce((s, x) => s + x.value, 0) || 1
  let offset = 0
  const legend = (
    <ul className="legend">
      {segments.map((s) => (
        <li key={s.label}>
          <span className={`swatch swatch--${s.tone}`} aria-hidden="true" />
          <span>
            <strong>{s.value}</strong> {s.label}
            <span className="legend__pct"> {((s.value / total) * 100).toFixed(1)} %</span>
          </span>
        </li>
      ))}
    </ul>
  )
  return (
    <ChartFrame title={title} subtitle={subtitle} summary={summary} height={size} tone={tone} fixedWidth={size} aside={legend}
      table={{ head: ['Outcome', 'Count'], rows: segments.map((s) => [s.label, s.value]) }}>
      {() => (
        <g className="dn" transform={`translate(${size / 2} ${size / 2}) rotate(-90)`}>
          <circle className="ring-bg" r={R} fill="none" strokeWidth={stroke} />
          {segments.map((s) => {
            const len = (s.value / total) * C
            const dash = Math.max(0, len - 2)
            const el = (
              <circle key={s.label} className={`seg seg--${s.tone}`} r={R} fill="none" strokeWidth={stroke}
                strokeDasharray={`${dash} ${C - dash}`} strokeDashoffset={-offset}>
                <title>{`${s.value} ${s.label}`}</title>
              </circle>
            )
            offset += len
            return el
          })}
          <g transform="rotate(90)">
            <text className="center" textAnchor="middle" y={4}>
              {centerValue}
            </text>
            <text className="center-sub" textAnchor="middle" y={26}>
              {centerLabel}
            </text>
          </g>
        </g>
      )}
    </ChartFrame>
  )
}
