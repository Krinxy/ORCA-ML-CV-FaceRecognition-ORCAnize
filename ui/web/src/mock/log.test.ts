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
import { dayOf, formatDate, isoWeek, monthShort, percent, weekdayOf } from './format'
import { alreadySignedUp, describe as say, initialLog, isTaken, logReducer, suggestNickname, useMockLog, type LogEntry } from './log'

describe('logReducer', () => {
  it('counts a check-in once and blocks a second one the same day', () => {
    const base = initialLog()
    expect(base.checkedIn).toHaveLength(5)
    const once = logReducer(base, { type: 'checkin', pseudonym: 'c4d2', via: 'manual' })
    expect(once.checkedIn).toHaveLength(6)
    expect(logReducer(once, { type: 'checkin', pseudonym: 'c4d2', via: 'face' })).toBe(once)
    expect(logReducer(base, { type: 'checkin', pseudonym: 'k7m2', via: 'face' })).toBe(base)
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
    expect(say({ kind: 'signup', pseudonym: 'x', meetingId: 'm1' })).toBe('x signed up for m1')
  })

  it('reserves a free nickname when someone signs up, once per date', () => {
    const base = initialLog()
    expect(isTaken(base, 'fresh')).toBe(false)
    const once = logReducer(base, { type: 'signup', meetingId: 'm1', pseudonym: 'fresh' })
    expect(isTaken(once, 'fresh')).toBe(true)
    expect(alreadySignedUp(once, 'm1', 'fresh')).toBe(true)
    expect(logReducer(once, { type: 'signup', meetingId: 'm1', pseudonym: 'fresh' })).toBe(once)
    const other = logReducer(once, { type: 'signup', meetingId: 'm2', pseudonym: 'fresh' })
    expect(alreadySignedUp(other, 'm2', 'fresh')).toBe(true)
    expect(logReducer(other, { type: 'cancel', meetingId: 'm2', pseudonym: 'fresh' }).signups.m2).toEqual([])
  })

  it('treats registered people, reserved seeds and sign-ups as taken and suggests a free one', () => {
    const state = initialLog()
    expect(isTaken(state, 'a3f9')).toBe(true)
    expect(isTaken(state, 'pixel')).toBe(true)
    expect(suggestNickname(state, 'a3f9')).toBe('a3f92')
    const next = logReducer(state, { type: 'signup', meetingId: 'm1', pseudonym: 'a3f92' })
    expect(suggestNickname(next, 'a3f9')).toBe('a3f93')
  })

  it('keeps a signing-up member as is, no new reservation', () => {
    const state = logReducer(initialLog(), { type: 'signup', meetingId: 'm1', pseudonym: 'a3f9' })
    expect(state.reserved).toEqual(initialLog().reserved)
  })
})

describe('useMockLog', () => {
  it('wires the actions to the reducer', () => {
    const { result } = renderHook(() => useMockLog())
    let ok = false
    act(() => void (ok = result.current.checkIn({ pseudonym: 'z8r7', role: 'member' }, 'face')))
    expect(ok).toBe(true)
    expect(result.current.checkIn({ pseudonym: 'z8r7', role: 'member' }, 'face')).toBe(false)
    act(() => result.current.feedback('z8r7', 'yes'))
    act(() => result.current.create('fresh', false))
    act(() => result.current.signUp('m1', 'zed'))
    act(() => result.current.cancel('m1', 'zed'))
    expect(result.current.state.checkedIn).toHaveLength(6)
    expect(result.current.state.log).toHaveLength(4)
  })
})

describe('format', () => {
  it('formats dates the ORCA way', () => {
    expect(formatDate('2026-03-12')).toBe('Thu, 12 March')
    expect(dayOf('2026-03-12')).toBe(12)
    expect(monthShort('2026-03-12')).toBe('Mar')
    expect(weekdayOf('2026-03-12')).toBe('Thu')
  })

  it('knows the ISO calendar week (KW)', () => {
    expect(isoWeek('2026-03-12')).toBe(11)
    expect(isoWeek('2026-03-17')).toBe(12)
    expect(isoWeek('2026-01-01')).toBe(1)
    expect(isoWeek('2025-12-29')).toBe(1)
    expect(isoWeek('2026-01-04')).toBe(1)
    expect(isoWeek('2026-01-05')).toBe(2)
  })

  it('formats percent', () => {
    expect(percent(0.934)).toBe('93.4 %')
  })
})
