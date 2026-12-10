import { render, screen } from '@testing-library/react'
import { afterEach, describe, expect, it, vi } from 'vitest'
import { TabBar } from './TabBar'

afterEach(() => {
  vi.unstubAllGlobals()
})

describe('tab bar desktop controls', () => {
  it('shows the power control on every route', async () => {
    vi.stubGlobal('fetch', vi.fn(async () => ({
      ok: true,
      json: async () => ({
        mode: 'desktop',
        diagnosticsPath: '/api/v1/desktop/diagnostics',
        shutdownPath: '/api/v1/desktop/shutdown',
      }),
    }) as Response))

    const { rerender } = render(<TabBar route="home" />)
    for (const route of ['home', 'checkin', 'dates', 'dashboard'] as const) {
      rerender(<TabBar route={route} />)
      expect(await screen.findByRole('button', { name: 'Close app' })).toBeInTheDocument()
    }
  })
})
