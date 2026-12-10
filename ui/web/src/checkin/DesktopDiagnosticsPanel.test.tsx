import { render, screen } from '@testing-library/react'
import { afterEach, describe, expect, it, vi } from 'vitest'
import { DesktopDiagnosticsPanel } from './DesktopDiagnosticsPanel'

afterEach(() => {
  vi.unstubAllGlobals()
})

describe('desktop diagnostics', () => {
  it('shows local runtime metrics without adding an app shutdown control', async () => {
    const fetchMock = vi.fn(async (input: RequestInfo | URL) => {
      if (String(input) === '/api/v1/ml/config') {
        return {
          ok: true,
          json: async () => ({
            mode: 'live',
            framePath: '/api/v1/ml/frame',
            eventsPath: '/api/v1/ml/events',
            enrollPath: '/api/v1/ml/enroll',
            diagnosticsPath: '/api/v1/desktop/diagnostics',
            shutdownPath: '/api/v1/desktop/shutdown',
            intervalMs: 200,
            maxFrameBytes: 2_097_152,
          }),
        } as Response
      }
      if (String(input) === '/api/v1/desktop/diagnostics') {
        return {
          ok: true,
          json: async () => ({
            uptimeSeconds: 75,
            cpuPercent: 12.5,
            workingSetMb: 128,
            managedMemoryMb: 42,
            framesProcessed: 10,
            facesDetected: 2,
            framesWithoutFace: 8,
            errors: 0,
            averageProcessingMilliseconds: 31.4,
            lastProcessingMilliseconds: 29.8,
            lastFrameAt: '2026-12-10T12:00:00Z',
            logs: [{ timestamp: '2026-12-10T12:00:00Z', level: 'Information', message: 'Processed 10 frames.' }],
          }),
        } as Response
      }
      return { ok: true } as Response
    })
    vi.stubGlobal('fetch', fetchMock)
    render(<DesktopDiagnosticsPanel />)

    expect(await screen.findByText('12.5%')).toBeInTheDocument()
    expect(screen.getByText('128 MB')).toBeInTheDocument()
    expect(screen.getByText('Processed 10 frames.')).toBeInTheDocument()
    expect(screen.queryByRole('button', { name: 'Close app' })).not.toBeInTheDocument()
    expect(fetchMock).not.toHaveBeenCalledWith('/api/v1/desktop/shutdown', expect.anything())
  })
})
