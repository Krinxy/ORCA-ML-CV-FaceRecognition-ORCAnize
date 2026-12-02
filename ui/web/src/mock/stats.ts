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
import { GROUPS, type Bin, type Group } from './types'

// Invented numbers. Meetings happen on at most two days per calendar week, so every statistic is per calendar week (KW).

export type GroupFilter = 'all' | Group
export const PERIOD_OPTIONS = [4, 8, 12] as const
export type PeriodWeeks = (typeof PERIOD_OPTIONS)[number]

const FIRST_KW = 41
const PRECISION = [0.881, 0.894, 0.902, 0.899, 0.913, 0.918, 0.925, 0.921, 0.93, 0.928, 0.931, 0.934]
const CHECKINS = [31, 34, 29, 36, 40, 38, 35, 41, 39, 44, 42, 46]
const DAYS: string[][] = [['Thu'], ['Tue', 'Thu'], ['Thu'], ['Tue', 'Thu'], ['Tue', 'Thu'], ['Thu'], ['Tue', 'Thu'], ['Tue', 'Thu'], ['Thu'], ['Tue', 'Thu'], ['Tue', 'Thu'], ['Tue', 'Thu']]
const MEDIAN_MS = [700, 690, 670, 660, 650, 655, 640, 635, 630, 625, 622, 620]
const OPT_IN = [14, 15, 17, 18, 19, 20, 21, 22, 22, 23, 24, 24]
const SIMILARITY_COUNTS = [1, 2, 3, 6, 9, 14, 22, 31, 40, 52, 61, 58, 44, 30, 18, 9, 4, 2, 1, 1]

const SHARE: Record<GroupFilter, number> = { all: 1, KIK: 0.3, AKI: 0.25, APR: 0.2, AWM: 0.15, WIN: 0.1 }
const PRECISION_OFFSET: Record<GroupFilter, number> = { all: 0, KIK: 0.006, AKI: -0.004, APR: 0.002, AWM: -0.01, WIN: -0.006 }
const MEDIAN_OFFSET: Record<GroupFilter, number> = { all: 0, KIK: -10, AKI: 20, APR: -20, AWM: 40, WIN: 10 }
export const GROUP_OPTIONS: GroupFilter[] = ['all', ...GROUPS]

export interface Kpi {
  id: string
  label: string
  value: string
  /** Weekly series for the sparkline. */
  spark: number[]
  delta: { text: string; dir: 'up' | 'down' | 'flat' }
}

export interface WeekBar {
  label: string
  value: number
  days: string[]
}

export interface Stats {
  firstKw: number
  lastKw: number
  precision: { label: string; value: number }[]
  weeks: WeekBar[]
  bins: Bin[]
  confirmed: number
  rejected: number
  kpis: Kpi[]
}

const kwLabel = (i: number) => `KW ${FIRST_KW + i}`

function delta(series: number[], fmt: (d: number) => string, since: string): Kpi['delta'] {
  const d = (series[series.length - 1] ?? 0) - (series[0] ?? 0)
  return { text: `${fmt(d)} since ${since}`, dir: d > 0 ? 'up' : d < 0 ? 'down' : 'flat' }
}

const signed = (v: number, digits = 0) => `${v > 0 ? '+' : v < 0 ? '-' : ''}${Math.abs(v).toFixed(digits)}`

/** The slicers: last N weeks and a course group. Everything on the dashboard is derived from this one call. */
export function getStats(weeks: PeriodWeeks, group: GroupFilter): Stats {
  const from = CHECKINS.length - weeks
  const part = <T,>(a: T[]) => a.slice(from)
  const share = SHARE[group]
  const idx = Array.from({ length: weeks }, (_, i) => from + i)
  const precision = idx.map((i) => ({ label: kwLabel(i), value: Math.min(0.99, (PRECISION[i] ?? 0) + PRECISION_OFFSET[group]) }))
  const bars = idx.map((i) => ({ label: kwLabel(i), value: Math.max(1, Math.round((CHECKINS[i] ?? 0) * share)), days: DAYS[i] ?? [] }))
  const confirmed = bars.reduce((s, b, i) => s + Math.round(b.value * (precision[i]?.value ?? 0)), 0)
  const answered = bars.reduce((s, b) => s + b.value, 0)
  const median = part(MEDIAN_MS).map((v) => v + MEDIAN_OFFSET[group])
  const optIn = part(OPT_IN).map((v) => Math.max(1, Math.round(v * share)))
  const members = Math.max(1, Math.round(31 * share))
  const since = kwLabel(from)
  const checkins = bars.map((b) => b.value)
  const prec = precision.map((p) => p.value * 100)
  return {
    firstKw: FIRST_KW + from,
    lastKw: FIRST_KW + CHECKINS.length - 1,
    precision,
    weeks: bars,
    bins: SIMILARITY_COUNTS.map((count, i) => ({
      from: Math.round((0.6 + i * 0.02) * 100) / 100,
      to: Math.round((0.62 + i * 0.02) * 100) / 100,
      count: Math.max(0, Math.round(count * share * (weeks / 12))),
    })),
    confirmed,
    rejected: answered - confirmed,
    kpis: [
      { id: 'median', label: 'Median recognition time', value: `${((median[median.length - 1] ?? 0) / 1000).toFixed(2)} s`, spark: median,
        delta: delta(median, (d) => `${signed(d / 1000, 2)} s`, since) },
      { id: 'checkins', label: `Check-ins in ${kwLabel(CHECKINS.length - 1)}`, value: String(checkins[checkins.length - 1] ?? 0), spark: checkins,
        delta: delta(checkins, (d) => signed(d), since) },
      { id: 'precision', label: `Precision in ${kwLabel(CHECKINS.length - 1)}`, value: `${(prec[prec.length - 1] ?? 0).toFixed(1)} %`, spark: prec,
        delta: delta(prec, (d) => `${signed(d, 1)} pts`, since) },
      { id: 'optin', label: 'Ranking opt-in', value: `${optIn[optIn.length - 1]} of ${members}`, spark: optIn, delta: delta(optIn, (d) => signed(d), since) },
    ],
  }
}
