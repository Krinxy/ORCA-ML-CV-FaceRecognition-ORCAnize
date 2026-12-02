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
import type { ReactNode } from 'react'
import { ROLES, ROLE_LABELS, type Person } from '../mock/types'

interface Props<T extends Person> {
  items: T[]
  render: (item: T) => ReactNode
  /** Heading level wrapper is a plain element, the group label is its own list heading. */
  className?: string
}

/** Members, guests and external people are always listed separately. */
export function RoleList<T extends Person>({ items, render, className }: Props<T>) {
  return (
    <div className={className}>
      {ROLES.map((role) => {
        const group = items.filter((i) => i.role === role)
        if (group.length === 0) return null
        return (
          <section key={role} className="rolegroup" aria-label={`${ROLE_LABELS[role]}, ${group.length}`}>
            <h3 className="rolegroup__h">
              {ROLE_LABELS[role]} <span className="chip">{group.length}</span>
            </h3>
            <ul>{group.map((item) => render(item))}</ul>
          </section>
        )
      })}
    </div>
  )
}
