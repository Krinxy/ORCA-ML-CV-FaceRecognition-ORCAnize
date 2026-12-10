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
import { Activity, FlaskConical, Maximize, Minimize, Network, ScanFace, Users, Video, VideoOff } from 'lucide-react'
import { Button } from '../components/Button'
import { Segmented } from '../components/Segmented'
import type { CameraState } from '../hooks'

export type Mode = 'camera' | 'network'
export type Source = 'live' | 'mock'

interface Props {
  mode: Mode
  onMode: (mode: Mode) => void
  source: Source
  onSource: (source: Source) => void
  cameraState: CameraState
  onStop: () => void
  count: number
  fullscreen: { supported: boolean; active: boolean; toggle: () => void }
  diagnosticsOpen: boolean
  onToggleDiagnostics: () => void
}

/** Overlay controls along the top edge of the stage. */
export function StageBar({
  mode, onMode, source, onSource, cameraState, onStop, count, fullscreen, diagnosticsOpen, onToggleDiagnostics,
}: Props) {
  return (
    <div className="stagebar">
      <div className="stagebar__left">
        <Segmented tabs label="View" value={mode} onChange={onMode} panelId="stage-panel"
          items={[{ id: 'camera', label: 'Camera', icon: ScanFace }, { id: 'network', label: 'Network', icon: Network }]} />
        {mode === 'camera' && (
          <>
            <Segmented label="Source" value={source} onChange={onSource}
              items={[{ id: 'live', label: 'Live camera', short: 'Live', icon: Video }, { id: 'mock', label: 'Mock', icon: FlaskConical }]} />
            {cameraState === 'live' && (
              <Button variant="chip" collapse icon={VideoOff} onClick={onStop}>
                Stop camera
              </Button>
            )}
          </>
        )}
      </div>
      <div className="stagebar__right">
        <Button variant="chip" collapse icon={Activity} aria-expanded={diagnosticsOpen} onClick={onToggleDiagnostics}>
          {diagnosticsOpen ? 'Hide diagnostics' : 'Diagnostics'}
        </Button>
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
