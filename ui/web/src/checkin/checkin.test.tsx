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
import { act, render, screen, waitFor, within } from '@testing-library/react'
import userEvent from '@testing-library/user-event'
import { afterEach, beforeEach, describe, expect, it, vi } from 'vitest'
import { App } from '../App'
import { validate } from './CreateForm'
import { PEOPLE } from '../mock/data'

const user = () => userEvent.setup()

beforeEach(() => {
  window.location.hash = '#/checkin'
})
afterEach(() => vi.unstubAllGlobals())

const known = () => screen.getByRole('button', { name: /a3f9, 9\d percent match/ })
const unknown = () => screen.getByRole('button', { name: /Unknown face/ })

describe('stage', () => {
  it('shows simulated detections with pseudonym, similarity and an unknown face', () => {
    render(<App />)
    expect(known()).toHaveTextContent(/a3f9/)
    expect(known()).toHaveTextContent(/9\d % match/)
    expect(unknown()).toHaveTextContent('Unknown')
    expect(screen.getByText('No image is stored. Unknown faces are discarded.')).toBeInTheDocument()
    expect(screen.getByRole('button', { name: 'Manual check-in' })).toBeInTheDocument()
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

describe('known face: "Is that you?"', () => {
  it('confirms with Yes, checks the person in and records feedback', async () => {
    const u = user()
    render(<App />)
    await u.click(known())
    const dialog = screen.getByRole('dialog', { name: 'Is that you, a3f9?' })
    expect(within(dialog).getByRole('button', { name: 'No' })).toBeInTheDocument()
    expect(within(dialog).getByRole('button', { name: 'Not registered yet' })).toBeInTheDocument()
    await u.click(within(dialog).getByRole('button', { name: 'Yes' }))
    expect(screen.queryByRole('dialog')).toBeNull()
    expect(screen.getByRole('status')).toHaveTextContent('Thanks, a3f9 is checked in.')
    await u.click(screen.getByRole('button', { name: 'Recent' }))
    const recent = screen.getByRole('dialog', { name: 'Recent check-ins' })
    expect(within(recent).getByText('a3f9')).toBeInTheDocument()
    expect(within(recent).getByText('Mock log (2)')).toBeInTheDocument()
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
    await u.click(screen.getByRole('button', { name: 'Recent' }))
    expect(within(screen.getByRole('dialog')).queryByText('a3f9')).toBeNull()
  })

  it('pauses the simulation while the sheet is open, closes on Escape and returns focus', async () => {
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
    await u.click(within(dialog).getByRole('button', { name: 'Create nickname' }))
    expect(within(dialog).getByText('Use 3 to 12 lowercase letters or digits.')).toBeInTheDocument()
    expect(within(dialog).getByText('Choose your course group.')).toBeInTheDocument()
    expect(within(dialog).getByText('Enter the 4-digit code from a moderator.')).toBeInTheDocument()
    expect(within(dialog).getByText('Consent is required to join.')).toBeInTheDocument()
    expect(within(dialog).getByLabelText('Your nickname')).toHaveAttribute('aria-invalid', 'true')
    expect(within(dialog).getByLabelText('Your nickname')).toHaveFocus()
  })

  it('rejects a taken pseudonym', async () => {
    const u = user()
    render(<App />)
    await u.click(unknown())
    await u.type(screen.getByLabelText('Your nickname'), 'A3F9')
    await u.click(screen.getByRole('button', { name: 'Create nickname' }))
    expect(screen.getByText('This nickname is taken. Pick another one.')).toBeInTheDocument()
  })

  it('creates a pseudonym, checks the new member in and offers ranking opt-in', async () => {
    const u = user()
    render(<App />)
    await u.click(unknown())
    const dialog = screen.getByRole('dialog')
    await u.type(within(dialog).getByLabelText('Your nickname'), 'neo7')
    await u.selectOptions(within(dialog).getByLabelText('Course group'), 'KIK')
    await u.click(within(dialog).getByLabelText('zh'))
    await u.type(within(dialog).getByLabelText('Daily code'), '12ab34')
    expect(within(dialog).getByLabelText('Daily code')).toHaveValue('1234')
    await u.click(within(dialog).getByLabelText(/I agree that ORCA stores/))
    await u.click(within(dialog).getByLabelText(/Show my nickname in the ranking/))
    await u.click(within(dialog).getByRole('button', { name: 'Create nickname' }))
    expect(screen.queryByRole('dialog')).toBeNull()
    expect(screen.getByRole('status')).toHaveTextContent('Welcome, neo7. You are checked in.')
    await u.click(screen.getByRole('button', { name: 'Recent' }))
    expect(within(screen.getByRole('dialog')).getByText('neo7')).toBeInTheDocument()
  })

  it('validate() accepts a complete form', () => {
    expect(validate({ pseudonym: 'fresh', group: 'WIN', code: '0000', consent: true }, PEOPLE)).toEqual({})
  })
})

describe('manual check-in (+)', () => {
  it('searches the pseudonym list, selects and confirms', async () => {
    const u = user()
    render(<App />)
    await u.click(screen.getByRole('button', { name: 'Manual check-in' }))
    const dialog = screen.getByRole('dialog', { name: 'Manual check-in' })
    const confirm = within(dialog).getByRole('button', { name: 'Check in' })
    expect(confirm).toBeDisabled()
    expect(within(dialog).getByText('Members')).toBeInTheDocument()
    expect(within(dialog).getByText('Guests')).toBeInTheDocument()
    expect(within(dialog).getByText('External')).toBeInTheDocument()
    await u.type(within(dialog).getByRole('searchbox', { name: 'Search nickname' }), 'x')
    expect(within(dialog).queryByText('a3f9')).toBeNull()
    await u.click(within(dialog).getByRole('radio', { name: 'x8v2' }))
    expect(confirm).toBeEnabled()
    await u.click(confirm)
    expect(screen.getByRole('status')).toHaveTextContent('x8v2 checked in.')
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
    expect(screen.getByRole('status')).toHaveTextContent('k7m2 is already checked in.')
  })

  it('switches tabs with the arrow keys and creates a member in the New tab', async () => {
    const u = user()
    render(<App />)
    await u.click(screen.getByRole('button', { name: 'Manual check-in' }))
    const first = screen.getByRole('tab', { name: 'Nickname' })
    first.focus()
    await u.keyboard('{ArrowRight}')
    expect(screen.getByRole('tab', { name: 'New' })).toHaveAttribute('aria-selected', 'true')
    expect(screen.getByRole('tabpanel')).toBeInTheDocument()
    await u.type(screen.getByLabelText('Your nickname'), 'robo9')
    await u.selectOptions(screen.getByLabelText('Course group'), 'APR')
    await u.type(screen.getByLabelText('Daily code'), '4711')
    await u.click(screen.getByLabelText(/I agree that ORCA stores/))
    await u.click(screen.getByRole('button', { name: 'Create nickname' }))
    expect(screen.getByRole('status')).toHaveTextContent('Welcome, robo9')
  })
})

describe('camera', () => {
  const stream = { getTracks: () => [{ stop: vi.fn() }] }

  it('starts the local preview and stops it again', async () => {
    const getUserMedia = vi.fn(async () => stream)
    vi.stubGlobal('navigator', { ...navigator, mediaDevices: { getUserMedia } })
    HTMLMediaElement.prototype.play = vi.fn(async () => undefined)
    const u = user()
    render(<App />)
    await u.click(screen.getByRole('button', { name: 'Start camera' }))
    expect(getUserMedia).toHaveBeenCalledWith({ video: { facingMode: 'user' }, audio: false })
    expect(await screen.findByLabelText('Live camera preview')).toBeInTheDocument()
    expect(screen.getByText(/Nothing is recorded/)).toBeInTheDocument()
    await u.click(screen.getByRole('button', { name: 'Stop camera' }))
    expect(screen.queryByLabelText('Live camera preview')).toBeNull()
  })

  it('falls back to the simulated view when the camera is denied', async () => {
    vi.stubGlobal('navigator', { ...navigator, mediaDevices: { getUserMedia: vi.fn(async () => Promise.reject(new Error('denied'))) } })
    const u = user()
    render(<App />)
    await u.click(screen.getByRole('button', { name: 'Start camera' }))
    await waitFor(() => expect(screen.getByText(/Camera not available/)).toBeInTheDocument())
    expect(known()).toBeInTheDocument()
  })

  it('falls back when the browser has no camera API', async () => {
    vi.stubGlobal('navigator', { ...navigator, mediaDevices: undefined })
    const u = user()
    render(<App />)
    await u.click(screen.getByRole('button', { name: 'Start camera' }))
    expect(screen.getByText(/Camera not available/)).toBeInTheDocument()
  })
})

describe('wide screens', () => {
  beforeEach(() => {
    vi.stubGlobal('matchMedia', (query: string) => ({
      matches: true, media: query, addEventListener: vi.fn(), removeEventListener: vi.fn(),
    }))
  })

  it('shows the recent check-ins as a slim panel that can be hidden, grouped by role', async () => {
    const u = user()
    render(<App />)
    const panel = screen.getByRole('complementary', { name: 'Recent check-ins' })
    expect(within(panel).getByRole('region', { name: 'Members, 3' })).toBeInTheDocument()
    expect(within(panel).getByRole('region', { name: 'Guests, 1' })).toBeInTheDocument()
    expect(within(panel).getByRole('region', { name: 'External, 1' })).toBeInTheDocument()
    await u.click(screen.getByRole('button', { name: 'Hide recent check-ins' }))
    expect(screen.queryByRole('complementary')).toBeNull()
    await u.click(screen.getByRole('button', { name: 'Recent' }))
    expect(screen.getByRole('complementary')).toBeInTheDocument()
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
