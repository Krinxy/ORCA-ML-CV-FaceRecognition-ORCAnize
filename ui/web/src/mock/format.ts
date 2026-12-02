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

/** ISO calendar week number (KW). */
export function isoWeek(iso: string): number {
  const d = new Date(`${iso}T00:00:00Z`)
  const day = d.getUTCDay() || 7
  d.setUTCDate(d.getUTCDate() + 4 - day)
  const yearStart = Date.UTC(d.getUTCFullYear(), 0, 1)
  return Math.ceil(((d.getTime() - yearStart) / 86400000 + 1) / 7)
}

export function percent(v: number, digits = 1): string {
  return `${(v * 100).toFixed(digits)} %`
}
