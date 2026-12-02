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
import { History, Maximize, Minimize } from 'lucide-react'

interface Props {
  recentOpen: boolean
  onRecent: () => void
  fullscreen: { supported: boolean; active: boolean; toggle: () => void }
}

/** Overlay buttons in the top right corner of the stage. */
export function StageActions({ recentOpen, onRecent, fullscreen }: Props) {
  return (
    <div className="stage__actions">
      <button type="button" className="chipbtn" onClick={onRecent} aria-expanded={recentOpen}>
        <History size={22} strokeWidth={2} aria-hidden="true" />
        <span className="chipbtn__text">Recent</span>
      </button>
      {fullscreen.supported && (
        <button type="button" className="chipbtn" onClick={fullscreen.toggle} aria-pressed={fullscreen.active}>
          {fullscreen.active ? <Minimize size={22} strokeWidth={2} aria-hidden="true" /> : <Maximize size={22} strokeWidth={2} aria-hidden="true" />}
          <span className="chipbtn__text">Fullscreen</span>
        </button>
      )}
    </div>
  )
}
