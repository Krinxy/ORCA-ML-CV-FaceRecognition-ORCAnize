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
import { PEOPLE, RECENT_SEED } from './data'
import { formatClock } from './format'
import type { CheckIn, Person, Role } from './types'

export type Answer = 'yes' | 'no' | 'unregistered'

export type LogEntry =
  | { kind: 'checkin'; pseudonym: string; via: CheckIn['via'] }
  | { kind: 'feedback'; pseudonym: string; answer: Answer }
  | { kind: 'created'; pseudonym: string; ranking: boolean }

export interface LogState {
  checkins: CheckIn[]
  people: Person[]
  log: LogEntry[]
}

export type Action =
  | { type: 'checkin'; pseudonym: string; role: Role; via: CheckIn['via']; time: string }
  | { type: 'feedback'; pseudonym: string; answer: Answer }
  | { type: 'created'; pseudonym: string; ranking: boolean }

export const initialLog = (): LogState => ({ checkins: RECENT_SEED, people: PEOPLE, log: [] })

export function logReducer(state: LogState, action: Action): LogState {
  switch (action.type) {
    case 'checkin':
      if (state.checkins.some((c) => c.pseudonym === action.pseudonym)) return state
      return {
        ...state,
        checkins: [{ pseudonym: action.pseudonym, role: action.role, time: action.time, via: action.via }, ...state.checkins],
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
  }
}

/** The mock "backend": nothing leaves the browser. */
export function useMockLog() {
  const [state, dispatch] = useReducer(logReducer, undefined, initialLog)
  const checkIn = useCallback(
    (person: Person, via: CheckIn['via']) => dispatch({ type: 'checkin', pseudonym: person.pseudonym, role: person.role, via, time: formatClock(new Date()) }),
    [],
  )
  const feedback = useCallback((pseudonym: string, answer: Answer) => dispatch({ type: 'feedback', pseudonym, answer }), [])
  const create = useCallback((pseudonym: string, ranking: boolean) => dispatch({ type: 'created', pseudonym, ranking }), [])
  return { state, checkIn, feedback, create }
}

export function describe(entry: LogEntry): string {
  switch (entry.kind) {
    case 'checkin':
      return `${entry.pseudonym} checked in (${entry.via})`
    case 'feedback':
      return `${entry.pseudonym}: ${entry.answer === 'yes' ? 'confirmed' : entry.answer === 'no' ? 'rejected' : 'not registered yet'}`
    case 'created':
      return `${entry.pseudonym} created${entry.ranking ? ', ranking on' : ''}`
  }
}
