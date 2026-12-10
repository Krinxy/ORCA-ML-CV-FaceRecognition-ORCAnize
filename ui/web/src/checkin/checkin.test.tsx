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
import { act, render, renderHook, screen, waitFor, within } from '@testing-library/react'
import userEvent from '@testing-library/user-event'
import { afterEach, beforeEach, describe, expect, it, vi } from 'vitest'
import { App } from '../App'
import { TAKEN_TEXT, validate } from './CreateForm'
import { faceBoxToStageBox, useMlInference } from './useMlInference'

const user = () => userEvent.setup()

beforeEach(() => {
  window.location.hash = '#/checkin'
})
afterEach(() => {
  vi.useRealTimers()
  vi.restoreAllMocks()
  vi.unstubAllGlobals()
})

const known = () => screen.getByRole('button', { name: /a3f9, 9\d percent match/ })
const candidate = () => screen.getByRole('button', { name: /Candidate domi/ })
const unknown = () => screen.getByRole('button', { name: /Unknown face/ })

async function openCandidateSheet() {
  vi.useFakeTimers()
  render(<App />)
  act(() => vi.advanceTimersByTime(1200 * 4))
  vi.useRealTimers()
  const u = user()
  await u.click(candidate())
  return { dialog: screen.getByRole('dialog', { name: 'Is that you, domi?' }), user: u }
}

describe('stage', () => {
  it('maps a detected face box into the cropped camera preview', () => {
    const box = faceBoxToStageBox(
      { x: 0.25, y: 0.25, width: 0.5, height: 0.5 },
      { videoWidth: 640, videoHeight: 480, clientWidth: 1280, clientHeight: 720 },
    )
    expect(box?.cx).toBeCloseTo(50, 3)
    expect(box?.top).toBeCloseTo(16.6667, 3)
    expect(box?.w).toBeCloseTo(50, 3)
    expect(box?.h).toBeCloseTo(66.6667, 3)
  })

  it('shows simulated detections with nickname, similarity and an unknown face', () => {
    render(<App />)
    expect(known()).toHaveTextContent(/a3f9/)
    expect(known()).toHaveTextContent(/9\d % match/)
    expect(unknown()).toHaveTextContent('Unknown')
    expect(screen.getByText('Frames are not stored. Face vectors are saved only with consent.')).toBeInTheDocument()
    expect(screen.getByRole('button', { name: 'Manual check-in' })).toBeInTheDocument()
  })

  describe('local ML configuration', () => {
    it('uses the configured local routes and inference interval', async () => {
      class TestEventSource {
        static latest: TestEventSource | null = null
        onopen: (() => void) | null = null
        onerror: (() => void) | null = null
        onmessage: ((message: MessageEvent<string>) => void) | null = null
        close = vi.fn()

        constructor(readonly url: string) {
          TestEventSource.latest = this
        }
      }

      vi.stubGlobal('EventSource', TestEventSource)
      vi.stubGlobal('fetch', vi.fn().mockResolvedValue({
        ok: true,
        json: async () => ({
          mode: 'live',
          framePath: '/api/local/frame',
          eventsPath: '/api/local/events',
          enrollPath: '/api/local/enroll',
          diagnosticsPath: '/api/local/diagnostics',
          shutdownPath: '/api/local/shutdown',
          intervalMs: 250,
          maxFrameBytes: 4096,
        }),
      }))
      const setInterval = vi.spyOn(window, 'setInterval')
      const videoRef = { current: null }
      const { result, unmount } = renderHook(() => useMlInference(videoRef, true))

      await waitFor(() => expect(TestEventSource.latest?.url).toBe('/api/local/events'))
      await waitFor(() => expect(TestEventSource.latest?.onopen).toEqual(expect.any(Function)))
      expect(setInterval).toHaveBeenCalledWith(expect.any(Function), 250)
      act(() => TestEventSource.latest?.onopen?.())
      await waitFor(() => expect(result.current.state).toBe('waiting'))
      act(() => TestEventSource.latest?.onmessage?.({
        data: JSON.stringify({
          faces: [
            {
              eventId: 'event-1',
              pseudonym: null,
              candidatePseudonym: 'anna',
              similarity: 0.91,
              capturedAt: '2026-12-10T12:00:00Z',
              camera: 'door',
              faceBox: { x: 0.2, y: 0.1, width: 0.3, height: 0.4 },
            },
            {
              eventId: 'event-2',
              pseudonym: 'ben',
              candidatePseudonym: null,
              similarity: 0.88,
              capturedAt: '2026-12-10T12:00:00Z',
              camera: 'door',
              faceBox: { x: 0.6, y: 0.1, width: 0.2, height: 0.3 },
            },
          ],
        }),
      } as MessageEvent<string>))
      await waitFor(() => expect(result.current.faceEvent?.candidatePseudonym).toBe('anna'))
      expect(result.current.faceEvents).toHaveLength(2)
      unmount()
      expect(TestEventSource.latest?.close).toHaveBeenCalledOnce()
    })
  })

  it('shows only an anonymous count, never a list of people at the door', () => {
    render(<App />)
    expect(screen.getByText(/Checked in today:/)).toHaveTextContent('Checked in today: 5')
    expect(screen.queryByRole('button', { name: 'Recent' })).toBeNull()
    expect(screen.queryByRole('complementary')).toBeNull()
    expect(screen.queryByText(/Recent check-ins/)).toBeNull()
    expect(screen.queryByText(/Mock log/)).toBeNull()
  })

  it('moves to the next simulated scene over time', () => {
    vi.useFakeTimers()
    render(<App />)
    act(() => void vi.advanceTimersByTime(1200 * 4))
    expect(screen.queryByRole('button', { name: /a3f9/ })).toBeNull()
    expect(screen.getByRole('button', { name: /k7m2/ })).toBeInTheDocument()
    vi.useRealTimers()
  })
})

