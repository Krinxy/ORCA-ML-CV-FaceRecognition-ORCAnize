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
import { useEffect } from 'react'
import { PageHead } from '../components/PageHead'
import { MeetingList } from './MeetingList'
import { RankingPanel } from './RankingPanel'

/** Dates and ranking on one page. The old #/ranking link opens this page scrolled to the ranking. */
export function DatesPage() {
  useEffect(() => {
    if (window.location.hash === '#/ranking') document.getElementById('ranking')?.scrollIntoView?.()
  }, [])
  return (
    <div className="wrap page">
      <PageHead title="Dates and ranking" />
      <div className="dates">
        <section className="dates__main" aria-labelledby="dates-h">
          <div className="dates__head">
            <h2 id="dates-h">Meetings</h2>
          </div>
          <MeetingList />
        </section>
        <section id="ranking" className="dates__rank" aria-label="Ranking">
          <RankingPanel />
        </section>
      </div>
    </div>
  )
}
