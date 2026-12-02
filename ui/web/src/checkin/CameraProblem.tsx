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
import { RefreshCw, TriangleAlert } from 'lucide-react'
import { Button } from '../components/Button'
import type { CameraState } from '../hooks'

export const PROBLEMS: Partial<Record<CameraState, { title: string; text: string }>> = {
  denied: { title: 'Camera blocked', text: 'The browser did not get permission. Allow the camera in the address bar, then retry.' },
  nodevice: { title: 'No camera found', text: 'Connect a camera or check that it is switched on, then retry.' },
  busy: { title: 'Camera in use', text: 'Another app or tab is using the camera, or it was unplugged. Close it, then retry.' },
  unsupported: { title: 'Camera not available here', text: 'The browser needs https or localhost to use the camera. You can still try the mock view.' },
  error: { title: 'Camera did not start', text: 'Something went wrong while starting the camera. Retry, or use the mock view.' },
}

interface Props {
  state: CameraState
  onRetry: () => void
  onMock: () => void
}

/** Explains why the live camera is not running and offers a retry. */
export function CameraProblem({ state, onRetry, onMock }: Props) {
  const problem = PROBLEMS[state]
  if (!problem) return null
  return (
    <section className="closed on-light" role="alert" aria-labelledby="cam-problem-h">
      <TriangleAlert size={32} strokeWidth={2} aria-hidden="true" />
      <h2 id="cam-problem-h">{problem.title}</h2>
      <p>{problem.text}</p>
      <div className="closed__actions">
        <Button icon={RefreshCw} onClick={onRetry}>
          Retry
        </Button>
        <Button variant="ghost" onClick={onMock}>
          Use mock
        </Button>
      </div>
    </section>
  )
}
