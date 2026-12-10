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
import { Button } from '../components/Button'
import { Sheet } from '../components/Sheet'

interface Props {
  pseudonym: string
  similarity?: number
  onConfirm: () => void
  onNotYou: () => void
  onClose: () => void
}

export function CandidateSheet({ pseudonym, similarity, onConfirm, onNotYou, onClose }: Props) {
  return (
    <Sheet title={`Is that you, ${pseudonym}?`} onClose={onClose}>
      <p className="mute">
        The closest match is {pseudonym}{similarity === undefined ? '' : ` with ${Math.round(similarity * 100)} % similarity`}.
        If this is not you, create your own profile.
      </p>
      <div className="answers">
        <Button size="lg" onClick={onConfirm}>
          Yes, that's me
        </Button>
        <Button size="lg" variant="ghost" onClick={onNotYou}>Not you? Create profile</Button>
      </div>
    </Sheet>
  )
}