describe('meeting days', () => {
  it('is closed without a meeting: clear state, next date, link to dates, no boxes', async () => {
    const u = user()
    render(<App />)
    await u.click(screen.getByRole('button', { name: 'Mock: meeting day' }))
    expect(screen.getByRole('button', { name: 'Mock: meeting day' })).toHaveAttribute('aria-pressed', 'false')
    expect(screen.getByRole('heading', { name: 'Check-in opens on meeting days' })).toBeInTheDocument()
    expect(screen.getByText('Next date: Thu, 12 March, 6 pm')).toBeInTheDocument()
    expect(screen.getByRole('link', { name: 'See dates' })).toHaveAttribute('href', '#/dates')
    expect(screen.queryByRole('button', { name: /Unknown face/ })).toBeNull()
    expect(screen.queryByRole('button', { name: 'Manual check-in' })).toBeNull()
    await u.click(screen.getByRole('button', { name: 'Mock: meeting day' }))
    expect(screen.queryByRole('heading', { name: 'Check-in opens on meeting days' })).toBeNull()
    expect(unknown()).toBeInTheDocument()
  })
})

describe('network view', () => {
  it('switches between Camera and Network with a segmented tab control', async () => {
    const u = user()
    render(<App />)
    const tabs = screen.getByRole('tablist', { name: 'View' })
    expect(within(tabs).getByRole('tab', { name: 'Camera' })).toHaveAttribute('aria-selected', 'true')
    await u.click(within(tabs).getByRole('tab', { name: 'Network' }))
    expect(screen.getByRole('heading', { name: 'Recognition pipeline (schematic)' })).toBeInTheDocument()
    expect(screen.queryByRole('button', { name: 'Start camera' })).toBeNull()
    expect(screen.queryByRole('button', { name: /Unknown face/ })).toBeNull()
    expect(screen.getByText(/Checked in today/)).toBeInTheDocument()
    await u.keyboard('{ArrowLeft}')
    expect(within(tabs).getByRole('tab', { name: 'Camera' })).toHaveAttribute('aria-selected', 'true')
    expect(unknown()).toBeInTheDocument()
  })
})

