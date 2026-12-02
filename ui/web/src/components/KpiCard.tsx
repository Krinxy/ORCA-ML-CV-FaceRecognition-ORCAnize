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
import { ArrowDown, ArrowUp, Minus } from 'lucide-react'
import { Sparkline } from '../charts/Sparkline'
import type { Kpi } from '../mock/stats'

const ICON = { up: ArrowUp, down: ArrowDown, flat: Minus }

/** KPI card: label, value, delta with a direction arrow, and a small trend. Equal height with its siblings. */
export function KpiCard({ kpi, variant = 'plain' }: { kpi: Kpi; variant?: 'plain' | 'petrol' }) {
  const Arrow = ICON[kpi.delta.dir]
  return (
    <article className={`kpi card${variant === 'petrol' ? ' card--petrol' : ''}`} aria-label={kpi.label}>
      <p className="kpi__label">{kpi.label}</p>
      <div className="kpi__main">
        <p className="kpi__value">{kpi.value}</p>
        <Sparkline values={kpi.spark} label={`Trend of ${kpi.label.toLowerCase()}`} />
      </div>
      <p className="kpi__delta">
        <Arrow size={16} strokeWidth={2.5} aria-hidden="true" />
        {kpi.delta.text}
      </p>
    </article>
  )
}
