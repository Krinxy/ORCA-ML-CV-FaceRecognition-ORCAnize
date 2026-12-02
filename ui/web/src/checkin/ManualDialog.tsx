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
import { useState } from 'react'
import { Segmented } from '../components/Segmented'
import { Sheet } from '../components/Sheet'
import type { Person } from '../mock/types'
import { CreateForm, type NewMember } from './CreateForm'
import { PseudonymPicker } from './PseudonymPicker'

type Tab = 'pseudonym' | 'new'

interface Props {
  people: Person[]
  isTaken: (nickname: string) => boolean
  suggest: (nickname: string) => string
  onCheckIn: (person: Person) => void
  onCreate: (member: NewMember) => void
  onClose: () => void
}

export function ManualDialog({ people, isTaken, suggest, onCheckIn, onCreate, onClose }: Props) {
  const [tab, setTab] = useState<Tab>('pseudonym')
  return (
    <Sheet title="Manual check-in" onClose={onClose} variant="dialog" wide>
      <Segmented tabs label="Check-in type" value={tab} onChange={setTab} panelId="mp"
        items={[{ id: 'pseudonym', label: 'Nickname' }, { id: 'new', label: 'New' }]} />
      <div role="tabpanel" id="mp" className="tabpanel">
        {tab === 'pseudonym' ? (
          <PseudonymPicker people={people} onConfirm={onCheckIn} />
        ) : (
          <CreateForm idPrefix="m" isTaken={isTaken} suggest={suggest} onSubmit={onCreate} />
        )}
      </div>
    </Sheet>
  )
}
