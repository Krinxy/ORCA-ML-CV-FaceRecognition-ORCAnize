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
import { MEETINGS, MOCK_NO_MEETING_DAY, MOCK_TODAY } from './data'
import type { Meeting } from './types'

/** Check-in is open only on meeting days. `simulateMeetingDay` is the mock switch. */
export function today(simulateMeetingDay: boolean): string {
  return simulateMeetingDay ? MOCK_TODAY : MOCK_NO_MEETING_DAY
}

export const isMeetingDay = (iso: string): boolean => MEETINGS.some((m) => m.date === iso)

/** The first meeting today or later. */
export const nextMeeting = (iso: string): Meeting | undefined => MEETINGS.find((m) => m.date >= iso)

const HOUR = 3600000
const BASE = Date.now()

/** Every date has a sign-up window of 24 hours. This is how long it stays open, counted down in real time. */
export const signupLeft = (meeting: Meeting, now: number): number => Math.max(0, BASE + meeting.signupHours * HOUR - now)

/** "Open for 23 h", "Open for 45 min" or "Closed" */
export function windowLabel(ms: number): string {
  if (ms <= 0) return 'Closed'
  return ms >= HOUR - 1 ? `Open for ${Math.ceil(ms / HOUR)} h` : `Open for ${Math.ceil(ms / 60000)} min`
}
