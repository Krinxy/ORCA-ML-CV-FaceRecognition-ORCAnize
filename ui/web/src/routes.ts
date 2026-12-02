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
import type { ComponentType } from 'react'
import { CheckinPage } from './checkin/CheckinPage'
import { DashboardPage } from './pages/DashboardPage'
import { DatesPage } from './pages/DatesPage'
import { HomePage } from './pages/HomePage'
import { RankingPage } from './pages/RankingPage'
import type { RouteId } from './useHashRoute'

/** Route registry: one entry per tab, no if-chains. */
export const ROUTES: Record<RouteId, ComponentType> = {
  home: HomePage,
  checkin: CheckinPage,
  dates: DatesPage,
  ranking: RankingPage,
  dashboard: DashboardPage,
}
