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
import { act, renderHook } from '@testing-library/react'
import { describe, expect, it } from 'vitest'
import { dayOf, formatClock, formatDate, monthShort, percent, weekdayOf } from './format'
import { describe as say, initialLog, logReducer, useMockLog, type LogEntry } from './log'

describe('logReducer', () => {
  it('adds a check-in once and ignores duplicates', () => {
    const base = initialLog()
    const once = logReducer(base, { type: 'checkin', pseudonym: 'c4d2', role: 'member', via: 'manual', time: '6:30 pm' })
    expect(once.checkins[0]).toMatchObject({ pseudonym: 'c4d2', via: 'manual' })
    expect(logReducer(once, { type: 'checkin', pseudonym: 'c4d2', role: 'member', via: 'face', time: '6:31 pm' })).toBe(once)
  })

  it('records feedback in the mock log', () => {
    const next = logReducer(initialLog(), { type: 'feedback', pseudonym: 'a3f9', answer: 'no' })
    expect(next.log[0]).toEqual({ kind: 'feedback', pseudonym: 'a3f9', answer: 'no' })
    expect(say(next.log[0] as LogEntry)).toBe('a3f9: rejected')
  })

  it('creates a member and describes every entry kind', () => {
    const next = logReducer(initialLog(), { type: 'created', pseudonym: 'neo7', ranking: true })
    expect(next.people.at(-1)).toEqual({ pseudonym: 'neo7', role: 'member' })
    expect(say(next.log[0] as LogEntry)).toBe('neo7 created, ranking on')
    expect(say({ kind: 'created', pseudonym: 'x', ranking: false })).toBe('x created')
    expect(say({ kind: 'checkin', pseudonym: 'x', via: 'face' })).toBe('x checked in (face)')
    expect(say({ kind: 'feedback', pseudonym: 'x', answer: 'yes' })).toBe('x: confirmed')
    expect(say({ kind: 'feedback', pseudonym: 'x', answer: 'unregistered' })).toBe('x: not registered yet')
  })
})

describe('useMockLog', () => {
  it('wires the actions to the reducer', () => {
    const { result } = renderHook(() => useMockLog())
    act(() => result.current.checkIn({ pseudonym: 'z8r7', role: 'member' }, 'face'))
    act(() => result.current.feedback('z8r7', 'yes'))
    act(() => result.current.create('fresh', false))
    expect(result.current.state.checkins[0]?.pseudonym).toBe('z8r7')
    expect(result.current.state.log).toHaveLength(3)
  })
})

describe('format', () => {
  it('formats dates the ORCA way', () => {
    expect(formatDate('2026-03-12')).toBe('Thu, 12 March')
    expect(dayOf('2026-03-12')).toBe(12)
    expect(monthShort('2026-03-12')).toBe('Mar')
    expect(weekdayOf('2026-03-12')).toBe('Thu')
  })

  it('formats clock and percent', () => {
    expect(formatClock(new Date(2026, 2, 12, 18, 5))).toBe('6:05 pm')
    expect(formatClock(new Date(2026, 2, 12, 0, 0))).toBe('12:00 am')
    expect(percent(0.934)).toBe('93.4 %')
  })
})
