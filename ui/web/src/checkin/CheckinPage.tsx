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
import { ShieldCheck } from 'lucide-react'
import { Button } from '../components/Button'
import { Footer } from '../components/Footer'
import { useCamera, useFullscreen } from '../hooks'
import { useDetections, type Detection } from '../mock/engine'
import { suggestNickname, isTaken, type Answer } from '../mock/log'
import { isMeetingDay, nextMeeting, today } from '../mock/meetings'
import { useMock } from '../mock/store'
import type { Person } from '../mock/types'
import { NetworkView } from '../network/NetworkView'
import { CameraStage } from './CameraStage'
import { ClosedCard } from './ClosedCard'
import type { NewMember } from './CreateForm'
import { KnownSheet } from './KnownSheet'
import { ManualDialog } from './ManualDialog'
import { CameraProblem, PROBLEMS } from './CameraProblem'
import { StageBar, type Mode, type Source } from './StageBar'
import { UnknownSheet } from './UnknownSheet'

type Open = { type: 'known'; detection: Detection } | { type: 'unknown' } | { type: 'manual' } | null

const ANSWER_TEXT: Record<Answer, (p: string) => string> = {
  yes: (p) => `You are checked in, ${p}.`,
  no: (p) => `Thanks, noted: this is not ${p}.`,
  unregistered: () => 'Thanks, noted. Ask a moderator to register you.',
}

export function CheckinPage() {
  const [open, setOpen] = useState<Open>(null)
  const [mode, setMode] = useState<Mode>('camera')
  const [source, setSource] = useState<Source>('mock')
  const [meetingDay, setMeetingDay] = useState(true)
  const [status, setStatus] = useState('')
  const iso = today(meetingDay)
  const isOpen = isMeetingDay(iso)
  const camera = useCamera()
  const { state, checkIn, feedback, create } = useMock()
  const { detections } = useDetections(open !== null || !isOpen || mode !== 'camera')
  const rootRef = useRef<HTMLDivElement>(null)
  const addRef = useRef<HTMLButtonElement>(null)
  const fullscreen = useFullscreen(rootRef)
  const changeSource = (next: Source) => {
    setSource(next)
    if (next === 'live') void camera.start()
    else camera.stop()
  }
  const live = camera.state === 'live'
  const problem = source === 'live' && camera.state in PROBLEMS
  const taken = (nickname: string) => isTaken(state, nickname)
  const suggest = (nickname: string) => suggestNickname(state, nickname)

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
    if (a === 'yes' && !checkIn({ pseudonym, role: roleOf(pseudonym) }, 'face')) {
      setStatus(`${pseudonym}, you are already checked in today. See you at the next meeting.`)
    } else setStatus(ANSWER_TEXT[a](pseudonym))
    close()
  }

  const manual = (person: Person) => {
    setStatus(checkIn(person, 'manual') ? `${person.pseudonym} is checked in.` : `${person.pseudonym} is already checked in today.`)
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
      <CameraStage live={live} videoRef={camera.videoRef} active={mode === 'camera' && isOpen && !problem} detections={detections}
        status={status} addRef={addRef} onAdd={() => setOpen({ type: 'manual' })}
        onPick={(d) => setOpen(d.kind === 'known' ? { type: 'known', detection: d } : { type: 'unknown' })}>
        <StageBar mode={mode} onMode={setMode} source={source} onSource={changeSource} cameraState={camera.state} onStop={() => changeSource('mock')}
          count={state.checkedIn.length} fullscreen={fullscreen} />
        {mode === 'camera' && isOpen && !problem && (
          <div className="simchip">
            <b>{source === 'mock' ? 'Mock view, simulated detection' : live ? 'Simulated detection on live video' : 'Starting the camera...'}</b>
            <p>{source === 'mock' ? 'No camera needed. Switch to Live camera to use your webcam.' : 'Live video stays on this device. Nothing is recorded or uploaded.'}</p>
          </div>
        )}
        {mode === 'network' && (
          <div className="stage__panel on-light">
            <NetworkView />
          </div>
        )}
        {mode === 'camera' && !isOpen && <ClosedCard next={nextMeeting(iso)} />}
        {mode === 'camera' && isOpen && problem && (
          <CameraProblem state={camera.state} onRetry={() => void camera.start()} onMock={() => changeSource('mock')} />
        )}
      </CameraStage>
      <Footer dark overlay
        lead={
          <span className="privacy">
            <ShieldCheck size={20} strokeWidth={2} aria-hidden="true" />
            No image is stored. Unknown faces are discarded.
          </span>
        }
        extra={
          <Button variant="chip" className="mockday" aria-pressed={meetingDay} onClick={() => setMeetingDay((v) => !v)}>
            Mock: meeting day
          </Button>
        } />
      {open?.type === 'known' && (
        <KnownSheet pseudonym={open.detection.pseudonym ?? ''} similarity={open.detection.similarity}
          onAnswer={(a) => answer(open.detection, a)} onClose={close} />
      )}
      {open?.type === 'unknown' && <UnknownSheet isTaken={taken} suggest={suggest} onCreate={created('face')} onClose={close} />}
      {open?.type === 'manual' && (
        <ManualDialog people={state.people} isTaken={taken} suggest={suggest} onCheckIn={manual} onCreate={created('manual')} onClose={close} />
      )}
    </div>
  )
}