describe('recognition confidence threshold', () => {
  it('checks in immediately for a high-confidence match', async () => {
    const u = user()
    render(<App />)
    await u.click(known())
    expect(screen.queryByRole('dialog')).toBeNull()
    expect(screen.getByRole('status')).toHaveTextContent('You are checked in, a3f9.')
    expect(screen.getByText(/Checked in today:/)).toHaveTextContent('Checked in today: 6')
  })

  it('blocks a second check-in the same day with a friendly message', async () => {
    const u = user()
    render(<App />)
    await u.click(known())
    await u.click(known())
    expect(screen.getByRole('status')).toHaveTextContent('a3f9, you are already checked in today. See you at the next meeting.')
    expect(screen.getByText(/Checked in today:/)).toHaveTextContent('Checked in today: 6')
  })

  it('asks about a low-confidence candidate and offers profile creation when it is not them', async () => {
    const { dialog, user: u } = await openCandidateSheet()
    expect(within(dialog).getByText(/closest match is domi with 72 % similarity/)).toBeInTheDocument()
    await u.click(within(dialog).getByRole('button', { name: 'Not you? Create profile' }))
    expect(screen.getByRole('dialog', { name: 'New here? Pick your nickname' })).toBeInTheDocument()
    expect(screen.getByText(/Checked in today:/)).toHaveTextContent('Checked in today: 5')
  })

  it('checks in when the person confirms a low-confidence candidate', async () => {
    const { dialog, user: u } = await openCandidateSheet()
    await u.click(within(dialog).getByRole('button', { name: "Yes, that's me" }))
    expect(screen.getByRole('status')).toHaveTextContent('You are checked in, domi.')
    expect(screen.getByText(/Checked in today:/)).toHaveTextContent('Checked in today: 6')
  })

  it('closes on Escape and returns focus', async () => {
    const { dialog, user: u } = await openCandidateSheet()
    expect(dialog).toBeInTheDocument()
    await u.keyboard('{Escape}')
    expect(screen.queryByRole('dialog')).toBeNull()
    expect(candidate()).toHaveFocus()
  })

  it('traps focus inside the dialog', async () => {
    const { dialog, user: u } = await openCandidateSheet()
    for (let i = 0; i < 8; i++) {
      await u.tab()
      expect(dialog).toContainElement(document.activeElement as HTMLElement)
    }
    await u.tab({ shift: true })
    expect(dialog).toContainElement(document.activeElement as HTMLElement)
  })

  it('closes when the backdrop is clicked', async () => {
    const { user: u } = await openCandidateSheet()
    await u.click(document.querySelector('.overlay__scrim') as HTMLElement)
    expect(screen.queryByRole('dialog')).toBeNull()
  })
})

