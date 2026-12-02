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
export type Role = 'member' | 'guest' | 'external'

export const ROLES: readonly Role[] = ['member', 'guest', 'external']
export const ROLE_LABELS: Record<Role, string> = { member: 'Members', guest: 'Guests', external: 'External' }

export const GROUPS = ['KIK', 'AKI', 'APR', 'AWM', 'WIN'] as const
export type Group = (typeof GROUPS)[number]

export const LANGUAGES = ['de', 'en', 'zh'] as const
export type Language = (typeof LANGUAGES)[number]

export interface Person {
  pseudonym: string
  role: Role
}

export type Via = 'face' | 'manual'

export interface Meeting {
  id: string
  date: string
  time: string
  title: string
  detail: string
  signedUp: number
  /** Hours the 24 hour sign-up window of this date is still open when the page loads. */
  signupHours: number
}

export interface RankRow {
  pseudonym: string
  week: number
  semester: number
}

export interface Point {
  label: string
  value: number
}

export interface Bin {
  from: number
  to: number
  count: number
}
