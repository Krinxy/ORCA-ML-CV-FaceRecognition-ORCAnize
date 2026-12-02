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
import type { Bin, CheckIn, Meeting, Person, Point, RankRow } from './types'

// All data here is invented. Pseudonyms only, no real names.
export const PEOPLE: Person[] = [
  ...['a3f9', 'b81c', 'c4d2', 'd09e', 'e7a1', 'f25b', 'h5j3', 'k7m2', 'm3p8', 'n6s4', 'q9x4', 't6w1', 'v2n5', 'z8r7'].map(
    (pseudonym): Person => ({ pseudonym, role: 'member' }),
  ),
  ...['g2x8', 'g7q1', 'g9d5'].map((pseudonym): Person => ({ pseudonym, role: 'guest' })),
  ...['x4c6', 'x8v2'].map((pseudonym): Person => ({ pseudonym, role: 'external' })),
]

export const RECENT_SEED: CheckIn[] = [
  { pseudonym: 'k7m2', role: 'member', time: '6:12 pm', via: 'face' },
  { pseudonym: 'b81c', role: 'member', time: '6:09 pm', via: 'face' },
  { pseudonym: 'g2x8', role: 'guest', time: '6:07 pm', via: 'manual' },
  { pseudonym: 'q9x4', role: 'member', time: '6:03 pm', via: 'face' },
  { pseudonym: 'x4c6', role: 'external', time: '6:01 pm', via: 'manual' },
]

export const MEETINGS: Meeting[] = [
  { id: 'm1', date: '2026-03-12', time: '6 pm', title: 'Soldering for beginners', detail: 'Your first board, start to finish.', signedUp: 9 },
  { id: 'm2', date: '2026-03-19', time: '6 pm', title: 'Reading sensors', detail: 'Two sensors, one microcontroller.', signedUp: 7 },
  { id: 'm3', date: '2026-03-26', time: '6 pm', title: 'Test run on the track', detail: 'The line follower drives its first lap.', signedUp: 12 },
  { id: 'm4', date: '2026-04-02', time: '6 pm', title: 'Open workshop', detail: 'Bring your own project.', signedUp: 5 },
]

export const RANKING: RankRow[] = [
  { pseudonym: 'k7m2', week: 4, semester: 22 },
  { pseudonym: 'a3f9', week: 4, semester: 21 },
  { pseudonym: 'b81c', week: 3, semester: 19 },
  { pseudonym: 'q9x4', week: 3, semester: 17 },
  { pseudonym: 'e7a1', week: 2, semester: 15 },
  { pseudonym: 'm3p8', week: 2, semester: 14 },
  { pseudonym: 'v2n5', week: 1, semester: 11 },
  { pseudonym: 'z8r7', week: 1, semester: 8 },
]

export const GUEST_VISITS: RankRow[] = [
  { pseudonym: 'g2x8', week: 2, semester: 4 },
  { pseudonym: 'g7q1', week: 1, semester: 2 },
  { pseudonym: 'g9d5', week: 1, semester: 1 },
]

export const EXTERNAL_VISITS: RankRow[] = [
  { pseudonym: 'x4c6', week: 1, semester: 3 },
  { pseudonym: 'x8v2', week: 0, semester: 1 },
]

export const PRECISION: Point[] = [
  ['W1', 0.881], ['W2', 0.894], ['W3', 0.902], ['W4', 0.899], ['W5', 0.913], ['W6', 0.918],
  ['W7', 0.925], ['W8', 0.921], ['W9', 0.93], ['W10', 0.928], ['W11', 0.931], ['W12', 0.934],
].map(([label, value]) => ({ label: String(label), value: Number(value) }))

// Similarity of confirmed matches in 20 bins from 0.60 to 1.00.
export const SIMILARITY: Bin[] = [1, 2, 3, 6, 9, 14, 22, 31, 40, 52, 61, 58, 44, 30, 18, 9, 4, 2, 1, 1].map((count, i) => ({
  from: Math.round((0.6 + i * 0.02) * 100) / 100,
  to: Math.round((0.62 + i * 0.02) * 100) / 100,
  count,
}))

export const CHECKINS_PER_DAY: Point[] = [
  ['Mon', 18], ['Tue', 12], ['Wed', 21], ['Thu', 38], ['Fri', 9], ['Sat', 14], ['Sun', 3],
].map(([label, value]) => ({ label: String(label), value: Number(value) }))

export const FEEDBACK = { confirmed: 412, rejected: 29 }
export const MEDIAN_MS = 620
export const OPT_IN = { in: 24, total: 31 }
