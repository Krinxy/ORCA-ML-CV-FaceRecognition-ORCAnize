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
import { useCallback, useReducer } from 'react'
import { CHECKED_IN_SEED, PEOPLE, RESERVED_SEED } from './data'
import type { Person, Via } from './types'

export type Answer = 'yes' | 'no' | 'unregistered'

export type LogEntry =
  | { kind: 'checkin'; pseudonym: string; via: Via }
  | { kind: 'feedback'; pseudonym: string; answer: Answer }
  | { kind: 'created'; pseudonym: string; ranking: boolean }
  | { kind: 'signup'; pseudonym: string; meetingId: string }

/** No list of who is at the door: an anonymous count, and the set needed to block a second check-in on the same day. */
export interface LogState {
  people: Person[]
  /** Nicknames reserved by a sign-up that are not registered people (yet). */
  reserved: string[]
  checkedIn: string[]
  /** meeting id to the nicknames signed up in this session. */
  signups: Record<string, string[]>
  log: LogEntry[]
}

export type Action =
  | { type: 'checkin'; pseudonym: string; via: Via }
  | { type: 'feedback'; pseudonym: string; answer: Answer }
  | { type: 'created'; pseudonym: string; ranking: boolean }
  | { type: 'signup'; meetingId: string; pseudonym: string }
  | { type: 'cancel'; meetingId: string; pseudonym: string }

export const initialLog = (): LogState => ({ people: PEOPLE, reserved: RESERVED_SEED, checkedIn: CHECKED_IN_SEED, signups: {}, log: [] })

/** A nickname is taken when a person has it or a sign-up reserved it. */
export const isTaken = (state: LogState, nickname: string): boolean =>
  state.people.some((p) => p.pseudonym === nickname) || state.reserved.includes(nickname)

/** A free nickname close to the one the person typed, for the "Try ..." hint. */
export function suggestNickname(state: LogState, nickname: string): string {
  const base = nickname.slice(0, 10)
  for (let i = 2; i < 100; i++) if (!isTaken(state, `${base}${i}`)) return `${base}${i}`
  return `${base}x`
}

export const alreadySignedUp = (state: LogState, meetingId: string, nickname: string): boolean =>
  (state.signups[meetingId] ?? []).includes(nickname)

export function logReducer(state: LogState, action: Action): LogState {
  switch (action.type) {
    case 'checkin':
      if (state.checkedIn.includes(action.pseudonym)) return state
      return {
        ...state,
        checkedIn: [...state.checkedIn, action.pseudonym],
        log: [{ kind: 'checkin', pseudonym: action.pseudonym, via: action.via }, ...state.log],
      }
    case 'feedback':
      return { ...state, log: [{ kind: 'feedback', pseudonym: action.pseudonym, answer: action.answer }, ...state.log] }
    case 'created':
      return {
        ...state,
        people: [...state.people, { pseudonym: action.pseudonym, role: 'member' }],
        log: [{ kind: 'created', pseudonym: action.pseudonym, ranking: action.ranking }, ...state.log],
      }
    case 'signup':
      if (alreadySignedUp(state, action.meetingId, action.pseudonym)) return state
      return {
        ...state,
        // Signing up with a free nickname reserves it.
        reserved: isTaken(state, action.pseudonym) ? state.reserved : [...state.reserved, action.pseudonym],
        signups: { ...state.signups, [action.meetingId]: [...(state.signups[action.meetingId] ?? []), action.pseudonym] },
        log: [{ kind: 'signup', pseudonym: action.pseudonym, meetingId: action.meetingId }, ...state.log],
      }
    case 'cancel':
      return {
        ...state,
        signups: { ...state.signups, [action.meetingId]: (state.signups[action.meetingId] ?? []).filter((n) => n !== action.pseudonym) },
      }
  }
}

/** The mock "backend": nothing leaves the browser. */
export function useMockLog() {
  const [state, dispatch] = useReducer(logReducer, undefined, initialLog)
  const checkIn = useCallback(
    (person: Person, via: Via): boolean => {
      if (state.checkedIn.includes(person.pseudonym)) return false
      dispatch({ type: 'checkin', pseudonym: person.pseudonym, via })
      return true
    },
    [state.checkedIn],
  )
  const feedback = useCallback((pseudonym: string, answer: Answer) => dispatch({ type: 'feedback', pseudonym, answer }), [])
  const create = useCallback((pseudonym: string, ranking: boolean) => dispatch({ type: 'created', pseudonym, ranking }), [])
  const signUp = useCallback((meetingId: string, pseudonym: string) => dispatch({ type: 'signup', meetingId, pseudonym }), [])
  const cancel = useCallback((meetingId: string, pseudonym: string) => dispatch({ type: 'cancel', meetingId, pseudonym }), [])
  return { state, checkIn, feedback, create, signUp, cancel }
}

export function describe(entry: LogEntry): string {
  switch (entry.kind) {
    case 'checkin':
      return `${entry.pseudonym} checked in (${entry.via})`
    case 'feedback':
      return `${entry.pseudonym}: ${entry.answer === 'yes' ? 'confirmed' : entry.answer === 'no' ? 'rejected' : 'not registered yet'}`
    case 'created':
      return `${entry.pseudonym} created${entry.ranking ? ', ranking on' : ''}`
    case 'signup':
      return `${entry.pseudonym} signed up for ${entry.meetingId}`
  }
}

