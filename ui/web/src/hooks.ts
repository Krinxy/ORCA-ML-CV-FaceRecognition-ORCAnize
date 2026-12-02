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
import { useCallback, useEffect, useRef, useState } from 'react'

/** Measures width and height of an element. Fixed fallback where ResizeObserver is missing (tests). */
export function useBox<T extends HTMLElement>(fallbackW = 480, fallbackH = 200) {
  const ref = useRef<T>(null)
  const [box, setBox] = useState({ w: fallbackW, h: fallbackH })
  useEffect(() => {
    const el = ref.current
    if (!el || typeof ResizeObserver === 'undefined') return
    const read = () =>
      setBox({ w: Math.max(120, Math.round(el.clientWidth)) || fallbackW, h: Math.max(80, Math.round(el.clientHeight)) || fallbackH })
    const ro = new ResizeObserver(read)
    ro.observe(el)
    read()
    return () => ro.disconnect()
  }, [fallbackW, fallbackH])
  return [ref, box] as const
}

/** A clock that ticks, for countdowns such as the sign-up window. */
export function useNow(intervalMs = 30000): number {
  const [now, setNow] = useState(() => Date.now())
  useEffect(() => {
    const t = setInterval(() => setNow(Date.now()), intervalMs)
    return () => clearInterval(t)
  }, [intervalMs])
  return now
}

export interface Version {
  current: string
  latest?: string
  available: boolean
}

/** Reads the running version, relative URL so it works under any path prefix. Fails silently. */
export function useVersion(): Version | null {
  const [version, setVersion] = useState<Version | null>(null)
  useEffect(() => {
    let live = true
    fetch('api/version')
      .then((r) => (r.ok ? r.json() : Promise.reject(new Error('no version'))))
      .then((v: Version) => {
        if (live && typeof v?.current === 'string') setVersion(v)
      })
      .catch(() => undefined)
    return () => {
      live = false
    }
  }, [])
  return version
}

export type CameraState = 'off' | 'starting' | 'live' | 'denied' | 'nodevice' | 'busy' | 'unsupported' | 'error'

/** Maps the error of getUserMedia to a state the UI can explain. */
export function cameraErrorState(err: unknown): CameraState {
  const name = typeof err === 'object' && err !== null && 'name' in err ? String((err as { name: unknown }).name) : ''
  switch (name) {
    case 'NotAllowedError':
    case 'SecurityError':
    case 'PermissionDeniedError':
      return 'denied'
    case 'NotFoundError':
    case 'OverconstrainedError':
    case 'DevicesNotFoundError':
      return 'nodevice'
    case 'NotReadableError':
    case 'TrackStartError':
    case 'AbortError':
      return 'busy'
    default:
      return 'error'
  }
}

/** Local camera preview. The stream never leaves the page: nothing is recorded or uploaded. */
export function useCamera() {
  const videoRef = useRef<HTMLVideoElement>(null)
  const streamRef = useRef<MediaStream | null>(null)
  const [state, setState] = useState<CameraState>('off')

  const release = useCallback(() => {
    streamRef.current?.getTracks().forEach((t) => t.stop())
    streamRef.current = null
    if (videoRef.current) videoRef.current.srcObject = null
  }, [])

  const stop = useCallback(() => {
    release()
    setState('off')
  }, [release])

  const start = useCallback(async () => {
    if (!navigator.mediaDevices?.getUserMedia) {
      setState('unsupported')
      return
    }
    release()
    setState('starting')
    try {
      const stream = await navigator.mediaDevices.getUserMedia({ video: { facingMode: 'user' }, audio: false })
      streamRef.current = stream
      // If the camera is unplugged or taken by another app, say so instead of freezing.
      stream.getVideoTracks?.().forEach((t) => {
        t.onended = () => {
          streamRef.current = null
          setState('busy')
        }
      })
      setState('live')
    } catch (err) {
      setState(cameraErrorState(err))
    }
  }, [release])

  // The video element exists only while live, so the stream is attached after render.
  useEffect(() => {
    const video = videoRef.current
    if (state === 'live' && video && streamRef.current) {
      video.srcObject = streamRef.current
      void video.play?.().catch(() => undefined)
    }
  }, [state])

  useEffect(() => () => streamRef.current?.getTracks().forEach((t) => t.stop()), [])

  return { videoRef, state, start, stop }
}

export function useFullscreen(target: React.RefObject<HTMLElement>) {
  const supported = typeof document !== 'undefined' && typeof document.documentElement.requestFullscreen === 'function'
  const [active, setActive] = useState(false)
  useEffect(() => {
    const on = () => setActive(document.fullscreenElement !== null)
    document.addEventListener('fullscreenchange', on)
    return () => document.removeEventListener('fullscreenchange', on)
  }, [])
  const toggle = useCallback(() => {
    if (document.fullscreenElement) void document.exitFullscreen()
    else void target.current?.requestFullscreen()
  }, [target])
  return { supported, active, toggle }
}
