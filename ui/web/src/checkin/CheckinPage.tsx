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
import { CandidateSheet } from './CandidateSheet'
import { ManualDialog } from './ManualDialog'
import { CameraProblem, PROBLEMS } from './CameraProblem'
import { StageBar, type Mode, type Source } from './StageBar'
import { DesktopDiagnosticsPanel } from './DesktopDiagnosticsPanel'
import { UnknownSheet } from './UnknownSheet'
import { faceBoxToStageBox, isMlEndpoints, useMlInference } from './useMlInference'

type Open =
  | { type: 'candidate'; detection: Detection; frame: Blob | null }
  | { type: 'unknown'; frame: Blob | null }
  | { type: 'manual'; frame: Blob | null }
  | null

const ANSWER_TEXT: Record<Answer, (p: string) => string> = {
  yes: (p) => `You are checked in, ${p}.`,
  no: (p) => `Thanks, noted: this is not ${p}.`,
  unregistered: () => 'Thanks, noted. Ask a moderator to register you.',
}

async function captureFrame(
  video: HTMLVideoElement | null,
  faceBox?: { x: number; y: number; width: number; height: number },
): Promise<Blob | null> {
  if (!video || video.readyState < 2 || video.videoWidth === 0 || video.videoHeight === 0) return null
  const canvas = document.createElement('canvas')
  const paddingX = faceBox ? faceBox.width * video.videoWidth * 0.15 : 0
  const paddingY = faceBox ? faceBox.height * video.videoHeight * 0.15 : 0
  const sourceX = faceBox ? Math.max(0, faceBox.x * video.videoWidth - paddingX) : 0
  const sourceY = faceBox ? Math.max(0, faceBox.y * video.videoHeight - paddingY) : 0
  const sourceWidth = faceBox
    ? Math.min(video.videoWidth - sourceX, faceBox.width * video.videoWidth + paddingX * 2)
    : video.videoWidth
  const sourceHeight = faceBox
    ? Math.min(video.videoHeight - sourceY, faceBox.height * video.videoHeight + paddingY * 2)
    : video.videoHeight
  canvas.width = Math.ceil(sourceWidth)
  canvas.height = Math.ceil(sourceHeight)
  const drawing = canvas.getContext('2d')
  if (!drawing) return null
  drawing.drawImage(video, sourceX, sourceY, sourceWidth, sourceHeight, 0, 0, canvas.width, canvas.height)
  return new Promise((resolve) => canvas.toBlob(resolve, 'image/jpeg', 0.9))
}

