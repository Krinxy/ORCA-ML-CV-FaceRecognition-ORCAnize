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
import { render, screen } from '@testing-library/react'
import userEvent from '@testing-library/user-event'
import { Check } from 'lucide-react'
import { useState } from 'react'
import { describe, expect, it, vi } from 'vitest'
import { Button } from './Button'
import { KpiCard } from './KpiCard'
import { LinkButton } from './LinkButton'
import { Segmented } from './Segmented'
import { Select } from './Select'
import { Slicer } from './Slicer'
import { Sparkline } from '../charts/Sparkline'

describe('Button', () => {
  it('has a variant, a size and an icon next to the label', () => {
    render(<Button variant="secondary" size="lg" icon={Check}>Save</Button>)
    const b = screen.getByRole('button', { name: 'Save' })
    expect(b).toHaveClass('btn', 'btn--secondary', 'btn--lg')
    expect(b.querySelector('svg')).toHaveAttribute('aria-hidden', 'true')
    expect(b).toHaveAttribute('type', 'button')
  })

  it('is icon-only with an accessible name and runs its handler', async () => {
    const on = vi.fn()
    render(<Button variant="fab" icon={Check} aria-label="Add" onClick={on} />)
    await userEvent.setup().click(screen.getByRole('button', { name: 'Add' }))
    expect(on).toHaveBeenCalled()
  })

  it('can collapse its label on small screens and be disabled', () => {
    render(<Button variant="chip" collapse disabled>Fullscreen</Button>)
    const b = screen.getByRole('button', { name: 'Fullscreen' })
    expect(b).toHaveClass('btn--collapse', 'btn--chip')
    expect(b).toBeDisabled()
  })

  it('renders a link that looks like a button', () => {
    render(<LinkButton href="#/dates" icon={Check}>See dates</LinkButton>)
    const a = screen.getByRole('link', { name: 'See dates' })
    expect(a).toHaveAttribute('href', '#/dates')
    expect(a).toHaveClass('btn', 'btn--primary')
  })
})

describe('Segmented', () => {
  function Demo({ tabs }: { tabs?: boolean }) {
    const [v, setV] = useState('a')
    return <Segmented tabs={tabs} label="Demo" value={v} onChange={setV} items={[{ id: 'a', label: 'One' }, { id: 'b', label: 'Two' }, { id: 'c', label: 'Three' }]} />
  }

  it('toggles as a button group', async () => {
    render(<Demo />)
    await userEvent.setup().click(screen.getByRole('button', { name: 'Two' }))
    expect(screen.getByRole('button', { name: 'Two' })).toHaveAttribute('aria-pressed', 'true')
    expect(screen.getByRole('button', { name: 'One' })).toHaveAttribute('aria-pressed', 'false')
  })

  it('moves between tabs with the arrow keys and wraps around', async () => {
    const user = userEvent.setup()
    render(<Demo tabs />)
    screen.getByRole('tab', { name: 'One' }).focus()
    await user.keyboard('{ArrowLeft}')
    expect(screen.getByRole('tab', { name: 'Three' })).toHaveAttribute('aria-selected', 'true')
    expect(screen.getByRole('tab', { name: 'Three' })).toHaveFocus()
    await user.keyboard('{ArrowRight}')
    expect(screen.getByRole('tab', { name: 'One' })).toHaveAttribute('aria-selected', 'true')
    await user.keyboard('{ArrowDown}')
    expect(screen.getByRole('tab', { name: 'One' })).toHaveAttribute('aria-selected', 'true')
  })
})

describe('Slicer and KPI', () => {
  it('reports the chosen option', async () => {
    const on = vi.fn()
    render(<Slicer label="Group" value="all" options={[{ value: 'all', label: 'All groups' }, { value: 'KIK', label: 'KIK' }]} onChange={on} />)
    await userEvent.setup().selectOptions(screen.getByLabelText('Group'), 'KIK')
    expect(on).toHaveBeenCalledWith('KIK')
  })

  it('shows value, delta and a trend', () => {
    render(<KpiCard kpi={{ id: 'x', label: 'Precision', value: '93.4 %', spark: [1, 2, 3], delta: { text: '+5.3 pts since KW 41', dir: 'up' } }} />)
    expect(screen.getByRole('article', { name: 'Precision' })).toHaveTextContent('93.4 %')
    expect(screen.getByText('+5.3 pts since KW 41')).toBeInTheDocument()
    expect(screen.getByRole('img', { name: 'Trend of precision' })).toBeInTheDocument()
  })

  it('draws a sparkline for a flat series too', () => {
    render(<Sparkline values={[3, 3, 3]} label="Flat" />)
    expect(screen.getByRole('img', { name: 'Flat' }).querySelectorAll('circle')).toHaveLength(1)
  })
})

describe('Select', () => {
  it('is a real select with a chevron, keyboard and label support', async () => {
    const on = vi.fn()
    render(
      <>
        <label htmlFor="s">Pick</label>
        <Select id="s" defaultValue="a" onChange={(e) => on(e.target.value)}>
          <option value="a">A</option>
          <option value="b">B</option>
        </Select>
      </>,
    )
    const select = screen.getByLabelText('Pick')
    expect(select.tagName).toBe('SELECT')
    expect(select.parentElement).toHaveClass('select')
    expect(select.parentElement?.querySelector('svg')).toHaveAttribute('aria-hidden', 'true')
    await userEvent.setup().selectOptions(select, 'b')
    expect(on).toHaveBeenCalledWith('b')
  })
})
