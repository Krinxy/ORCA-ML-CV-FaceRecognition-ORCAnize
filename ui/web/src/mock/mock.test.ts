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
import { describe, expect, it } from 'vitest'
import { MEETINGS, MOCK_TODAY } from './data'
import { isoWeek } from './format'
import { isMeetingDay, nextMeeting, signupLeft, today, windowLabel } from './meetings'
import { GROUP_OPTIONS, PERIOD_OPTIONS, getStats } from './stats'

describe('meetings', () => {
  it('has at most two meetings per calendar week', () => {
    const perWeek = new Map<number, number>()
    for (const m of MEETINGS) perWeek.set(isoWeek(m.date), (perWeek.get(isoWeek(m.date)) ?? 0) + 1)
    expect(Math.max(...perWeek.values())).toBeLessThanOrEqual(2)
    expect(perWeek.size).toBeGreaterThan(2)
  })

  it('opens check-in only on meeting days and can simulate a day without a meeting', () => {
    expect(isMeetingDay(today(true))).toBe(true)
    expect(today(true)).toBe(MOCK_TODAY)
    expect(isMeetingDay(today(false))).toBe(false)
    expect(nextMeeting(today(false))?.date).toBe(MOCK_TODAY)
    expect(nextMeeting(today(true))?.date).toBe(MOCK_TODAY)
    expect(nextMeeting('2030-01-01')).toBeUndefined()
  })

  it('counts the 24 hour sign-up window down', () => {
    const first = MEETINGS[0]
    if (!first) throw new Error('no meetings')
    expect(windowLabel(signupLeft(first, Date.now()))).toBe('Open for 23 h')
    expect(windowLabel(0)).toBe('Closed')
    expect(windowLabel(30 * 60000)).toBe('Open for 30 min')
    expect(signupLeft(first, Date.now() + 48 * 3600000)).toBe(0)
  })
})

describe('getStats', () => {
  it('slices the weeks by period', () => {
    for (const weeks of PERIOD_OPTIONS) {
      const s = getStats(weeks, 'all')
      expect(s.precision).toHaveLength(weeks)
      expect(s.weeks).toHaveLength(weeks)
      expect(s.lastKw).toBe(52)
      expect(s.firstKw).toBe(52 - weeks + 1)
      expect(s.weeks.every((w) => w.days.length >= 1 && w.days.length <= 2)).toBe(true)
    }
  })

  it('filters by group: smaller numbers, same shape', () => {
    const all = getStats(12, 'all')
    for (const g of GROUP_OPTIONS.filter((x) => x !== 'all')) {
      const s = getStats(12, g)
      expect(s.weeks.reduce((a, w) => a + w.value, 0)).toBeLessThan(all.weeks.reduce((a, w) => a + w.value, 0))
      expect(s.kpis).toHaveLength(4)
      expect(s.bins).toHaveLength(all.bins.length)
      expect(s.confirmed + s.rejected).toBe(s.weeks.reduce((a, w) => a + w.value, 0))
    }
  })

  it('derives KPIs with a direction and a sparkline', () => {
    const k = getStats(8, 'all').kpis
    expect(k.map((x) => x.id)).toEqual(['median', 'checkins', 'precision', 'optin'])
    expect(k.every((x) => x.spark.length === 8)).toBe(true)
    expect(k[0]?.delta.dir).toBe('down')
    expect(k[2]?.delta.dir).toBe('up')
    expect(k[0]?.delta.text).toContain('since KW 45')
  })
})
