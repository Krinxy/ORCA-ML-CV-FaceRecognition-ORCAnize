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
import { Info } from 'lucide-react'
import { useState } from 'react'
import { Segmented } from '../components/Segmented'
import { EXTERNAL_VISITS, GUEST_VISITS, MOCK_TODAY, RANKING } from '../mock/data'
import { isoWeek } from '../mock/format'
import type { RankRow } from '../mock/types'

type Period = 'week' | 'semester'

const sorted = (rows: RankRow[], p: Period) => [...rows].sort((a, b) => b[p] - a[p] || a.pseudonym.localeCompare(b.pseudonym))
const visits = (n: number) => `${n} ${n === 1 ? 'visit' : 'visits'}`

function VisitList({ title, rows, period }: { title: string; rows: RankRow[]; period: Period }) {
  return (
    <section className="card" aria-label={title}>
      <h3>{title}</h3>
      <ul className="plain">
        {sorted(rows, period).map((r) => (
          <li key={r.pseudonym}>
            <span className="pseudo">{r.pseudonym}</span>
            <span>{visits(r[period])}</span>
          </li>
        ))}
      </ul>
    </section>
  )
}

/** Leaderboard of nicknames per calendar week (KW) or semester. Guests and external people are listed separately, never ranked. */
export function RankingPanel() {
  const [period, setPeriod] = useState<Period>('week')
  const rows = sorted(RANKING, period)
  const top = rows[0]?.[period] ?? 1
  return (
    <div className="ranking">
      <div className="ranking__head">
        <h2 id="rank-h">Ranking</h2>
        <Segmented label="Period" value={period} onChange={setPeriod}
          items={[{ id: 'week', label: `KW ${isoWeek(MOCK_TODAY)}` }, { id: 'semester', label: 'Semester' }]} />
      </div>
      <section className="card" aria-label="Members">
        <h3>Members</h3>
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
      <div className="ranking__pair">
        <VisitList title="Guests" rows={GUEST_VISITS} period={period} />
        <VisitList title="External" rows={EXTERNAL_VISITS} period={period} />
      </div>
      <p className="note">
        <Info size={20} strokeWidth={2} aria-hidden="true" />
        <span>Only members who opted in appear here. Guests and external people are not ranked. You can leave the ranking any time.</span>
      </p>
    </div>
  )
}
