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
import { CalendarX } from 'lucide-react'
import { LinkButton } from '../components/LinkButton'
import { formatDate } from '../mock/format'
import type { Meeting } from '../mock/types'

/** Shown instead of the camera boxes on days without a meeting. */
export function ClosedCard({ next }: { next?: Meeting }) {
  return (
    <section className="closed on-light" aria-labelledby="closed-h">
      <CalendarX size={32} strokeWidth={2} aria-hidden="true" />
      <h2 id="closed-h">Check-in opens on meeting days</h2>
      {next && (
        <p>
          Next date: {formatDate(next.date)}, {next.time}
        </p>
      )}
      <LinkButton href="#/dates" variant="secondary">
        See dates
      </LinkButton>
    </section>
  )
}
