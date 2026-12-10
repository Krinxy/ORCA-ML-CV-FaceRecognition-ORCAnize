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
// Last modified:  2026-12-10
// =============================================================================
import { useEffect, useState, type RefObject } from 'react'

export interface FaceEvent {
  eventId: string
  pseudonym: string | null
  candidatePseudonym: string | null
  similarity: number
  capturedAt: string
  camera: string
  faceBox: FaceBounds | null
}

export interface FaceEventBatch {
  faces: FaceEvent[]
}

export interface FaceBounds {
  x: number
  y: number
  width: number
  height: number
}

export type MlState = 'idle' | 'connecting' | 'waiting' | 'no-face' | 'detected' | 'unavailable' | 'error'

export interface MlEndpoints {
  mode: 'live'
  framePath: string
  eventsPath: string
  enrollPath: string
  diagnosticsPath: string
  shutdownPath: string
  intervalMs: number
  maxFrameBytes: number
}

function isFaceEvent(value: unknown): value is FaceEvent {
  if (typeof value !== 'object' || value === null) return false
  const event = value as Record<string, unknown>
  return typeof event.eventId === 'string'
    && (typeof event.pseudonym === 'string' || event.pseudonym === null)
    && (typeof event.candidatePseudonym === 'string' || event.candidatePseudonym === null)
    && typeof event.similarity === 'number'
    && typeof event.capturedAt === 'string'
    && typeof event.camera === 'string'
    && (event.faceBox === null || isFaceBounds(event.faceBox))
}

function isFaceEventBatch(value: unknown): value is FaceEventBatch {
  if (typeof value !== 'object' || value === null) return false
  const faces = (value as Record<string, unknown>).faces
  return Array.isArray(faces) && faces.every(isFaceEvent)
}

function isFaceBounds(value: unknown): value is FaceBounds {
  if (typeof value !== 'object' || value === null) return false
  const box = value as Record<string, unknown>
  return typeof box.x === 'number' && box.x >= 0 && box.x <= 1
    && typeof box.y === 'number' && box.y >= 0 && box.y <= 1
    && typeof box.width === 'number' && box.width > 0 && box.width <= 1
    && typeof box.height === 'number' && box.height > 0 && box.height <= 1
}

export function isMlEndpoints(value: unknown): value is MlEndpoints {
  if (typeof value !== 'object' || value === null) return false
  const endpoints = value as Record<string, unknown>
  return endpoints.mode === 'live'
    && typeof endpoints.framePath === 'string'
    && endpoints.framePath.startsWith('/api/')
    && typeof endpoints.eventsPath === 'string'
    && endpoints.eventsPath.startsWith('/api/')
    && typeof endpoints.enrollPath === 'string'
    && endpoints.enrollPath.startsWith('/api/')
    && typeof endpoints.diagnosticsPath === 'string'
    && endpoints.diagnosticsPath.startsWith('/api/')
    && typeof endpoints.shutdownPath === 'string'
    && endpoints.shutdownPath.startsWith('/api/')
    && typeof endpoints.intervalMs === 'number'
    && endpoints.intervalMs > 0
    && typeof endpoints.maxFrameBytes === 'number'
    && endpoints.maxFrameBytes > 0
}

export function faceBoxToStageBox(
  box: FaceBounds,
  video: Pick<HTMLVideoElement, 'videoWidth' | 'videoHeight' | 'clientWidth' | 'clientHeight'>,
) {
  const { videoWidth, videoHeight, clientWidth, clientHeight } = video
  if (videoWidth === 0 || videoHeight === 0 || clientWidth === 0 || clientHeight === 0) return null

  const scale = Math.max(clientWidth / videoWidth, clientHeight / videoHeight)
  const offsetX = (clientWidth - videoWidth * scale) / 2
  const offsetY = (clientHeight - videoHeight * scale) / 2
  const left = Math.max(0, box.x * videoWidth * scale + offsetX)
  const top = Math.max(0, box.y * videoHeight * scale + offsetY)
  const right = Math.min(clientWidth, (box.x + box.width) * videoWidth * scale + offsetX)
  const bottom = Math.min(clientHeight, (box.y + box.height) * videoHeight * scale + offsetY)
  if (right <= left || bottom <= top) return null

  return {
    cx: ((left + right) / 2 / clientWidth) * 100,
    top: (top / clientHeight) * 100,
    w: ((right - left) / clientWidth) * 100,
    h: ((bottom - top) / clientHeight) * 100,
  }
}

