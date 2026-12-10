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
import { useEffect, useState } from 'react'
import { isMlEndpoints, type MlEndpoints } from './useMlInference'

interface DiagnosticLog {
  timestamp: string
  level: string
  message: string
}

interface DiagnosticSnapshot {
  uptimeSeconds: number
  cpuPercent: number
  workingSetMb: number
  managedMemoryMb: number
  framesProcessed: number
  facesDetected: number
  framesWithoutFace: number
  errors: number
  averageProcessingMilliseconds: number
  lastProcessingMilliseconds: number
  lastFrameAt: string | null
  logs: DiagnosticLog[]
}

function isDiagnosticSnapshot(value: unknown): value is DiagnosticSnapshot {
  if (typeof value !== 'object' || value === null) return false
  const snapshot = value as Record<string, unknown>
  return typeof snapshot.uptimeSeconds === 'number'
    && typeof snapshot.cpuPercent === 'number'
    && typeof snapshot.workingSetMb === 'number'
    && typeof snapshot.managedMemoryMb === 'number'
    && typeof snapshot.framesProcessed === 'number'
    && typeof snapshot.facesDetected === 'number'
    && typeof snapshot.framesWithoutFace === 'number'
    && typeof snapshot.errors === 'number'
    && typeof snapshot.averageProcessingMilliseconds === 'number'
    && typeof snapshot.lastProcessingMilliseconds === 'number'
    && (typeof snapshot.lastFrameAt === 'string' || snapshot.lastFrameAt === null)
    && Array.isArray(snapshot.logs)
    && snapshot.logs.every((log) => typeof log === 'object' && log !== null
      && typeof log.timestamp === 'string'
      && typeof log.level === 'string'
      && typeof log.message === 'string')
}

function formatUptime(seconds: number) {
  const minutes = Math.floor(seconds / 60)
  return `${minutes}:${Math.floor(seconds % 60).toString().padStart(2, '0')}`
}

export function DesktopDiagnosticsPanel() {
  const [snapshot, setSnapshot] = useState<DiagnosticSnapshot | null>(null)
  const [error, setError] = useState('')

  useEffect(() => {
    let cancelled = false
    let interval = 0
    let requestInFlight = false
    let api: MlEndpoints | null = null

    const refresh = async () => {
      if (requestInFlight) return
      requestInFlight = true
      try {
        if (!api) {
          const configResponse = await fetch('/api/v1/ml/config')
          if (!configResponse.ok) throw new Error('Local desktop service is unavailable.')
          const config: unknown = await configResponse.json()
          if (!isMlEndpoints(config)) throw new Error('Local desktop configuration is invalid.')
          api = config
        }

        const response = await fetch(api.diagnosticsPath)
        if (!response.ok) throw new Error(`Could not read diagnostics (${response.status}).`)
        const result: unknown = await response.json()
        if (!isDiagnosticSnapshot(result)) throw new Error('Local diagnostics response is invalid.')
        if (!cancelled) {
          setSnapshot(result)
          setError('')
        }
      } catch (reason) {
        if (!cancelled) setError(reason instanceof Error ? reason.message : 'Local diagnostics are unavailable.')
      } finally {
        requestInFlight = false
      }
    }

    void refresh()
    interval = window.setInterval(() => void refresh(), 1000)
    return () => {
      cancelled = true
      window.clearInterval(interval)
    }
  }, [])

  return (
    <aside className="diagnostics" aria-label="Local runtime diagnostics">
      <div className="diagnostics__header">
        <div>
          <h2>Local runtime</h2>
          <p>Camera frames stay on this device.</p>
        </div>
        <span className={`diagnostics__status${error ? ' diagnostics__status--error' : ''}`}>
          {error ? 'Unavailable' : snapshot ? 'Live' : 'Connecting'}
        </span>
      </div>

      {snapshot && (
        <>
          <div className="diagnostics__metrics">
            <div><span>CPU</span><strong>{snapshot.cpuPercent.toFixed(1)}%</strong></div>
            <div><span>Memory</span><strong>{snapshot.workingSetMb.toFixed(0)} MB</strong></div>
            <div><span>Managed</span><strong>{snapshot.managedMemoryMb.toFixed(0)} MB</strong></div>
            <div><span>Inference avg</span><strong>{snapshot.averageProcessingMilliseconds.toFixed(1)} ms</strong></div>
            <div><span>Last frame</span><strong>{snapshot.lastProcessingMilliseconds.toFixed(1)} ms</strong></div>
            <div><span>Uptime</span><strong>{formatUptime(snapshot.uptimeSeconds)}</strong></div>
            <div><span>Frames</span><strong>{snapshot.framesProcessed}</strong></div>
            <div><span>Faces</span><strong>{snapshot.facesDetected}</strong></div>
            <div><span>No face / errors</span><strong>{snapshot.framesWithoutFace} / {snapshot.errors}</strong></div>
          </div>
          <div className="diagnostics__log">
            <h3>Recent events</h3>
            <ol>
              {snapshot.logs.slice(-12).reverse().map((entry, index) => (
                <li key={`${entry.timestamp}-${index}`}>
                  <time>{new Date(entry.timestamp).toLocaleTimeString()}</time>
                  <span className={`diagnostics__level diagnostics__level--${entry.level.toLowerCase()}`}>{entry.level}</span>
                  <span>{entry.message}</span>
                </li>
              ))}
            </ol>
          </div>
        </>
      )}

      {error && <p className="diagnostics__error" role="status">{error}</p>}
    </aside>
  )
}
