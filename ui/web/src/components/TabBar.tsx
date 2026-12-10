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
import { CalendarDays, ChartColumn, House, ScanFace, type LucideIcon } from 'lucide-react'
import type { RouteId } from '../useHashRoute'
import { asset } from '../asset'
import { DesktopControlStrip } from './DesktopControlStrip'

interface Tab {
  id: RouteId
  label: string
  Icon: LucideIcon
}

export const TABS: Tab[] = [
  { id: 'home', label: 'Home', Icon: House },
  { id: 'checkin', label: 'Check-in', Icon: ScanFace },
  { id: 'dates', label: 'Dates', Icon: CalendarDays },
  { id: 'dashboard', label: 'Dashboard', Icon: ChartColumn },
]

export function TabBar({ route }: { route: RouteId }) {
  return (
    <header className="tabbar on-navy">
      <div className="tabbar__in">
        <a className="tabbar__logo" href="#/home" aria-label="Orcanize home">
          <img src={asset('brand/orca-signet-light.png')} width={36} height={36} alt="" />
        </a>
        <nav aria-label="Main menu">
          <ul>
            {TABS.map(({ id, label, Icon }) => (
              <li key={id}>
                <a href={`#/${id}`} aria-current={route === id ? 'page' : undefined}>
                  <Icon size={22} strokeWidth={2} aria-hidden="true" />
                  <span>{label}</span>
                </a>
              </li>
            ))}
          </ul>
        </nav>
        <DesktopControlStrip />
      </div>
    </header>
  )
}
