import { render, screen, waitFor } from '@testing-library/react'
import userEvent from '@testing-library/user-event'
import { afterEach, describe, expect, it, vi } from 'vitest'
import { DesktopControlStrip } from './DesktopControlStrip'

afterEach(() => {
  vi.unstubAllGlobals()
})

describe('desktop control strip', () => {
  it('shows live system resources and closes the desktop app from the control bar', async () => {
    const fetchMock = vi.fn(async (input: RequestInfo | URL) => {
      if (String(input) === '/api/health') {
        return {
          ok: true,
          json: async () => ({
            mode: 'desktop',
            diagnosticsPath: '/api/v1/desktop/diagnostics',
            shutdownPath: '/api/v1/desktop/shutdown',
          }),
        } as Response
      }
      if (String(input) === '/api/v1/desktop/diagnostics') {
        return {
          ok: true,
          json: async () => ({
            system: {
              cpuPercent: 63.4,
              memoryUsedMb: 2048,
              memoryTotalMb: 8192,
              temperatureCelsius: 57.5,
              storageUsedGb: 12.5,
              storageTotalGb: 64,
            },
          }),
        } as Response
      }
      return { ok: true } as Response
    })
    vi.stubGlobal('fetch', fetchMock)
    render(<DesktopControlStrip />)

    expect(await screen.findByText('63%')).toBeInTheDocument()
    expect(screen.getByText('2.0 / 8.0 GB')).toBeInTheDocument()
    expect(screen.getByText('58°C')).toBeInTheDocument()
    expect(screen.getByText('12.5 / 64.0 GB')).toBeInTheDocument()

    await userEvent.setup().click(screen.getByRole('button', { name: 'Close app' }))
    await waitFor(() => expect(fetchMock).toHaveBeenCalledWith(
      '/api/v1/desktop/shutdown',
      expect.objectContaining({ method: 'POST' }),
    ))
  })

  it('does not render desktop controls when the native host is unavailable', async () => {
    const fetchMock = vi.fn(async () => ({ ok: false }) as Response)
    vi.stubGlobal('fetch', fetchMock)
    render(<DesktopControlStrip />)

    await waitFor(() => expect(fetchMock).toHaveBeenCalledWith('/api/health'))
    expect(screen.queryByRole('button', { name: 'Close app' })).not.toBeInTheDocument()
  })
})