export function useMlInference(videoRef: RefObject<HTMLVideoElement>, active: boolean) {
  const [state, setState] = useState<MlState>('idle')
  const [faceEvents, setFaceEvents] = useState<FaceEvent[]>([])
  const [error, setError] = useState('')
  const [endpoints, setEndpoints] = useState<MlEndpoints | null>(null)

  useEffect(() => {
    if (!active) {
      setState('idle')
      setFaceEvents([])
      setError('')
      setEndpoints(null)
      return
    }

    if (typeof EventSource === 'undefined') {
      setState('unavailable')
      setError('The local ML service is only available in the desktop app.')
      return
    }

    let stopped = false
    let sending = false
    let source: EventSource | null = null
    let timer = 0
    const canvas = document.createElement('canvas')
    setState('connecting')
    const connect = async () => {
      try {
        const response = await fetch('/api/v1/ml/config')
        if (!response.ok) throw new Error(`Could not load local ML configuration (${response.status}).`)
        const endpoints: unknown = await response.json()
        if (!isMlEndpoints(endpoints)) throw new Error('The local ML configuration is invalid.')
        if (stopped) return
        setEndpoints(endpoints)

        source = new EventSource(endpoints.eventsPath)
        source.onopen = () => {
          if (!stopped) {
            setState('waiting')
            setError('')
          }
        }
        source.onerror = () => {
          if (!stopped) {
            setState('error')
            setError('Connection to the local ML service was lost.')
          }
        }
        source.onmessage = (message) => {
          try {
            const parsed: unknown = JSON.parse(message.data)
            if (!isFaceEventBatch(parsed)) throw new Error('Invalid face_event_batch contract.')
            if (!stopped) {
              setFaceEvents(parsed.faces)
              setState(parsed.faces.length > 0 ? 'detected' : 'no-face')
              setError('')
            }
          } catch {
            if (!stopped) {
              setState('error')
              setError('The local ML service sent an invalid face event.')
            }
          }
        }

        const sendFrame = async () => {
          const video = videoRef.current
          if (stopped || sending || !video || video.readyState < 2 || video.videoWidth === 0 || video.videoHeight === 0) return
          sending = true
          try {
            canvas.width = video.videoWidth
            canvas.height = video.videoHeight
            const drawing = canvas.getContext('2d')
            if (!drawing) throw new Error('Could not prepare the camera frame for local inference.')
            drawing.drawImage(video, 0, 0)
            const frame = await new Promise<Blob | null>((resolve) => canvas.toBlob(resolve, 'image/jpeg', 0.82))
            if (!frame) throw new Error('Could not encode the camera frame.')
            if (frame.size > endpoints.maxFrameBytes) throw new Error('Camera frame exceeds the configured local size limit.')
            const frameResponse = await fetch(endpoints.framePath, {
              method: 'POST',
              headers: { 'Content-Type': 'image/jpeg' },
              body: frame,
            })
            if (!frameResponse.ok && frameResponse.status !== 204) {
              throw new Error(`Local ML processing failed (${frameResponse.status}).`)
            }
            if (frameResponse.status === 204 && !stopped) {
              setFaceEvents([])
              setState('no-face')
              setError('')
            }
          } catch (reason) {
            if (!stopped) {
              setState('error')
              setError(reason instanceof Error ? reason.message : 'Local ML processing failed.')
            }
          } finally {
            sending = false
          }
        }
        timer = window.setInterval(() => void sendFrame(), endpoints.intervalMs)
      } catch (reason) {
        if (!stopped) {
          setState('error')
          setError(reason instanceof Error ? reason.message : 'Could not connect to local ML.')
        }
      }
    }
    void connect()
    return () => {
      stopped = true
      if (timer !== 0) window.clearInterval(timer)
      source?.close()
    }
  }, [active, videoRef])

  const faceEvent = faceEvents[0] ?? null
  const message = (() => {
    if (state === 'detected' && faceEvents.length > 1) {
      const matched = faceEvents.filter((face) => face.pseudonym).length
      const candidates = faceEvents.filter((face) => face.candidatePseudonym).length
      const newFaces = faceEvents.length - matched - candidates
      return `Detected ${faceEvents.length} faces · ${matched} recognized · ${candidates} candidates · ${newFaces} new`
    }
    if (state === 'detected' && faceEvent) {
      if (faceEvent.pseudonym) return `Recognized ${faceEvent.pseudonym} · similarity ${faceEvent.similarity.toFixed(3)}`
      if (faceEvent.candidatePseudonym) {
        return `Candidate ${faceEvent.candidatePseudonym} · confirmation needed · similarity ${faceEvent.similarity.toFixed(3)}`
      }
      return `Face detected; no confirmed identity · similarity ${faceEvent.similarity.toFixed(3)}`
    }
    if (state === 'no-face') return 'No face found in the latest frame.'
    if (state === 'connecting') return 'Connecting to the local ML service.'
    if (state === 'waiting') return 'Local ML is waiting for a camera frame.'
    if (state === 'error' || state === 'unavailable') return error
    return ''
  })()

  return { state, faceEvent, faceEvents, message, endpoints }
}
