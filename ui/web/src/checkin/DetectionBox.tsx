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
import { CircleHelp, Check } from 'lucide-react'
import type { CSSProperties } from 'react'
import type { Detection } from '../mock/engine'

interface Props {
  detection: Detection
  silhouette: boolean
  onPick: (detection: Detection) => void
}

/** Flat head and shoulders, only drawn on the placeholder stage so the boxes have something to frame. */
function Silhouette() {
  return (
    <svg className="face__sil" viewBox="0 0 120 160" aria-hidden="true" focusable="false">
      <circle cx="60" cy="58" r="26" />
      <path d="M8 160c0-34 22-56 52-56s52 22 52 56z" />
    </svg>
  )
}

export function DetectionBox({ detection, silhouette, onPick }: Props) {
  const { kind, pseudonym, similarity, box } = detection
  const known = kind === 'known'
  const label = known
    ? `${pseudonym}, ${Math.round((similarity ?? 0) * 100)} percent match. Confirm who you are.`
    : 'Unknown face. Tap to join.'
  return (
    <button type="button" className={`face face--${kind}${silhouette ? '' : ' face--live'}`} style={{ left: `${box.cx}%`, top: `${box.top}%`, '--h': box.h } as CSSProperties}
      aria-label={label} onClick={() => onPick(detection)}>
      {silhouette && <Silhouette />}
      <span className="face__label" aria-hidden="true">
        {known ? <Check size={18} strokeWidth={3} /> : <CircleHelp size={18} strokeWidth={3} />}
        <span>
          <b>{known ? pseudonym : 'Unknown'}</b>
          <small>{known ? `${Math.round((similarity ?? 0) * 100)} % match` : 'Tap to join'}</small>
        </span>
      </span>
    </button>
  )
}