describe('unknown face: "New here?"', () => {
  it('validates the form and explains each problem next to the field', async () => {
    const u = user()
    render(<App />)
    await u.click(unknown())
    const dialog = screen.getByRole('dialog', { name: 'New here? Pick your nickname' })
    expect(within(dialog).getByRole('img', { name: 'QR code placeholder' })).toBeInTheDocument()
    expect(within(dialog).getByText('or scan the code, link valid 15 minutes')).toBeInTheDocument()
    expect(within(dialog).getByText(/Only people at the meeting know it/)).toBeInTheDocument()
    await u.click(within(dialog).getByRole('button', { name: 'Create nickname' }))
    expect(within(dialog).getByText('Use 3 to 12 lowercase letters or digits.')).toBeInTheDocument()
    expect(within(dialog).getByText('Choose your course group.')).toBeInTheDocument()
    expect(within(dialog).getByText('Enter the 6-character code word from the meeting.')).toBeInTheDocument()
    expect(within(dialog).getByText('Consent is required to join.')).toBeInTheDocument()
    expect(within(dialog).getByLabelText('Your nickname')).toHaveAttribute('aria-invalid', 'true')
    expect(within(dialog).getByLabelText('Your nickname')).toHaveFocus()
  })

  it('checks the nickname while typing and suggests a free one', async () => {
    const u = user()
    render(<App />)
    await u.click(unknown())
    const field = screen.getByLabelText('Your nickname')
    await u.type(field, 'A3F9')
    expect(screen.getByText('That nickname is taken. Pick another.')).toBeInTheDocument()
    expect(field).toHaveAttribute('aria-invalid', 'true')
    await u.click(screen.getByRole('button', { name: 'Try a3f92' }))
    expect(field).toHaveValue('a3f92')
    expect(screen.queryByText('That nickname is taken. Pick another.')).toBeNull()
    await u.clear(field)
    await u.type(field, 'pixel')
    expect(screen.getByText('That nickname is taken. Pick another.')).toBeInTheDocument()
  })

  it('creates a nickname, checks the new member in and offers ranking opt-in', async () => {
    const u = user()
    render(<App />)
    await u.click(unknown())
    const dialog = screen.getByRole('dialog')
    await u.type(within(dialog).getByLabelText('Your nickname'), 'neo7')
    await u.selectOptions(within(dialog).getByLabelText('Course group'), 'KIK')
    await u.click(within(dialog).getByLabelText('zh'))
    await u.type(within(dialog).getByLabelText('Meeting code word'), 'ab-12cd34')
    expect(within(dialog).getByLabelText('Meeting code word')).toHaveValue('ab12cd')
    await u.click(within(dialog).getByLabelText(/I agree that live mode stores/))
    await u.click(within(dialog).getByLabelText(/Show my nickname in the ranking/))
    await u.click(within(dialog).getByRole('button', { name: 'Create nickname' }))
    expect(screen.queryByRole('dialog')).toBeNull()
    expect(screen.getByRole('status')).toHaveTextContent('Welcome, neo7. You are checked in.')
    expect(screen.getByText(/Checked in today:/)).toHaveTextContent('Checked in today: 6')
  })

  it('validate() accepts a complete form and rejects taken nicknames', () => {
    expect(validate({ pseudonym: 'fresh', group: 'WIN', code: 'abc123', consent: true }, () => false)).toEqual({})
    expect(validate({ pseudonym: 'a3f9', group: 'WIN', code: 'abc123', consent: true }, (n) => n === 'a3f9').pseudonym).toBe(TAKEN_TEXT)
  })
})

describe('manual check-in (+)', () => {
  it('searches the nickname list, selects and confirms, without showing who is checked in', async () => {
    const u = user()
    render(<App />)
    await u.click(screen.getByRole('button', { name: 'Manual check-in' }))
    const dialog = screen.getByRole('dialog', { name: 'Manual check-in' })
    const confirm = within(dialog).getByRole('button', { name: 'Check in' })
    expect(confirm).toBeDisabled()
    expect(within(dialog).getByText('Members')).toBeInTheDocument()
    expect(within(dialog).getByText('Guests')).toBeInTheDocument()
    expect(within(dialog).getByText('External')).toBeInTheDocument()
    expect(within(dialog).queryByText('Checked in')).toBeNull()
    await u.type(within(dialog).getByRole('searchbox', { name: 'Search nickname' }), 'x')
    expect(within(dialog).queryByText('a3f9')).toBeNull()
    await u.click(within(dialog).getByRole('radio', { name: 'x8v2' }))
    expect(confirm).toBeEnabled()
    await u.click(confirm)
    expect(screen.getByRole('status')).toHaveTextContent('x8v2 is checked in.')
  })

  it('says so when nothing matches and when someone is already checked in', async () => {
    const u = user()
    render(<App />)
    await u.click(screen.getByRole('button', { name: 'Manual check-in' }))
    await u.type(screen.getByRole('searchbox'), 'zzzz')
    expect(screen.getByText('No nickname found. Try the New tab.')).toBeInTheDocument()
    await u.clear(screen.getByRole('searchbox'))
    await u.click(screen.getByRole('radio', { name: /k7m2/ }))
    await u.click(screen.getByRole('button', { name: 'Check in' }))
    expect(screen.getByRole('status')).toHaveTextContent('k7m2 is already checked in today.')
  })

  it('switches tabs with the arrow keys and creates a member in the New tab', async () => {
    const u = user()
    render(<App />)
    await u.click(screen.getByRole('button', { name: 'Manual check-in' }))
    screen.getByRole('tab', { name: 'Nickname' }).focus()
    await u.keyboard('{ArrowRight}')
    expect(screen.getByRole('tab', { name: 'New' })).toHaveAttribute('aria-selected', 'true')
    expect(screen.getByRole('tabpanel')).toBeInTheDocument()
    await u.type(screen.getByLabelText('Your nickname'), 'robo9')
    await u.selectOptions(screen.getByLabelText('Course group'), 'APR')
    await u.type(screen.getByLabelText('Meeting code word'), 'zx81qw')
    await u.click(screen.getByLabelText(/I agree that live mode stores/))
    await u.click(screen.getByRole('button', { name: 'Create nickname' }))
    expect(screen.getByRole('status')).toHaveTextContent('Welcome, robo9')
  })
})

