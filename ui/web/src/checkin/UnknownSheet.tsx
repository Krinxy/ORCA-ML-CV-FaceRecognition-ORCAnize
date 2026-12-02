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
import { Sheet } from '../components/Sheet'
import { CreateForm, type NewMember } from './CreateForm'
import { QrPlaceholder } from './QrPlaceholder'

interface Props {
  isTaken: (nickname: string) => boolean
  suggest: (nickname: string) => string
  onCreate: (member: NewMember) => void
  onClose: () => void
}

export function UnknownSheet({ isTaken, suggest, onCreate, onClose }: Props) {
  return (
    <Sheet title="New here? Pick your nickname" onClose={onClose} wide>
      <div className="unknown">
        <CreateForm idPrefix="u" isTaken={isTaken} suggest={suggest} onSubmit={onCreate} />
        <QrPlaceholder />
      </div>
    </Sheet>
  )
}
