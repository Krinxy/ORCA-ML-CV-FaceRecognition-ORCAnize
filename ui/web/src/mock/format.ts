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
const DAYS = ['Sun', 'Mon', 'Tue', 'Wed', 'Thu', 'Fri', 'Sat']
const MONTHS = ['January', 'February', 'March', 'April', 'May', 'June', 'July', 'August', 'September', 'October', 'November', 'December']

function parts(iso: string) {
  const d = new Date(`${iso}T00:00:00Z`)
  return { weekday: DAYS[d.getUTCDay()] ?? '', day: d.getUTCDate(), month: MONTHS[d.getUTCMonth()] ?? '' }
}

/** "Thu, 12 March" */
export function formatDate(iso: string): string {
  const p = parts(iso)
  return `${p.weekday}, ${p.day} ${p.month}`
}

export function dayOf(iso: string): number {
  return parts(iso).day
}

export function monthShort(iso: string): string {
  return parts(iso).month.slice(0, 3)
}

export function weekdayOf(iso: string): string {
  return parts(iso).weekday
}

/** "6:42 pm" */
export function formatClock(d: Date): string {
  const h = d.getHours()
  const m = String(d.getMinutes()).padStart(2, '0')
  return `${h % 12 === 0 ? 12 : h % 12}:${m} ${h < 12 ? 'am' : 'pm'}`
}

export function percent(v: number, digits = 1): string {
  return `${(v * 100).toFixed(digits)} %`
}
