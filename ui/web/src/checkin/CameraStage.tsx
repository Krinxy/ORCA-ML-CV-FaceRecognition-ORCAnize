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
import { Camera, CameraOff, Plus } from 'lucide-react'
import type { ReactNode, RefObject } from 'react'
import { EyeMotif } from '../components/EyeMotif'
import type { useCamera } from '../hooks'
import type { Detection } from '../mock/engine'
import { DetectionBox } from './DetectionBox'

interface Props {
  camera: ReturnType<typeof useCamera>
  detections: Detection[]
  status: string
  onPick: (detection: Detection) => void
  onAdd: () => void
  addRef: RefObject<HTMLButtonElement>
  /** Overlay controls and panels drawn on top of the stage. */
  children?: ReactNode
}

const HINTS = {
  off: 'Camera off. Showing a simulated view.',
  starting: 'Starting the camera...',
  live: 'Live preview stays on this device. Nothing is recorded.',
  denied: 'Camera not available. Showing a simulated view.',
} as const

export function CameraStage({ camera, detections, status, onPick, onAdd, addRef, children }: Props) {
  const live = camera.state === 'live'
  return (
    <div className="stage">
      {live ? (
        <video ref={camera.videoRef} className="stage__video" autoPlay playsInline muted aria-label="Live camera preview" />
      ) : (
        <EyeMotif className="stage__eye" size={680} />
      )}
      <div className="stage__top">
        <button type="button" className="btn btn--ghost" onClick={live ? camera.stop : () => void camera.start()}
          disabled={camera.state === 'starting'}>
          {live ? <CameraOff size={20} strokeWidth={2} aria-hidden="true" /> : <Camera size={20} strokeWidth={2} aria-hidden="true" />}
          {live ? 'Stop camera' : 'Start camera'}
        </button>
        <p className={`stage__hint${camera.state === 'denied' ? ' stage__hint--warn' : ''}`}>{HINTS[camera.state]}</p>
      </div>
      {children}
      <div className="stage__faces">
        {detections.map((d) => (
          <DetectionBox key={d.id} detection={d} silhouette={!live} onPick={onPick} />
        ))}
      </div>
      <p className={`toast${status ? ' toast--on' : ''}`} role="status" aria-live="polite">
        {status}
      </p>
      <button ref={addRef} type="button" className="fab" aria-label="Manual check-in" onClick={onAdd}>
        <Plus size={32} strokeWidth={2.5} aria-hidden="true" />
      </button>
    </div>
  )
}
