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
import { useEffect, useState } from 'react'

export const ROUTE_IDS = ['home', 'checkin', 'dates', 'ranking', 'dashboard'] as const
export type RouteId = (typeof ROUTE_IDS)[number]

/** "#/checkin" gives "checkin". Anything unknown falls back to home. Hashes without a slash (anchors) are ignored. */
export function parseHash(hash: string): RouteId {
  const id = hash.startsWith('#/') ? hash.slice(2).split(/[/?]/)[0] : ''
  return (ROUTE_IDS as readonly string[]).includes(id ?? '') ? (id as RouteId) : 'home'
}

export function useHashRoute(): RouteId {
  const [route, setRoute] = useState<RouteId>(() => parseHash(window.location.hash))
  useEffect(() => {
    const on = () => setRoute(parseHash(window.location.hash))
    window.addEventListener('hashchange', on)
    return () => window.removeEventListener('hashchange', on)
  }, [])
  return route
}
