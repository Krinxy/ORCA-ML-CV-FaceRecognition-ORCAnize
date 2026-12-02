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
import { useEffect, useRef, useState } from 'react'
import { ShieldCheck, X } from 'lucide-react'
import { Footer } from '../components/Footer'
import { Sheet } from '../components/Sheet'
import { useCamera, useFullscreen, useMediaQuery } from '../hooks'
import { useDetections, type Detection } from '../mock/engine'
import { useMockLog, type Answer } from '../mock/log'
import type { Person } from '../mock/types'
import { CameraStage } from './CameraStage'
import type { NewMember } from './CreateForm'
import { KnownSheet } from './KnownSheet'
import { ManualDialog } from './ManualDialog'
import { RecentList } from './RecentList'
import { StageActions } from './StageActions'
import { UnknownSheet } from './UnknownSheet'

type Open = { type: 'known'; detection: Detection } | { type: 'unknown' } | { type: 'manual' } | { type: 'recent' } | null

const ANSWER_TEXT: Record<Answer, (p: string) => string> = {
  yes: (p) => `Thanks, ${p} is checked in.`,
  no: (p) => `Thanks, noted: this is not ${p}.`,
  unregistered: () => 'Thanks, noted. Ask a moderator to register you.',
}

export function CheckinPage() {
  const [open, setOpen] = useState<Open>(null)
  const [status, setStatus] = useState('')
  const [panel, setPanel] = useState<boolean | null>(null)
  const wide = useMediaQuery('(min-width: 1000px)')
  const { detections } = useDetections(open !== null)
  const camera = useCamera()
  const { state, checkIn, feedback, create } = useMockLog()
  const rootRef = useRef<HTMLDivElement>(null)
  const addRef = useRef<HTMLButtonElement>(null)
  const fullscreen = useFullscreen(rootRef)
  const showPanel = wide && (panel ?? true)
  const checkedIn = new Set(state.checkins.map((c) => c.pseudonym))

  useEffect(() => {
    if (!status) return
    const t = setTimeout(() => setStatus(''), 6000)
    return () => clearTimeout(t)
  }, [status])

  const close = () => setOpen(null)
  const roleOf = (pseudonym: string) => state.people.find((p) => p.pseudonym === pseudonym)?.role ?? 'member'

  const answer = (det: Detection, a: Answer) => {
    const pseudonym = det.pseudonym ?? ''
    feedback(pseudonym, a)
    if (a === 'yes') checkIn({ pseudonym, role: roleOf(pseudonym) }, 'face')
    setStatus(ANSWER_TEXT[a](pseudonym))
    close()
  }

  const manual = (person: Person) => {
    if (checkedIn.has(person.pseudonym)) setStatus(`${person.pseudonym} is already checked in.`)
    else {
      checkIn(person, 'manual')
      setStatus(`${person.pseudonym} checked in.`)
    }
    close()
  }

  const created = (via: 'face' | 'manual') => (m: NewMember) => {
    create(m.pseudonym, m.ranking)
    checkIn({ pseudonym: m.pseudonym, role: 'member' }, via)
    setStatus(`Welcome, ${m.pseudonym}. You are checked in.`)
    close()
  }

  return (
    <div className="checkin on-navy" ref={rootRef}>
      <CameraStage camera={camera} detections={detections} status={status} addRef={addRef} onAdd={() => setOpen({ type: 'manual' })}
        onPick={(d) => setOpen(d.kind === 'known' ? { type: 'known', detection: d } : { type: 'unknown' })}>
        <StageActions recentOpen={showPanel} fullscreen={fullscreen}
          onRecent={() => (wide ? setPanel(!showPanel) : setOpen({ type: 'recent' }))} />
        {showPanel && (
          <aside className="panel" aria-labelledby="recent-h">
            <div className="panel__head">
              <h2 id="recent-h">Recent check-ins</h2>
              <button type="button" className="iconbtn" aria-label="Hide recent check-ins" onClick={() => setPanel(false)}>
                <X size={22} strokeWidth={2} aria-hidden="true" />
              </button>
            </div>
            <RecentList checkins={state.checkins} log={state.log} />
          </aside>
        )}
      </CameraStage>
      <Footer dark overlay lead={
        <span className="privacy">
          <ShieldCheck size={20} strokeWidth={2} aria-hidden="true" />
          No image is stored. Unknown faces are discarded.
        </span>
      } />
      {open?.type === 'known' && (
        <KnownSheet pseudonym={open.detection.pseudonym ?? ''} similarity={open.detection.similarity}
          onAnswer={(a) => answer(open.detection, a)} onClose={close} />
      )}
      {open?.type === 'unknown' && <UnknownSheet people={state.people} onCreate={created('face')} onClose={close} />}
      {open?.type === 'manual' && (
        <ManualDialog people={state.people} checkedIn={checkedIn} onCheckIn={manual} onCreate={created('manual')} onClose={close} />
      )}
      {open?.type === 'recent' && (
        <Sheet title="Recent check-ins" variant="drawer" onClose={close}>
          <RecentList checkins={state.checkins} log={state.log} />
        </Sheet>
      )}
    </div>
  )
}
