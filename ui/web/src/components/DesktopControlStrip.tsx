import { useEffect, useState } from 'react'
import { DesktopShutdownButton } from './DesktopShutdownButton'
import { DesktopSystemStatus } from './DesktopSystemStatus'

interface DesktopControlPaths {
  diagnosticsPath: string
  shutdownPath: string
}

function readControlPaths(value: unknown): DesktopControlPaths | null {
  if (typeof value !== 'object' || value === null) return null
  const health = value as Record<string, unknown>
  if (health.mode !== 'desktop') return null
  const { diagnosticsPath, shutdownPath } = health
  if (typeof diagnosticsPath !== 'string' || !diagnosticsPath.startsWith('/api/')) return null
  if (typeof shutdownPath !== 'string' || !shutdownPath.startsWith('/api/')) return null
  return { diagnosticsPath, shutdownPath }
}

export function DesktopControlStrip() {
  const [paths, setPaths] = useState<DesktopControlPaths | null>(null)

  useEffect(() => {
    let cancelled = false
    const discoverDesktop = async () => {
      try {
        const response = await fetch('/api/health')
        if (!response.ok) return
        const health: unknown = await response.json()
        const nextPaths = readControlPaths(health)
        if (!cancelled && nextPaths) setPaths(nextPaths)
      } catch {
        // The regular website has no embedded desktop control API.
      }
    }
    void discoverDesktop()
    return () => {
      cancelled = true
    }
  }, [])

  if (!paths) return null

  return (
    <div className="desktop-control-strip" role="group" aria-label="Device status and app controls">
      <DesktopSystemStatus diagnosticsPath={paths.diagnosticsPath} />
      <DesktopShutdownButton shutdownPath={paths.shutdownPath} className="desktop-control-strip__power" compact />
    </div>
  )
}
