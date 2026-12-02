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
import { act, render, screen, within } from '@testing-library/react'
import userEvent from '@testing-library/user-event'
import { afterEach, beforeEach, describe, expect, it, vi } from 'vitest'
import { App } from '../App'
import { TAKEN_TEXT, validate } from './CreateForm'

const user = () => userEvent.setup()

beforeEach(() => {
  window.location.hash = '#/checkin'
})
afterEach(() => vi.unstubAllGlobals())

const known = () => screen.getByRole('button', { name: /a3f9, 9\d percent match/ })
const unknown = () => screen.getByRole('button', { name: /Unknown face/ })

describe('stage', () => {
  it('shows simulated detections with nickname, similarity and an unknown face', () => {
    render(<App />)
    expect(known()).toHaveTextContent(/a3f9/)
    expect(known()).toHaveTextContent(/9\d % match/)
    expect(unknown()).toHaveTextContent('Unknown')
    expect(screen.getByText('No image is stored. Unknown faces are discarded.')).toBeInTheDocument()
    expect(screen.getByRole('button', { name: 'Manual check-in' })).toBeInTheDocument()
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

describe('known face: "Is that you?"', () => {
  it('confirms with Yes, counts the check-in and records feedback', async () => {
    const u = user()
    render(<App />)
    await u.click(known())
    const dialog = screen.getByRole('dialog', { name: 'Is that you, a3f9?' })
    expect(within(dialog).getByRole('button', { name: 'No' })).toBeInTheDocument()
    expect(within(dialog).getByRole('button', { name: 'Not registered yet' })).toBeInTheDocument()
    await u.click(within(dialog).getByRole('button', { name: 'Yes' }))
    expect(screen.queryByRole('dialog')).toBeNull()
    expect(screen.getByRole('status')).toHaveTextContent('You are checked in, a3f9.')
    expect(screen.getByText(/Checked in today:/)).toHaveTextContent('Checked in today: 6')
  })

  it('blocks a second check-in the same day with a friendly message', async () => {
    const u = user()
    render(<App />)
    await u.click(known())
    await u.click(screen.getByRole('button', { name: 'Yes' }))
    await u.click(known())
    await u.click(screen.getByRole('button', { name: 'Yes' }))
    expect(screen.getByRole('status')).toHaveTextContent('a3f9, you are already checked in today. See you at the next meeting.')
    expect(screen.getByText(/Checked in today:/)).toHaveTextContent('Checked in today: 6')
  })

  it('records No and "Not registered yet" without checking in', async () => {
    const u = user()
    render(<App />)
    await u.click(known())
    await u.click(screen.getByRole('button', { name: 'No' }))
    expect(screen.getByRole('status')).toHaveTextContent('not a3f9')
    await u.click(known())
    await u.click(screen.getByRole('button', { name: 'Not registered yet' }))
    expect(screen.getByRole('status')).toHaveTextContent('Ask a moderator')
    expect(screen.getByText(/Checked in today:/)).toHaveTextContent('Checked in today: 5')
  })

  it('closes on Escape and returns focus', async () => {
    const u = user()
    render(<App />)
    known().focus()
    await u.click(known())
    expect(screen.getByRole('dialog')).toBeInTheDocument()
    await u.keyboard('{Escape}')
    expect(screen.queryByRole('dialog')).toBeNull()
    expect(known()).toHaveFocus()
  })

  it('traps focus inside the dialog', async () => {
    const u = user()
    render(<App />)
    await u.click(known())
    const dialog = screen.getByRole('dialog')
    for (let i = 0; i < 8; i++) {
      await u.tab()
      expect(dialog).toContainElement(document.activeElement as HTMLElement)
    }
    await u.tab({ shift: true })
    expect(dialog).toContainElement(document.activeElement as HTMLElement)
  })

  it('closes when the backdrop is clicked', async () => {
    const u = user()
    render(<App />)
    await u.click(known())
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
    await u.click(within(dialog).getByLabelText(/I agree that ORCA stores/))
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
    await u.click(screen.getByLabelText(/I agree that ORCA stores/))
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

  it('starts the local preview, keeps the simulated boxes on top and stops it again', async () => {
    const getUserMedia = vi.fn(async () => stream)
    vi.stubGlobal('navigator', { ...navigator, mediaDevices: { getUserMedia } })
    HTMLMediaElement.prototype.play = vi.fn(async () => undefined)
    const u = user()
    render(<App />)
    await u.click(liveButton())
    expect(getUserMedia).toHaveBeenCalledWith({ video: { facingMode: 'user' }, audio: false })
    expect(await screen.findByLabelText('Live camera preview')).toBeInTheDocument()
    expect(liveButton()).toHaveAttribute('aria-pressed', 'true')
    expect(screen.getByText('Simulated detection on live video')).toBeInTheDocument()
    expect(screen.getByText('Live video stays on this device. Nothing is recorded or uploaded.')).toBeInTheDocument()
    // The full flow works with the camera feed behind the boxes.
    expect(known()).toHaveClass('face--live')
    await u.click(unknown())
    expect(screen.getByRole('dialog', { name: 'New here? Pick your nickname' })).toBeInTheDocument()
    await u.keyboard('{Escape}')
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
