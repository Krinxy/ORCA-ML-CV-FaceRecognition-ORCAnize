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
import { Plus } from 'lucide-react'
import type { ReactNode, RefObject } from 'react'
import { Button } from '../components/Button'
import { SignetMotif } from '../components/SignetMotif'
import type { Detection } from '../mock/engine'
import { DetectionBox } from './DetectionBox'

interface Props {
  live: boolean
  videoRef: RefObject<HTMLVideoElement>
  /** Detection boxes and the + button are shown only while the camera view is active and check-in is open. */
  active: boolean
  detections: Detection[]
  status: string
  onPick: (detection: Detection) => void
  onAdd: () => void
  addRef: RefObject<HTMLButtonElement>
  /** Overlay controls and panels drawn on top of the stage. */
  children?: ReactNode
}

export function CameraStage({ live, videoRef, active, detections, status, onPick, onAdd, addRef, children }: Props) {
  return (
    <div className="stage" id="stage-panel">
      {live ? (
        <video ref={videoRef} className="stage__video" autoPlay playsInline muted aria-label="Live camera preview" />
      ) : (
        <SignetMotif className="stage__signet" size={720} />
      )}
      {children}
      {active && (
        <div className="stage__faces">
          {detections.map((d) => (
            <DetectionBox key={d.id} detection={d} silhouette={!live} onPick={onPick} />
          ))}
        </div>
      )}
      <p className={`toast${status ? ' toast--on' : ''}`} role="status" aria-live="polite">
        {status}
      </p>
      {active && <Button ref={addRef} variant="fab" icon={Plus} className="stage__fab" aria-label="Manual check-in" onClick={onAdd} />}
    </div>
  )
}
