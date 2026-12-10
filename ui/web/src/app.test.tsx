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
import { afterEach, describe, expect, it, vi } from 'vitest'
import { App } from './App'
import { parseHash } from './useHashRoute'

const open = (route: string) => {
  window.location.hash = `#/${route}`
  return render(<App />)
}

afterEach(() => {
  vi.unstubAllGlobals()
})

describe('hash routing', () => {
  it('parses known routes, keeps #/ranking as an alias for dates and falls back to home', () => {
    expect(parseHash('#/checkin')).toBe('checkin')
    expect(parseHash('#/dates?x=1')).toBe('dates')
    expect(parseHash('#/ranking')).toBe('dates')
    expect(parseHash('#/nope')).toBe('home')
    expect(parseHash('#main')).toBe('home')
    expect(parseHash('')).toBe('home')
  })

  it('shows four tabs and marks the current page', () => {
    open('dashboard')
    const nav = screen.getByRole('navigation', { name: 'Main menu' })
    expect(within(nav).getAllByRole('link').map((a) => a.textContent)).toEqual(['Home', 'Check-in', 'Dates', 'Dashboard'])
    expect(within(nav).getByRole('link', { name: 'Dashboard' })).toHaveAttribute('aria-current', 'page')
    expect(screen.getByRole('heading', { level: 1, name: 'Dashboard' })).toBeInTheDocument()
  })

  it('opens the dates page with the ranking for the old ranking link', () => {
    const scroll = vi.fn()
    Element.prototype.scrollIntoView = scroll
    open('ranking')
    expect(screen.getByRole('link', { name: 'Dates' })).toHaveAttribute('aria-current', 'page')
    expect(screen.getByRole('heading', { name: 'Ranking' })).toBeInTheDocument()
    expect(scroll).toHaveBeenCalled()
  })

  it('switches pages when the hash changes', async () => {
    open('home')
    expect(screen.getByRole('heading', { level: 1, name: 'Build robots. Together.' })).toBeInTheDocument()
    act(() => {
      window.location.hash = '#/dates'
      window.dispatchEvent(new HashChangeEvent('hashchange'))
    })
    expect(await screen.findByRole('heading', { level: 1, name: 'Dates and ranking' })).toBeInTheDocument()
  })

  it('skips to the content without touching the route', async () => {
    open('dates')
    await userEvent.setup().click(screen.getByRole('link', { name: 'Skip to content' }))
    expect(screen.getByRole('main')).toHaveFocus()
    expect(window.location.hash).toBe('#/dates')
  })
})

