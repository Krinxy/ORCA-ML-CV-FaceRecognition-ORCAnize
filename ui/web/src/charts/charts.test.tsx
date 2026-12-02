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
import { render, screen, within } from '@testing-library/react'
import userEvent from '@testing-library/user-event'
import { describe, expect, it } from 'vitest'
import { getStats } from '../mock/stats'
import { BarChart } from './BarChart'
import { Donut } from './Donut'
import { Histogram } from './Histogram'
import { LineChart } from './LineChart'
import { linePath, linear, niceTicks, topRounded } from './scale'

const pct = (v: number) => `${(v * 100).toFixed(1)} %`
const stats = getStats(12, 'all')
const PRECISION = stats.precision
const WEEKS = stats.weeks
const SIMILARITY = stats.bins

describe('scale helpers', () => {
  it('maps linearly and survives an empty domain', () => {
    expect(linear(0, 10, 0, 100)(5)).toBe(50)
    expect(linear(3, 3, 7, 9)(3)).toBe(7)
  })
  it('makes round ticks that cover the maximum', () => {
    expect(niceTicks(38, 3)).toEqual([0, 20, 40])
    expect(niceTicks(61, 3).at(-1)).toBeGreaterThanOrEqual(61)
  })
  it('builds paths', () => {
    expect(linePath([[0, 1], [2, 3]])).toBe('M0.0 1.0 L2.0 3.0')
    expect(topRounded(0, 0, 10, 20, 4)).toContain('Q')
  })
})

describe('LineChart', () => {
  const chart = (
    <LineChart title="Precision over time" summary="Precision rose." data={PRECISION} yMin={0.86} yMax={0.96}
      yTicks={[0.88, 0.92, 0.96]} format={pct} valueHead="Precision" tone="dark" />
  )

  it('is an image with title and description', () => {
    render(chart)
    const svg = screen.getByRole('img', { name: 'Precision over time' })
    expect(svg).toHaveAccessibleDescription('Precision rose.')
  })

  it('labels the latest value and offers a data table', async () => {
    render(chart)
    expect(screen.getAllByText('93.4 %').length).toBeGreaterThan(0)
    await userEvent.setup().click(screen.getByText('Data table'))
    const table = screen.getByRole('table', { name: 'Precision over time' })
    expect(within(table).getAllByRole('row')).toHaveLength(PRECISION.length + 1)
  })

  it('reads values with the keyboard', async () => {
    const user = userEvent.setup()
    render(chart)
    const plot = screen.getByRole('slider', { name: /Precision over time/ })
    await user.tab()
    expect(plot).toHaveFocus()
    expect(plot).toHaveAttribute('aria-valuetext', 'KW 52: 93.4 % precision')
    await user.keyboard('{ArrowLeft}')
    expect(plot).toHaveAttribute('aria-valuetext', 'KW 51: 93.1 % precision')
    await user.keyboard('{Home}')
    expect(plot).toHaveAttribute('aria-valuetext', 'KW 41: 88.1 % precision')
    await user.keyboard('{End}{ArrowRight}')
    expect(plot).toHaveAttribute('aria-valuetext', 'KW 52: 93.4 % precision')
    await user.keyboard('{Escape}')
    expect(plot).not.toHaveAttribute('aria-valuetext')
  })

  it('shows a tooltip on pointer move', async () => {
    const user = userEvent.setup()
    render(chart)
    await user.pointer({ target: screen.getByRole('slider'), coords: { clientX: 100 } })
    expect(document.querySelector('.tip')).not.toBeNull()
  })
})

describe('BarChart', () => {
  const chart = <BarChart title="Check-ins per calendar week" summary="KW 52 leads." data={WEEKS} valueHead="Check-ins" axisHead="Week" />

  it('labels only the highest bar, marks meeting days and keeps a table', async () => {
    const user = userEvent.setup()
    render(chart)
    expect(document.querySelectorAll('.bar--max')).toHaveLength(1)
    expect(document.querySelectorAll('.bc .value')).toHaveLength(1)
    expect(document.querySelectorAll('.daydot')).toHaveLength(WEEKS.reduce((n, w) => n + w.days.length, 0))
    await user.click(screen.getByText('Data table'))
    expect(screen.getByRole('row', { name: /KW 52 46 Tue, Thu/ })).toBeInTheDocument()
  })

  it('starts the keyboard reading on the highest bar and names the meeting days', async () => {
    const user = userEvent.setup()
    render(chart)
    await user.tab()
    expect(screen.getByRole('slider')).toHaveAttribute('aria-valuetext', 'KW 52: 46 check-ins, 2 meeting days (Tue, Thu)')
    await user.keyboard('{ArrowLeft}{ArrowLeft}{ArrowLeft}{ArrowLeft}')
    expect(screen.getByRole('slider').getAttribute('aria-valuetext')).toContain('KW 48')
  })

  it('works without meeting days', () => {
    render(<BarChart title="Plain" summary="s" data={[{ label: 'a', value: 1 }, { label: 'b', value: 2 }]} />)
    expect(document.querySelectorAll('.daydot')).toHaveLength(0)
  })
})

describe('Histogram', () => {
  it('draws the threshold marker with its label', () => {
    render(<Histogram title="Similarity" summary="Most score 0.8." bins={SIMILARITY} marker={{ value: 0.8, label: 'Threshold: open' }} />)
    const marker = screen.getByTestId('threshold-marker')
    expect(marker).toHaveTextContent('Threshold: open')
    expect(marker.querySelector('line')).not.toBeNull()
  })

  it('works without a marker and reads a bin by keyboard', async () => {
    const user = userEvent.setup()
    render(<Histogram title="Similarity" summary="s" bins={SIMILARITY} />)
    expect(screen.queryByTestId('threshold-marker')).toBeNull()
    await user.tab()
    expect(screen.getByRole('slider').getAttribute('aria-valuetext')).toMatch(/Similarity 0\.\d\d to 0\.\d\d: \d+ matches/)
  })
})

describe('Donut', () => {
  it('prints counts and shares, not only colors', () => {
    render(
      <Donut title="Confirmed and rejected" summary="412 confirmed, 29 rejected." centerValue="93 %" centerLabel="confirmed"
        segments={[{ label: 'confirmed', value: 412, tone: 'a' }, { label: 'rejected', value: 29, tone: 'b' }]} />,
    )
    expect(screen.getByRole('img', { name: 'Confirmed and rejected' })).toHaveAccessibleDescription('412 confirmed, 29 rejected.')
    const legend = within(screen.getByRole('list'))
    expect(legend.getByText('412')).toBeInTheDocument()
    expect(legend.getByText(/93\.4 %/)).toBeInTheDocument()
    expect(screen.getByText('93 %')).toBeInTheDocument()
  })
})
