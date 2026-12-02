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
import { useState } from 'react'
import { Info } from 'lucide-react'
import { PageHead } from '../components/PageHead'
import { EXTERNAL_VISITS, GUEST_VISITS, RANKING } from '../mock/data'
import type { RankRow } from '../mock/types'

type Period = 'week' | 'semester'
const PERIODS: { id: Period; label: string }[] = [
  { id: 'week', label: 'Week' },
  { id: 'semester', label: 'Semester' },
]

const sorted = (rows: RankRow[], p: Period) => [...rows].sort((a, b) => b[p] - a[p] || a.pseudonym.localeCompare(b.pseudonym))

function VisitList({ title, rows, period }: { title: string; rows: RankRow[]; period: Period }) {
  return (
    <section className="card" aria-label={title}>
      <h3>{title}</h3>
      <ul className="plain">
        {sorted(rows, period).map((r) => (
          <li key={r.pseudonym}>
            <span className="pseudo">{r.pseudonym}</span>
            <span>{r[period]} {r[period] === 1 ? 'visit' : 'visits'}</span>
          </li>
        ))}
      </ul>
    </section>
  )
}

export function RankingPage() {
  const [period, setPeriod] = useState<Period>('week')
  const rows = sorted(RANKING, period)
  const top = rows[0]?.[period] ?? 1
  return (
    <div className="wrap page">
      <PageHead title="Ranking">Who showed up most. Nicknames only, and only for members who opted in.</PageHead>
      <div className="ranking__bar">
        <div className="seg" role="group" aria-label="Period">
          {PERIODS.map((p) => (
            <button key={p.id} type="button" aria-pressed={period === p.id} onClick={() => setPeriod(p.id)}>
              {p.label}
            </button>
          ))}
        </div>
        <p className="note">
          <Info size={20} strokeWidth={2} aria-hidden="true" />
          <span>Guests and external people are not ranked. Members join the ranking with their consent and can leave it any time.</span>
        </p>
      </div>
      <div className="ranking">
        <section className="card" aria-labelledby="rank-h">
          <h2 id="rank-h">Members</h2>
          <div className="bars__head" aria-hidden="true">
            <span />
            <span>Nickname</span>
            <span />
            <span>Visits</span>
          </div>
          <ol className="bars">
            {rows.map((r, i) => (
              <li key={r.pseudonym} className={r[period] === top ? 'bars__row bars__row--top' : 'bars__row'}>
                <span className="bars__rank">{i + 1}</span>
                <span className="pseudo">{r.pseudonym}</span>
                <span className="bars__track" aria-hidden="true">
                  <span className="bars__fill" style={{ width: `${(r[period] / top) * 100}%` }} />
                </span>
                <span className="bars__val">
                  {r[period]}
                  <span className="sr-only"> visits</span>
                </span>
              </li>
            ))}
          </ol>
        </section>
        <div className="ranking__side">
          <VisitList title="Guests" rows={GUEST_VISITS} period={period} />
          <VisitList title="External" rows={EXTERNAL_VISITS} period={period} />
        </div>
      </div>
    </div>
  )
}
