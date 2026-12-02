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
import { useMemo, useState } from 'react'
import { BarChart } from '../charts/BarChart'
import { Donut } from '../charts/Donut'
import { Histogram } from '../charts/Histogram'
import { LineChart } from '../charts/LineChart'
import { KpiCard } from '../components/KpiCard'
import { Slicer } from '../components/Slicer'
import { percent } from '../mock/format'
import { GROUP_OPTIONS, PERIOD_OPTIONS, getStats, type GroupFilter, type PeriodWeeks } from '../mock/stats'

const PERIODS = PERIOD_OPTIONS.map((w) => ({ value: w, label: `Last ${w} weeks` }))
const GROUPS = GROUP_OPTIONS.map((g) => ({ value: g, label: g === 'all' ? 'All groups' : g }))

/** One-page report: slicers, four KPI cards, a 2 by 2 chart grid. Every number comes from getStats(period, group). */
export function DashboardPage() {
  const [weeks, setWeeks] = useState<PeriodWeeks>(12)
  const [group, setGroup] = useState<GroupFilter>('all')
  const stats = useMemo(() => getStats(weeks, group), [weeks, group])
  const answered = stats.confirmed + stats.rejected
  const first = stats.precision[0]
  const last = stats.precision[stats.precision.length - 1]
  const busiest = stats.weeks.reduce((a, b) => (b.value > a.value ? b : a), stats.weeks[0] ?? { label: '', value: 0, days: [] })
  const range = `KW ${stats.firstKw} to KW ${stats.lastKw}`
  return (
    <div className="dash">
      <header className="dash__strip">
        <h1>Dashboard</h1>
        <div className="dash__slicers" role="group" aria-label="Filters">
          <Slicer label="Period" value={weeks} options={PERIODS} onChange={setWeeks} />
          <Slicer label="Group" value={group} options={GROUPS} onChange={setGroup} />
        </div>
      </header>
      <section className="dash__kpis" aria-label="Key figures">
        {stats.kpis.map((k) => (
          <KpiCard key={k.id} kpi={k} variant={k.id === 'median' ? 'petrol' : 'plain'} />
        ))}
      </section>
      <section className="dash__charts" aria-label="Charts">
        <LineChart tone="dark" height="fill" title="Precision per calendar week" subtitle={`Share of confirmed matches, ${range}`}
          summary={`Precision went from ${percent(first?.value ?? 0)} in ${first?.label} to ${percent(last?.value ?? 0)} in ${last?.label}.`}
          data={stats.precision} yMin={0.86} yMax={0.96} yTicks={[0.88, 0.92, 0.96]} format={(v) => percent(v)}
          tickFormat={(v) => `${Math.round(v * 100)} %`} valueHead="Precision" />
        <Histogram height="fill" title="Similarity of matches" subtitle="Confirmed matches. The threshold is still open."
          summary="Most confirmed matches score between 0.76 and 0.92. The threshold marker at 0.80 is a candidate, still open."
          bins={stats.bins} marker={{ value: 0.8, label: 'Threshold: open' }} />
        <Donut title="Confirmed and rejected" subtitle={`Answers at the door, ${range}`}
          summary={`${stats.confirmed} confirmed and ${stats.rejected} rejected recognitions.`}
          segments={[
            { label: 'confirmed', value: stats.confirmed, tone: 'a' },
            { label: 'rejected', value: stats.rejected, tone: 'b' },
          ]}
          centerValue={percent(stats.confirmed / Math.max(1, answered), 0)} centerLabel="confirmed" />
        <BarChart height="fill" title="Check-ins per calendar week" subtitle="Dots mark the meeting days, at most two per week"
          summary={`${stats.weeks.reduce((s, w) => s + w.value, 0)} check-ins in ${range}. ${busiest.label} has the most with ${busiest.value}.`}
          data={stats.weeks} valueHead="Check-ins" axisHead="Week" />
      </section>
      <p className="dash__note">Mock data, invented. Meetings happen on at most two days per calendar week, so all numbers are per calendar week (KW).</p>
    </div>
  )
}
