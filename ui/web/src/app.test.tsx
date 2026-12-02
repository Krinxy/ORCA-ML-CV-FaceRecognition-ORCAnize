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
import { describe, expect, it, vi } from 'vitest'
import { App } from './App'
import { parseHash } from './useHashRoute'

const open = (route: string) => {
  window.location.hash = `#/${route}`
  return render(<App />)
}

describe('hash routing', () => {
  it('parses known routes and falls back to home', () => {
    expect(parseHash('#/checkin')).toBe('checkin')
    expect(parseHash('#/dates?x=1')).toBe('dates')
    expect(parseHash('#/nope')).toBe('home')
    expect(parseHash('#main')).toBe('home')
    expect(parseHash('')).toBe('home')
  })

  it('shows five tabs and marks the current page', () => {
    open('ranking')
    const nav = screen.getByRole('navigation', { name: 'Main menu' })
    const labels = within(nav).getAllByRole('link').map((a) => a.textContent)
    expect(labels).toEqual(['Home', 'Check-in', 'Dates', 'Ranking', 'Dashboard'])
    expect(within(nav).getByRole('link', { name: 'Ranking' })).toHaveAttribute('aria-current', 'page')
    expect(screen.getByRole('heading', { level: 1, name: 'Ranking' })).toBeInTheDocument()
  })

  it('switches pages when the hash changes', async () => {
    open('home')
    expect(screen.getByRole('heading', { level: 1, name: 'Build robots. Together.' })).toBeInTheDocument()
    act(() => {
      window.location.hash = '#/dates'
      window.dispatchEvent(new HashChangeEvent('hashchange'))
    })
    expect(await screen.findByRole('heading', { level: 1, name: 'Dates' })).toBeInTheDocument()
  })

  it('has two prominent buttons on the home page that lead to check-in and dates', () => {
    open('home')
    expect(screen.getByRole('link', { name: 'Check in' })).toHaveAttribute('href', '#/checkin')
    expect(screen.getByRole('link', { name: 'See dates' })).toHaveAttribute('href', '#/dates')
  })

  it('skips to the content without touching the route', async () => {
    open('dates')
    await userEvent.setup().click(screen.getByRole('link', { name: 'Skip to content' }))
    expect(screen.getByRole('main')).toHaveFocus()
    expect(window.location.hash).toBe('#/dates')
  })
})

describe('footer version', () => {
  it('shows the version and an available update', async () => {
    vi.stubGlobal('fetch', vi.fn(async () => ({ ok: true, json: async () => ({ current: '0.3.1', latest: '0.4.0', available: true }) })))
    open('home')
    expect(await screen.findByText('Version 0.3.1')).toBeInTheDocument()
    expect(screen.getByText('Update available: 0.4.0')).toBeInTheDocument()
    expect(fetch).toHaveBeenCalledWith('api/version')
  })

  it('shows no update chip when current', async () => {
    vi.stubGlobal('fetch', vi.fn(async () => ({ ok: true, json: async () => ({ current: '0.4.0', latest: '0.4.0', available: false }) })))
    open('home')
    expect(await screen.findByText('Version 0.4.0')).toBeInTheDocument()
    expect(screen.queryByText(/Update available/)).toBeNull()
  })

  it('fails silently when the endpoint is missing', async () => {
    vi.stubGlobal('fetch', vi.fn(async () => ({ ok: false })))
    open('home')
    await waitFor(() => expect(fetch).toHaveBeenCalled())
    expect(screen.queryByText(/Version/)).toBeNull()
    expect(screen.getByText('Mock data')).toBeInTheDocument()
  })
})

describe('dates', () => {
  it('toggles the sign-up and counts the attendees', async () => {
    const user = userEvent.setup()
    open('dates')
    const card = screen.getByRole('article', { name: 'Reading sensors' })
    expect(within(card).getByText(/7 signed up/)).toBeInTheDocument()
    expect(screen.getByText('Thu, 19 March, 6 pm')).toBeInTheDocument()
    await user.click(within(card).getByRole('button', { name: /Sign up for Reading sensors/ }))
    expect(within(card).getByText(/8 signed up/)).toBeInTheDocument()
    expect(within(card).getByText('You are in')).toBeInTheDocument()
    await user.click(within(card).getByRole('button', { name: /Cancel Reading sensors/ }))
    expect(within(card).getByText(/7 signed up/)).toBeInTheDocument()
  })
})

describe('ranking', () => {
  it('switches the period and lists guests and external people separately', async () => {
    const user = userEvent.setup()
    open('ranking')
    expect(screen.getByRole('region', { name: 'Guests' })).toBeInTheDocument()
    expect(screen.getByRole('region', { name: 'External' })).toBeInTheDocument()
    const members = screen.getByRole('region', { name: 'Members' })
    expect(within(members).getAllByRole('listitem')[0]).toHaveTextContent('a3f9')
    await user.click(screen.getByRole('button', { name: 'Semester' }))
    expect(screen.getByRole('button', { name: 'Semester' })).toHaveAttribute('aria-pressed', 'true')
    expect(within(members).getAllByRole('listitem')[0]).toHaveTextContent('k7m2')
    expect(screen.getByText(/not ranked/)).toBeInTheDocument()
  })
})

describe('dashboard', () => {
  it('renders the stat tiles and all four charts', () => {
    open('dashboard')
    expect(screen.getByText('0.62 s')).toBeInTheDocument()
    const titles = Array.from(document.querySelectorAll('svg[role="img"] > title')).map((t) => t.textContent)
    expect(titles).toEqual(['Precision over time', 'Similarity of matches', 'Confirmed and rejected', 'Check-ins per day'])
    expect(screen.getByTestId('threshold-marker')).toHaveTextContent('Threshold: open')
  })
})