export function CheckinPage() {
  const [open, setOpen] = useState<Open>(null)
  const [mode, setMode] = useState<Mode>('camera')
  const [source, setSource] = useState<Source>('mock')
  const [diagnosticsOpen, setDiagnosticsOpen] = useState(false)
  const sourceChosen = useRef(false)
  const [meetingDay, setMeetingDay] = useState(true)
  const [status, setStatus] = useState('')
  const iso = today(meetingDay)
  const isOpen = isMeetingDay(iso)
  const { videoRef, state: cameraState, start: startCamera, stop: stopCamera } = useCamera()
  const live = cameraState === 'live'
  const { state, checkIn, feedback, create } = useMock()
  const { detections: simulatedDetections } = useDetections(open !== null || !isOpen || mode !== 'camera' || source === 'live')
  const ml = useMlInference(videoRef, source === 'live' && live && mode === 'camera' && isOpen)
  const video = videoRef.current
  const liveDetections: Detection[] = source === 'live' && mode === 'camera' && isOpen && video
    ? ml.faceEvents.flatMap((event) => {
      if (!event.faceBox) return []
      const box = faceBoxToStageBox(event.faceBox, video)
      return box
        ? [{
          id: event.eventId,
          kind: event.pseudonym ? 'known' : event.candidatePseudonym ? 'candidate' : 'unknown',
          pseudonym: event.pseudonym ?? event.candidatePseudonym ?? undefined,
          similarity: event.similarity,
          sourceFaceBox: event.faceBox,
          box,
        }]
        : []
    })
    : []
  const detections = source === 'mock' ? simulatedDetections : liveDetections
  const rootRef = useRef<HTMLDivElement>(null)
  const addRef = useRef<HTMLButtonElement>(null)
  const fullscreen = useFullscreen(rootRef)
  const problem = source === 'live' && cameraState in PROBLEMS

  useEffect(() => {
    let cancelled = false
    const detectDesktop = async () => {
      try {
        const response = await fetch('/api/v1/ml/config')
        if (!response.ok || !response.headers.get('content-type')?.includes('application/json')) return
        const endpoints: unknown = await response.json()
        if (!cancelled && !sourceChosen.current && isMlEndpoints(endpoints)) {
          setSource('live')
          setDiagnosticsOpen(true)
        }
      } catch {
        // A browser-only preview has no local desktop API and remains in mock mode.
      }
    }
    void detectDesktop()
    return () => { cancelled = true }
  }, [])

  useEffect(() => {
    if (source === 'live') void startCamera()
    else stopCamera()
  }, [source, startCamera, stopCamera])

  const changeSource = (next: Source) => {
    sourceChosen.current = true
    setSource(next)
  }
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

  const created = async (via: 'face' | 'manual', member: NewMember, frame: Blob | null) => {
    if (source === 'live') {
      if (!frame || !ml.endpoints) {
        setStatus('Local enrollment is unavailable. Use the desktop app and keep one face in view.')
        return
      }
      try {
        const response = await fetch(`${ml.endpoints.enrollPath}/${encodeURIComponent(member.pseudonym)}`, {
          method: 'POST',
          headers: { 'Content-Type': 'image/jpeg' },
          body: frame,
        })
        if (!response.ok) {
          setStatus(response.status === 422
            ? 'Enrollment needs exactly one visible face. Please try again.'
            : `Local face enrollment failed (${response.status}).`)
          return
        }
      } catch {
        setStatus('Local face enrollment failed. Check the desktop app connection and try again.')
        return
      }
    }
    create(member.pseudonym, member.ranking)
    checkIn({ pseudonym: member.pseudonym, role: 'member' }, via)
    setStatus(source === 'live'
      ? `Welcome, ${member.pseudonym}. Your face vector was saved locally; you are checked in.`
      : `Welcome, ${member.pseudonym}. You are checked in.`)
    close()
  }

  const pickDetection = async (detection: Detection) => {
    if (detection.kind === 'known') {
      answer(detection, 'yes')
      return
    }
    if (detection.kind === 'candidate') {
      const frame = source === 'live' ? await captureFrame(videoRef.current, detection.sourceFaceBox) : null
      setOpen({ type: 'candidate', detection, frame })
      return
    }
    const frame = source === 'live' ? await captureFrame(videoRef.current, detection.sourceFaceBox) : null
    setOpen({ type: 'unknown', frame })
  }

  const openManual = async () => {
    const frame = source === 'live' ? await captureFrame(videoRef.current) : null
    setOpen({ type: 'manual', frame })
  }

  return (
    <div className="checkin on-navy" ref={rootRef}>
      <CameraStage live={live} videoRef={videoRef} active={mode === 'camera' && isOpen && !problem} detections={detections}
        status={status} addRef={addRef} onAdd={() => void openManual()} onPick={(d) => void pickDetection(d)}>
        <StageBar mode={mode} onMode={setMode} source={source} onSource={changeSource} cameraState={cameraState} onStop={() => changeSource('mock')}
          count={state.checkedIn.length} fullscreen={fullscreen} diagnosticsOpen={diagnosticsOpen}
          onToggleDiagnostics={() => setDiagnosticsOpen((open) => !open)} />
        {diagnosticsOpen && <DesktopDiagnosticsPanel />}
        {mode === 'camera' && isOpen && !problem && (
          <div className="simchip">
            <b>{source === 'mock' ? 'Mock view, simulated detection' : live ? 'Local ML pipeline' : 'Starting the camera...'}</b>
            <p>{source === 'mock' ? 'No camera needed. Switch to Live camera to use your webcam.' : live ? ml.message : 'Waiting for camera permission.'}</p>
          </div>
        )}
        {mode === 'network' && (
          <div className="stage__panel on-light">
            <NetworkView />
          </div>
        )}
        {mode === 'camera' && !isOpen && <ClosedCard next={nextMeeting(iso)} />}
        {mode === 'camera' && isOpen && problem && (
          <CameraProblem state={cameraState} onRetry={() => void startCamera()} onMock={() => changeSource('mock')} />
        )}
      </CameraStage>
      <Footer dark overlay
        lead={
          <span className="privacy">
            <ShieldCheck size={20} strokeWidth={2} aria-hidden="true" />
            Frames are not stored. Face vectors are saved only with consent.
          </span>
        }
        extra={
          <Button variant="chip" className="mockday" aria-pressed={meetingDay} onClick={() => setMeetingDay((v) => !v)}>
            Mock: meeting day
          </Button>
        } />
      {open?.type === 'candidate' && (
        <CandidateSheet pseudonym={open.detection.pseudonym ?? ''} similarity={open.detection.similarity}
          onConfirm={() => answer(open.detection, 'yes')}
          onNotYou={() => {
            feedback(open.detection.pseudonym ?? '', 'no')
            setOpen({ type: 'unknown', frame: open.frame })
          }}
          onClose={close} />
      )}
      {open?.type === 'unknown' && <UnknownSheet isTaken={taken} suggest={suggest}
        onCreate={(member) => { void created('face', member, open.frame) }} onClose={close} />}
      {open?.type === 'manual' && (
        <ManualDialog people={state.people} isTaken={taken} suggest={suggest} onCheckIn={manual}
          onCreate={(member) => { void created('manual', member, open.frame) }} onClose={close} />
      )}
    </div>
  )
}
