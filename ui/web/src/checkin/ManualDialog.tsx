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
import { useRef, useState, type KeyboardEvent } from 'react'
import { Sheet } from '../components/Sheet'
import type { Person } from '../mock/types'
import { CreateForm, type NewMember } from './CreateForm'
import { PseudonymPicker } from './PseudonymPicker'

type Tab = 'pseudonym' | 'new'
const TABS: { id: Tab; label: string }[] = [
  { id: 'pseudonym', label: 'Nickname' },
  { id: 'new', label: 'New' },
]

interface Props {
  people: Person[]
  checkedIn: Set<string>
  onCheckIn: (person: Person) => void
  onCreate: (member: NewMember) => void
  onClose: () => void
}

export function ManualDialog({ people, checkedIn, onCheckIn, onCreate, onClose }: Props) {
  const [tab, setTab] = useState<Tab>('pseudonym')
  const refs = useRef<Record<Tab, HTMLButtonElement | null>>({ pseudonym: null, new: null })

  const onKey = (e: KeyboardEvent) => {
    if (e.key !== 'ArrowRight' && e.key !== 'ArrowLeft') return
    const next: Tab = tab === 'pseudonym' ? 'new' : 'pseudonym'
    setTab(next)
    refs.current[next]?.focus()
  }

  return (
    <Sheet title="Manual check-in" onClose={onClose} variant="dialog" wide>
      <div className="tabs" role="tablist" aria-label="Check-in type">
        {TABS.map((t) => (
          <button key={t.id} ref={(el) => { refs.current[t.id] = el }} type="button" role="tab" id={`mt-${t.id}`} aria-selected={tab === t.id}
            aria-controls={`mp-${t.id}`} tabIndex={tab === t.id ? 0 : -1} onClick={() => setTab(t.id)} onKeyDown={onKey}>
            {t.label}
          </button>
        ))}
      </div>
      <div role="tabpanel" id={`mp-${tab}`} aria-labelledby={`mt-${tab}`} className="tabpanel">
        {tab === 'pseudonym' ? (
          <PseudonymPicker people={people} checkedIn={checkedIn} onConfirm={onCheckIn} />
        ) : (
          <CreateForm idPrefix="m" people={people} onSubmit={onCreate} />
        )}
      </div>
    </Sheet>
  )
}