describe('camera: live and mock', () => {
  const track = { stop: vi.fn(), onended: null as null | (() => void) }
  const stream = { getTracks: () => [track], getVideoTracks: () => [track] }
  const liveButton = () => screen.getByRole('button', { name: 'Live camera' })
  const mockButton = () => screen.getByRole('button', { name: 'Mock' })
  const fail = (name: string) => vi.fn(async () => Promise.reject(Object.assign(new Error(name), { name })))

  it('starts in mock mode with simulated faces and says so', () => {
    render(<App />)
    expect(mockButton()).toHaveAttribute('aria-pressed', 'true')
    expect(screen.getByText('Mock view, simulated detection')).toBeInTheDocument()
    expect(known()).toBeInTheDocument()
    expect(screen.queryByLabelText('Live camera preview')).toBeNull()
  })

  it('only detects and requests the local camera after entering Check-in', async () => {
    const getUserMedia = vi.fn(async () => stream)
    vi.stubGlobal('navigator', { ...navigator, mediaDevices: { getUserMedia } })
    vi.stubGlobal('EventSource', undefined)
    vi.stubGlobal('fetch', vi.fn(async (url: string) => ({
      ok: true,
      headers: { get: () => 'application/json' },
      json: async () => url === '/api/v1/ml/config'
        ? {
          mode: 'live',
          framePath: '/api/v1/ml/frame',
          eventsPath: '/api/v1/ml/events',
          enrollPath: '/api/v1/ml/enroll',
          diagnosticsPath: '/api/v1/desktop/diagnostics',
          shutdownPath: '/api/v1/desktop/shutdown',
          intervalMs: 200,
          maxFrameBytes: 2097152,
        }
        : { current: 'desktop', latest: 'desktop', available: false },
    })))
    HTMLMediaElement.prototype.play = vi.fn(async () => undefined)
    window.location.hash = '#/home'
    render(<App />)
    expect(getUserMedia).not.toHaveBeenCalled()
    expect(fetch).not.toHaveBeenCalledWith('/api/v1/ml/config')

    act(() => {
      window.location.hash = '#/checkin'
      window.dispatchEvent(new HashChangeEvent('hashchange'))
    })
    expect(await screen.findByLabelText('Live camera preview')).toBeInTheDocument()
    expect(fetch).toHaveBeenCalledWith('/api/v1/ml/config')
    expect(getUserMedia).toHaveBeenCalledOnce()
  })

  it('starts the local preview without displaying simulated detections and stops it again', async () => {
    const getUserMedia = vi.fn(async () => stream)
    vi.stubGlobal('navigator', { ...navigator, mediaDevices: { getUserMedia } })
    vi.stubGlobal('EventSource', undefined)
    HTMLMediaElement.prototype.play = vi.fn(async () => undefined)
    const u = user()
    render(<App />)
    await u.click(liveButton())
    expect(getUserMedia).toHaveBeenCalledWith({ video: { facingMode: 'user' }, audio: false })
    expect(await screen.findByLabelText('Live camera preview')).toBeInTheDocument()
    expect(liveButton()).toHaveAttribute('aria-pressed', 'true')
    expect(screen.getByText('Local ML pipeline')).toBeInTheDocument()
    expect(screen.getByText('The local ML service is only available in the desktop app.')).toBeInTheDocument()
    expect(screen.queryByRole('button', { name: /Unknown face/ })).toBeNull()
    expect(screen.queryByRole('button', { name: /a3f9, 9\d percent match/ })).toBeNull()
    await u.click(screen.getByRole('button', { name: 'Stop camera' }))
    expect(screen.queryByLabelText('Live camera preview')).toBeNull()
    expect(track.stop).toHaveBeenCalled()
    expect(mockButton()).toHaveAttribute('aria-pressed', 'true')
  })

  it('goes back to mock and releases the camera when Mock is chosen', async () => {
    vi.stubGlobal('navigator', { ...navigator, mediaDevices: { getUserMedia: vi.fn(async () => stream) } })
    const u = user()
    render(<App />)
    await u.click(liveButton())
    await screen.findByLabelText('Live camera preview')
    await u.click(mockButton())
    expect(screen.queryByLabelText('Live camera preview')).toBeNull()
  })

  it.each([
    ['NotAllowedError', 'Camera blocked'],
    ['NotFoundError', 'No camera found'],
    ['NotReadableError', 'Camera in use'],
    ['SomethingElse', 'Camera did not start'],
  ])('explains %s and offers a retry', async (name, title) => {
    const getUserMedia = fail(name)
    vi.stubGlobal('navigator', { ...navigator, mediaDevices: { getUserMedia } })
    const u = user()
    render(<App />)
    await u.click(liveButton())
    expect(await screen.findByRole('heading', { name: title })).toBeInTheDocument()
    expect(screen.getByRole('alert')).toBeInTheDocument()
    expect(screen.queryByRole('button', { name: /Unknown face/ })).toBeNull()
    getUserMedia.mockImplementationOnce(async () => stream as never)
    await u.click(screen.getByRole('button', { name: 'Retry' }))
    expect(await screen.findByLabelText('Live camera preview')).toBeInTheDocument()
    expect(getUserMedia).toHaveBeenCalledTimes(2)
  })

  it('says the browser cannot use the camera and offers the mock view', async () => {
    vi.stubGlobal('navigator', { ...navigator, mediaDevices: undefined })
    const u = user()
    render(<App />)
    await u.click(liveButton())
    expect(screen.getByRole('heading', { name: 'Camera not available here' })).toBeInTheDocument()
    await u.click(screen.getByRole('button', { name: 'Use mock' }))
    expect(screen.queryByRole('alert')).toBeNull()
    expect(known()).toBeInTheDocument()
  })

  it('reports a camera that disappears', async () => {
    vi.stubGlobal('navigator', { ...navigator, mediaDevices: { getUserMedia: vi.fn(async () => stream) } })
    const u = user()
    render(<App />)
    await u.click(liveButton())
    await screen.findByLabelText('Live camera preview')
    act(() => track.onended?.())
    expect(await screen.findByRole('heading', { name: 'Camera in use' })).toBeInTheDocument()
  })
})

describe('fullscreen', () => {
  it('toggles fullscreen when the browser supports it', async () => {
    const request = vi.fn(async () => undefined)
    document.documentElement.requestFullscreen = request
    HTMLElement.prototype.requestFullscreen = request
    const u = user()
    render(<App />)
    await u.click(screen.getByRole('button', { name: 'Fullscreen' }))
    expect(request).toHaveBeenCalled()
    Object.defineProperty(document, 'fullscreenElement', { configurable: true, get: () => document.body })
    act(() => void document.dispatchEvent(new Event('fullscreenchange')))
    expect(screen.getByRole('button', { name: 'Fullscreen' })).toHaveAttribute('aria-pressed', 'true')
    document.exitFullscreen = vi.fn(async () => undefined)
    await u.click(screen.getByRole('button', { name: 'Fullscreen' }))
    expect(document.exitFullscreen).toHaveBeenCalled()
    Object.defineProperty(document, 'fullscreenElement', { configurable: true, get: () => null })
  })
})
