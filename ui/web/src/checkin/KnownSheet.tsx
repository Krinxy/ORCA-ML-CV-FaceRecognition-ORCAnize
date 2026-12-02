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
import type { Answer } from '../mock/log'

interface Props {
  pseudonym: string
  similarity?: number
  onAnswer: (answer: Answer) => void
  onClose: () => void
}

export function KnownSheet({ pseudonym, similarity, onAnswer, onClose }: Props) {
  return (
    <Sheet title={`Is that you, ${pseudonym}?`} onClose={onClose}>
      <p className="mute">
        The camera matched you to this nickname{similarity ? ` with ${Math.round(similarity * 100)} % similarity` : ''}. Your answer helps us tune
        the model.
      </p>
      <div className="answers">
        <button type="button" className="btn btn--primary btn--big" onClick={() => onAnswer('yes')}>
          Yes
        </button>
        <button type="button" className="btn btn--ghost btn--big" onClick={() => onAnswer('no')}>
          No
        </button>
        <button type="button" className="btn btn--ghost btn--big" onClick={() => onAnswer('unregistered')}>
          Not registered yet
        </button>
      </div>
    </Sheet>
  )
}
