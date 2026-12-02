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
import { Search } from 'lucide-react'
import { useId, useState } from 'react'
import { RoleList } from '../components/RoleList'
import type { Person } from '../mock/types'

interface Props {
  people: Person[]
  checkedIn: Set<string>
  onConfirm: (person: Person) => void
}

export function PseudonymPicker({ people, checkedIn, onConfirm }: Props) {
  const [query, setQuery] = useState('')
  const [selected, setSelected] = useState<string | null>(null)
  const id = useId()
  const q = query.trim().toLowerCase()
  const shown = people.filter((p) => p.pseudonym.includes(q))
  const chosen = people.find((p) => p.pseudonym === selected)

  return (
    <div className="picker">
      <div className="field">
        <label htmlFor={`${id}-q`}>Search nickname</label>
        <div className="searchbox">
          <Search size={20} strokeWidth={2} aria-hidden="true" />
          <input id={`${id}-q`} type="search" value={query} autoComplete="off" onChange={(e) => setQuery(e.target.value)} />
        </div>
      </div>
      <p className="small mute" role="status">
        {shown.length === 0 ? 'No nickname found. Try the New tab.' : `${shown.length} nicknames`}
      </p>
      <div role="radiogroup" aria-label="Nickname" className="picker__list">
        <RoleList
          items={shown}
          render={(p) => (
            <li key={p.pseudonym}>
              <label className="pick">
                <input type="radio" name="pseudonym" value={p.pseudonym} checked={selected === p.pseudonym}
                  onChange={() => setSelected(p.pseudonym)} />
                <span className="pseudo">{p.pseudonym}</span>
                {checkedIn.has(p.pseudonym) && <span className="chip">Checked in</span>}
              </label>
            </li>
          )}
        />
      </div>
      <div className="form-actions">
        <button type="button" className="btn btn--primary btn--big" disabled={!chosen} onClick={() => chosen && onConfirm(chosen)}>
          Check in
        </button>
      </div>
    </div>
  )
}
