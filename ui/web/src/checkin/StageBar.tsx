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
import { Camera, CameraOff, Maximize, Minimize, ScanFace, Network, Users } from 'lucide-react'
import { Button } from '../components/Button'
import { Segmented } from '../components/Segmented'
import type { CameraState } from '../hooks'

export type Mode = 'camera' | 'network'

interface Props {
  mode: Mode
  onMode: (mode: Mode) => void
  camera: { state: CameraState; start: () => Promise<void>; stop: () => void }
  count: number
  fullscreen: { supported: boolean; active: boolean; toggle: () => void }
}

const HINTS: Record<CameraState, string> = {
  off: 'Camera off. Showing a simulated view.',
  starting: 'Starting the camera...',
  live: 'Live preview stays on this device. Nothing is recorded.',
  denied: 'Camera not available. Showing a simulated view.',
}

/** Overlay controls along the top edge of the stage. */
export function StageBar({ mode, onMode, camera, count, fullscreen }: Props) {
  const live = camera.state === 'live'
  return (
    <div className="stagebar">
      <div className="stagebar__left">
        <Segmented tabs label="View" value={mode} onChange={onMode} panelId="stage-panel"
          items={[{ id: 'camera', label: 'Camera', icon: ScanFace }, { id: 'network', label: 'Network', icon: Network }]} />
        {mode === 'camera' && (
          <>
            <Button variant="chip" icon={live ? CameraOff : Camera} disabled={camera.state === 'starting'} onClick={live ? camera.stop : () => void camera.start()}>
              {live ? 'Stop camera' : 'Start camera'}
            </Button>
            <p className={`stage__hint${camera.state === 'denied' ? ' stage__hint--warn' : ''}`}>{HINTS[camera.state]}</p>
          </>
        )}
      </div>
      <div className="stagebar__right">
        <p className="countchip">
          <Users size={20} strokeWidth={2} aria-hidden="true" />
          Checked in today: <strong>{count}</strong>
        </p>
        {fullscreen.supported && (
          <Button variant="chip" collapse icon={fullscreen.active ? Minimize : Maximize} aria-pressed={fullscreen.active} onClick={fullscreen.toggle}>
            Fullscreen
          </Button>
        )}
      </div>
    </div>
  )
}