describe('home', () => {
  it('has two prominent buttons that lead to check-in and dates', () => {
    open('home')
    expect(screen.getByRole('link', { name: 'Check in' })).toHaveAttribute('href', '#/checkin')
    expect(screen.getByRole('link', { name: 'See dates' })).toHaveAttribute('href', '#/dates')
  })

  it('hides the desktop shutdown control when no desktop API is available', () => {
    open('home')
    expect(screen.queryByRole('button', { name: 'Close app' })).not.toBeInTheDocument()
  })

  it('shows no photo box until a workshop photo exists, then shows the photo', async () => {
    const Real = window.Image
    let loaded: (() => void) | null = null
    class FakeImage {
      onload: (() => void) | null = null
      set src(_v: string) {
        loaded = () => this.onload?.()
      }
    }
    window.Image = FakeImage as unknown as typeof Image
    open('home')
    expect(document.querySelector('.photo')).toBeNull()
    expect(screen.queryByText(/Photo from the workshop/)).toBeNull()
    expect(document.querySelector('.home__grid--photo')).toBeNull()
    act(() => loaded?.())
    expect(await screen.findByRole('img', { name: 'From the workshop' })).toHaveAttribute('src', expect.stringContaining('brand/workshop.jpg'))
    expect(document.querySelector('.home__grid--photo')).not.toBeNull()
    window.Image = Real
  })

  it('talks about ORCA and the weekly round, uses the real signet and has no logo explanation', () => {
    open('home')
    expect(screen.getByRole('heading', { name: 'About ORCA' })).toBeInTheDocument()
    expect(screen.getByText('Who')).toBeInTheDocument()
    expect(screen.getByText('Where')).toBeInTheDocument()
    expect(screen.getByText('What')).toBeInTheDocument()
    expect(screen.getByRole('heading', { name: 'Our weekly round' })).toBeInTheDocument()
    expect(screen.queryByText(/logo in four letters/i)).toBeNull()
    const signet = document.querySelector('.hero__signet')
    expect(signet).toHaveAttribute('src', expect.stringContaining('brand/orca-signet-tone.png'))
    expect(signet?.getAttribute('width')).toBe(signet?.getAttribute('height'))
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

describe('dates and ranking on one page', () => {
  it('lists the meetings by calendar week, at most two per week', () => {
    open('dates')
    expect(screen.getAllByRole('region', { name: /^KW \d+$/ }).map((r) => r.getAttribute('aria-label'))).toEqual(['KW 11', 'KW 12', 'KW 13', 'KW 14'])
    for (const week of screen.getAllByRole('region', { name: /^KW \d+$/ })) expect(within(week).getAllByRole('article').length).toBeLessThanOrEqual(2)
    const row = screen.getByRole('article', { name: 'Reading sensors' })
    expect(within(row).getByText('Thu, 19 March')).toBeInTheDocument()
    expect(within(row).getByText('6 pm')).toBeInTheDocument()
    expect(within(row).getByText(/7 signed up/)).toBeInTheDocument()
    expect(within(row).getByRole('button', { name: /Sign up for Reading sensors/ })).toHaveTextContent('Open for 22 h')
  })

  it('shows no rules text block', () => {
    open('dates')
    expect(screen.queryByText('How check-in works')).toBeNull()
    expect(screen.queryByText(/meeting code word/i)).toBeNull()
  })

  it('signs up once with a nickname, then with one tap, never asks for a code word', async () => {
    const user = userEvent.setup()
    open('dates')
    const row = screen.getByRole('article', { name: 'Reading sensors' })
    await user.click(within(row).getByRole('button', { name: /Sign up for Reading sensors/ }))
    const dialog = screen.getByRole('dialog', { name: 'Sign up for Thu, 19 March' })
    expect(within(dialog).queryByLabelText(/code word/i)).toBeNull()
    expect(within(dialog).getAllByRole('textbox')).toHaveLength(1)
    await user.click(within(dialog).getByRole('button', { name: 'Sign up' }))
    expect(within(dialog).getByText('Use 3 to 12 lowercase letters or digits.')).toBeInTheDocument()
    await user.type(within(dialog).getByLabelText('Your nickname'), 'newbie')
    await user.click(within(dialog).getByRole('button', { name: 'Sign up' }))
    expect(screen.queryByRole('dialog')).toBeNull()
    expect(within(row).getByText(/Signed up as newbie/)).toBeInTheDocument()
    expect(within(row).getByText(/8 signed up/)).toBeInTheDocument()

    // The next date is one tap: no dialog.
    const other = screen.getByRole('article', { name: 'Test run on the track' })
    await user.click(within(other).getByRole('button', { name: /Sign up for Test run on the track/ }))
    expect(screen.queryByRole('dialog')).toBeNull()
    expect(within(other).getByText(/Signed up as newbie/)).toBeInTheDocument()
    expect(within(other).getByText(/13 signed up/)).toBeInTheDocument()

    // A second sign-up for the same date is blocked, kindly.
    await user.click(within(row).getByRole('button', { name: /Sign up for Reading sensors/ }))
    expect(within(row).getByRole('status')).toHaveTextContent('You are already signed up for Thu, 19 March. One sign-up per date is enough.')
    expect(within(row).getByText(/8 signed up/)).toBeInTheDocument()

    await user.click(within(row).getByRole('button', { name: /Cancel sign-up for Reading sensors/ }))
    expect(within(row).getByText(/7 signed up/)).toBeInTheDocument()
    expect(within(row).queryByText(/Signed up as/)).toBeNull()

    // The nickname is taken for the registration at the door.
    act(() => {
      window.location.hash = '#/checkin'
      window.dispatchEvent(new HashChangeEvent('hashchange'))
    })
    await user.click(await screen.findByRole('button', { name: /Unknown face/ }))
    await user.type(screen.getByLabelText('Your nickname', { exact: true }), 'newbie')
    expect(screen.getByText('That nickname is taken. Pick another.')).toBeInTheDocument()
    expect(screen.getByRole('button', { name: 'Try newbie2' })).toBeInTheDocument()
  })

  it('closes the sign-up window when the 24 hours are over', () => {
    vi.useFakeTimers({ now: Date.now() + 5 * 24 * 3600000 })
    open('dates')
    const row = screen.getByRole('article', { name: 'Reading sensors' })
    expect(within(row).getByRole('button', { name: /Sign up for Reading sensors/ })).toBeDisabled()
    expect(within(row).getByRole('button')).toHaveTextContent('Closed')
    vi.useRealTimers()
  })

  it('has a ranking with a KW and semester switch, and lists guests and external people separately', async () => {
    const user = userEvent.setup()
    open('dates')
    expect(screen.getByRole('region', { name: 'Guests' })).toBeInTheDocument()
    expect(screen.getByRole('region', { name: 'External' })).toBeInTheDocument()
    const members = screen.getByRole('region', { name: 'Members' })
    expect(within(members).getAllByRole('listitem')[0]).toHaveTextContent('a3f9')
    expect(screen.getByRole('button', { name: 'KW 11' })).toHaveAttribute('aria-pressed', 'true')
    await user.click(screen.getByRole('button', { name: 'Semester' }))
    expect(screen.getByRole('button', { name: 'Semester' })).toHaveAttribute('aria-pressed', 'true')
    expect(within(members).getAllByRole('listitem')[0]).toHaveTextContent('k7m2')
    expect(screen.getByText('Nickname')).toBeInTheDocument()
    expect(screen.queryByText(/opted in/i)).toBeNull()
    expect(screen.queryByText(/not ranked/i)).toBeNull()
  })
})

describe('dashboard', () => {
  it('renders four KPI cards and four charts with a mock data note', () => {
    open('dashboard')
    expect(screen.getAllByRole('article')).toHaveLength(4)
    expect(screen.getByText('0.62 s')).toBeInTheDocument()
    const titles = Array.from(document.querySelectorAll('svg[role="img"] > title')).map((t) => t.textContent)
    expect(titles).toEqual(['Precision per calendar week', 'Similarity of matches', 'Confirmed and rejected', 'Check-ins per calendar week'])
    expect(screen.getByTestId('threshold-marker')).toHaveTextContent('Threshold: open')
    expect(screen.getByText(/Mock data, invented/)).toBeInTheDocument()
    expect(screen.queryByText(/per day/i)).toBeNull()
  })

  it('filters really: period and group slicers change the numbers and charts', async () => {
    const user = userEvent.setup()
    open('dashboard')
    const checkins = () => screen.getByRole('article', { name: /^Check-ins in KW 52/ })
    expect(checkins()).toHaveTextContent('46')
    expect(document.querySelectorAll('.bc .bar')).toHaveLength(12)
    await user.selectOptions(screen.getByLabelText('Period'), '4')
    expect(document.querySelectorAll('.bc .bar')).toHaveLength(4)
    expect(screen.getAllByText(/KW 49 to KW 52/, { selector: '.chart__sub' }).length).toBeGreaterThan(1)
    await user.selectOptions(screen.getByLabelText('Group'), 'KIK')
    expect(checkins()).toHaveTextContent('14')
    expect(screen.getByRole('article', { name: 'Ranking opt-in' })).toHaveTextContent('7 of 9')
    await user.selectOptions(screen.getByLabelText('Group'), 'all')
    expect(checkins()).toHaveTextContent('46')
  })

  it('keeps the data table fallback with meeting days', async () => {
    const user = userEvent.setup()
    open('dashboard')
    await user.click(screen.getAllByText('Data table')[3] as HTMLElement)
    expect(screen.getAllByRole('table')[3]).toHaveTextContent('Meeting days')
  })
})
