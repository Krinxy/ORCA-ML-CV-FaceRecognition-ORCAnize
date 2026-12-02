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
import { BarChart } from '../charts/BarChart'
import { Donut } from '../charts/Donut'
import { Histogram } from '../charts/Histogram'
import { LineChart } from '../charts/LineChart'
import { PageHead } from '../components/PageHead'
import { CHECKINS_PER_DAY, FEEDBACK, MEDIAN_MS, OPT_IN, PRECISION, SIMILARITY } from '../mock/data'
import { percent } from '../mock/format'

interface TileProps {
  label: string
  value: string
  note: string
  variant?: 'petrol' | 'plain'
}

function StatTile({ label, value, note, variant = 'plain' }: TileProps) {
  return (
    <div className={`stat card${variant === 'petrol' ? ' card--petrol' : ''}`}>
      <p className="stat__label">{label}</p>
      <p className="stat__value">{value}</p>
      <p className="stat__note">{note}</p>
    </div>
  )
}

export function DashboardPage() {
  const total = CHECKINS_PER_DAY.reduce((s, d) => s + d.value, 0)
  const answered = FEEDBACK.confirmed + FEEDBACK.rejected
  const precision = FEEDBACK.confirmed / answered
  const first = PRECISION[0]
  const last = PRECISION[PRECISION.length - 1]
  return (
    <div className="wrap page dash">
      <PageHead title="Dashboard" />
      <div className="dash__layout">
      <div className="dash__tiles">
        <StatTile variant="petrol" label="Median recognition time" value={`${(MEDIAN_MS / 1000).toFixed(2)} s`} note="From face to label" />
        <StatTile label="Check-ins this week" value={String(total)} note="Thursday is busiest" />
        <StatTile label="Precision" value={percent(precision)} note={`Up ${((precision - (first?.value ?? 0)) * 100).toFixed(1)} points since week 1`} />
        <StatTile label="Ranking opt-in" value={`${OPT_IN.in} of ${OPT_IN.total}`} note="Members who joined" />
      </div>
      <div className="dash__grid">
          <LineChart
            tone="dark"
            title="Precision over time"
            subtitle="Share of confirmed matches per week"
            summary={`Precision rose from ${percent(first?.value ?? 0)} in week 1 to ${percent(last?.value ?? 0)} in week 12.`}
            data={PRECISION}
            yMin={0.86}
            yMax={0.96}
            yTicks={[0.88, 0.9, 0.92, 0.94, 0.96]}
            format={(v) => percent(v)}
            valueHead="Precision"
            tickFormat={(v) => `${Math.round(v * 100)} %`}
            height={190}
          />
        <Histogram
          title="Similarity of matches"
          subtitle="Where a threshold could sit"
          summary="Most confirmed matches score between 0.76 and 0.92. The threshold marker at 0.80 is a candidate, still open."
          bins={SIMILARITY}
          marker={{ value: 0.8, label: 'Threshold: open' }}
          height={190}
        />
        <Donut
          title="Confirmed and rejected"
          subtitle="Answers at the door"
          summary={`${FEEDBACK.confirmed} confirmed and ${FEEDBACK.rejected} rejected recognitions.`}
          segments={[
            { label: 'confirmed', value: FEEDBACK.confirmed, tone: 'a' },
            { label: 'rejected', value: FEEDBACK.rejected, tone: 'b' },
          ]}
          centerValue={percent(precision, 0)}
          centerLabel="confirmed"
        />
        <BarChart
          title="Check-ins per day"
          subtitle="Last 7 days"
          summary={`${total} check-ins in the last 7 days. Thursday has the most with 38.`}
          data={CHECKINS_PER_DAY}
          valueHead="Check-ins"
          height={190}
        />
      </div>
      </div>
    </div>
  )
}
