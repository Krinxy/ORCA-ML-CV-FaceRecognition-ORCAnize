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
import { useId, useRef, useState, type KeyboardEvent, type PointerEvent, type ReactNode } from 'react'
import { useBox } from '../hooks'

export interface DataTable {
  head: string[]
  rows: (string | number)[][]
}

export interface Tip {
  /** Anchor in drawing pixels. The tooltip sits above it. */
  x: number
  y: number
  title: string
  rows: { label: string; value: string; key?: 'line' | 'a' | 'b' }[]
}

export interface Interactive {
  count: number
  /** Drawing x in pixels to the index of the nearest data position. */
  locate: (px: number, width: number) => number
  tip: (index: number, width: number, height: number) => Tip
  /** Index shown first when the plot gets keyboard focus. */
  start: number
}

interface Props {
  title: string
  /** Visible one line under the title. */
  subtitle?: string
  /** Text alternative for assistive technology, also the SVG <desc>. */
  summary: string
  /** Pixels, or 'fill' to use all the height the card leaves over (equal-height dashboard cards). */
  height: number | 'fill'
  tone?: 'light' | 'dark'
  table?: DataTable
  /** Fixed drawing width. Without it the chart fills its card. */
  fixedWidth?: number
  aside?: ReactNode
  interactive?: Interactive
  children: (width: number, height: number, active: number | null) => ReactNode
}

/** Card, accessible SVG (<title>, <desc>), pointer and keyboard tooltip, and a data table as a non-visual fallback. */
export function ChartFrame({ title, subtitle, summary, height, tone = 'light', table, fixedWidth, aside, interactive, children }: Props) {
  const id = useId()
  const [ref, box] = useBox<HTMLDivElement>()
  const fill = height === 'fill'
  const plotRef = useRef<HTMLDivElement>(null)
  const [active, setActive] = useState<number | null>(null)
  const width = fixedWidth ?? box.w
  const h = fill ? box.h : height
  const tip = interactive && active !== null ? interactive.tip(active, width, h) : null

  const point = (e: PointerEvent) => {
    if (!interactive) return
    setActive(interactive.locate(e.clientX - e.currentTarget.getBoundingClientRect().left, width))
  }
  const leave = (e: PointerEvent) => {
    if (e.pointerType === 'mouse' && document.activeElement !== plotRef.current) setActive(null)
  }
  const key = (e: KeyboardEvent) => {
    if (!interactive) return
    const last = interactive.count - 1
    const next: Record<string, number> = {
      ArrowRight: Math.min(last, (active ?? interactive.start) + 1),
      ArrowLeft: Math.max(0, (active ?? interactive.start) - 1),
      Home: 0,
      End: last,
    }
    if (e.key === 'Escape') setActive(null)
    else if (e.key in next) {
      e.preventDefault()
      setActive(next[e.key] ?? 0)
    }
  }

  const spoken = tip ? `${tip.title}: ${tip.rows.map((r) => `${r.value} ${r.label}`).join(', ')}` : undefined

  const svg = (
    <svg role="img" aria-labelledby={`${id}-t`} aria-describedby={`${id}-d`} width={width} height={h} viewBox={`0 0 ${width} ${h}`}>
      <title id={`${id}-t`}>{title}</title>
      <desc id={`${id}-d`}>{summary}</desc>
      {children(width, h, active)}
    </svg>
  )

  return (
    <section className={`chart chart--${tone}${tone === 'dark' ? ' card--navy' : ''}${fill ? ' chart--fill' : ''}`} aria-labelledby={`${id}-h`}>
      <h3 id={`${id}-h`} className="chart__title">
        {title}
      </h3>
      {subtitle && <p className="chart__sub">{subtitle}</p>}
      <div className={`chart__row${aside ? ' chart__row--aside' : ''}`}>
        <div className="chart__body" ref={ref} style={fixedWidth ? { width: fixedWidth, flex: 'none' } : undefined}>
          {interactive ? (
            <div ref={plotRef} className="chart__plot" role="slider" tabIndex={0} aria-orientation="horizontal"
              aria-label={`${title}. Left and right arrow keys read each value.`} aria-describedby={`${id}-s`}
              aria-valuemin={0} aria-valuemax={interactive.count - 1} aria-valuenow={active ?? interactive.start} aria-valuetext={spoken}
              onPointerMove={point} onPointerDown={point} onPointerLeave={leave}
              onFocus={() => setActive((a) => a ?? interactive.start)} onBlur={() => setActive(null)} onKeyDown={key}>
              {svg}
              {tip && (
                <div className={`tip${tip.x < 96 ? ' tip--left' : tip.x > width - 96 ? ' tip--right' : ''}`} aria-hidden="true"
                  style={{ left: tip.x, top: tip.y }}>
                  <p className="tip__title">{tip.title}</p>
                  {tip.rows.map((r) => (
                    <p key={r.label} className="tip__row">
                      <span className={`tip__key tip__key--${r.key ?? 'line'}`} />
                      <strong>{r.value}</strong> <span>{r.label}</span>
                    </p>
                  ))}
                </div>
              )}
              <p id={`${id}-s`} className="sr-only">
                {summary}
              </p>
            </div>
          ) : (
            svg
          )}
        </div>
        {aside}
      </div>
      {table && (
        <details className="chart__table">
          <summary>Data table</summary>
          <table>
            <caption className="sr-only">{title}</caption>
            <thead>
              <tr>
                {table.head.map((h) => (
                  <th key={h} scope="col">
                    {h}
                  </th>
                ))}
              </tr>
            </thead>
            <tbody>
              {table.rows.map((row) => (
                <tr key={String(row[0])}>
                  {row.map((cell, i) => (i === 0 ? <th key={i} scope="row">{cell}</th> : <td key={i}>{cell}</td>))}
                </tr>
              ))}
            </tbody>
          </table>
        </details>
      )}
    </section>
  )
}
