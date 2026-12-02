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
import { NetworkDiagram } from './NetworkDiagram'
import { NetworkView } from './NetworkView'
import { GAP, PAD, layoutNetwork, measure, wrap } from './layout'
import { GENERIC_CNN, PRESETS, RECOGNITION_PIPELINE } from './presets'
import type { NetworkLayer, NetworkSpec } from './types'

const tiny: NetworkSpec = {
  id: 't',
  title: 'Tiny',
  layers: [
    { id: 'a', kind: 'input', label: 'Input', size: 1, maps: 1, detail: 'in' },
    { id: 'b', kind: 'conv', label: 'Conv', maps: 12, size: 0.5, detail: 'conv' },
    { id: 'c', kind: 'flatten', label: 'Flat', detail: 'flat' },
    { id: 'd', kind: 'dense', label: 'Dense', units: 20, detail: 'dense' },
    { id: 'e', kind: 'output', label: 'Out', units: 3, nodeLabels: ['one', 'two', 'three'], detail: 'out' },
  ],
}

const L = (i: number) => tiny.layers[i] as NetworkLayer

describe('layout', () => {
  it('wraps labels at spaces', () => {
    expect(wrap('Cosine match')).toEqual(['Cosine match'])
    expect(wrap('Convolution + ReLU')).toEqual(['Convolution +', 'ReLU'])
    expect(wrap('')).toEqual([])
  })

  it('measures each kind and caps maps and nodes', () => {
    expect(measure(L(1)).maps).toBe(8)
    expect(measure(L(3)).shown).toBe(8)
    expect(measure(L(4)).shown).toBe(3)
    expect(measure({ id: 'x', kind: 'block', label: 'x', detail: '' })).toMatchObject({ w: 124, h: 72 })
    expect(measure({ id: 'x', kind: 'dense', label: 'x', detail: '', units: 0 }).shown).toBe(1)
  })

  it('places layers left to right without overlap, on one center line', () => {
    for (const spec of [tiny, ...PRESETS]) {
      const l = layoutNetwork(spec)
      expect(l.placed).toHaveLength(spec.layers.length)
      expect(l.placed[0]?.slot.x).toBe(PAD)
      l.placed.forEach((p, i) => {
        expect(p.cy).toBe(l.placed[0]?.cy)
        expect(p.x).toBeGreaterThanOrEqual(p.slot.x)
        expect(p.x + p.w).toBeLessThanOrEqual(p.slot.x + p.slot.w)
        const next = l.placed[i + 1]
        if (next) expect(next.slot.x).toBe(p.slot.x + p.slot.w + GAP)
      })
      const last = l.placed[l.placed.length - 1]
      expect(l.width).toBe((last?.slot.x ?? 0) + (last?.slot.w ?? 0) + PAD)
      expect(l.height).toBeGreaterThan(l.groupY)
    }
  })

  it('makes room for the names next to output nodes', () => {
    const l = layoutNetwork(tiny)
    const out = l.placed[4]
    expect(out && out.slot.x + out.slot.w - (out.x + out.w)).toBeGreaterThan(40)
  })

  it('gives map stacks a front face and node columns node positions with dots when cut', () => {
    const l = layoutNetwork(tiny)
    expect(l.placed[1]?.front).toBeDefined()
    expect(l.placed[2]?.front).toBeUndefined()
    expect(l.placed[3]?.nodes).toHaveLength(8)
    expect(l.placed[3]?.dotsAfter).toBe(4)
    expect(l.placed[4]?.dotsAfter).toBeUndefined()
  })

  it('picks the connection type from the pair of kinds', () => {
    expect(layoutNetwork(tiny).edges.map((e) => e.type)).toEqual(['kernel', 'funnel', 'fan', 'dense'])
    expect(layoutNetwork(RECOGNITION_PIPELINE).edges.map((e) => e.type)).toEqual(['flow', 'flow', 'kernel', 'funnel', 'flow', 'flow', 'flow'])
    expect(layoutNetwork({ ...tiny, layers: [L(0), L(3)] }).edges[0]?.type).toBe('fan')
  })

  it('brackets the groups across their layers and skips empty groups', () => {
    const l = layoutNetwork(GENERIC_CNN)
    expect(l.groups.map((g) => g.label)).toEqual(['Feature extraction', 'Classification'])
    expect(l.groups[0]?.x2).toBeLessThanOrEqual(l.groups[1]?.x1 ?? 0)
    expect(layoutNetwork({ ...tiny, groups: [{ id: 'none', label: 'None' }] }).groups).toEqual([])
  })

  it('handles an empty spec', () => {
    const l = layoutNetwork({ id: 'e', title: 'Empty', layers: [] })
    expect(l.placed).toEqual([])
    expect(l.width).toBe(2 * PAD)
  })
})

describe('presets', () => {
  it('describes the recognition pipeline from the docs and config', () => {
    const text = RECOGNITION_PIPELINE.layers.map((l) => `${l.label} ${l.shape ?? ''} ${l.detail}`).join(' ')
    for (const fact of ['YuNet', '112x112x3', 'SFace', '128-d', 'cosine', 'Threshold', 'Known', 'Unknown']) expect(text.toLowerCase()).toContain(fact.toLowerCase())
    expect(RECOGNITION_PIPELINE.layers.find((l) => l.id === 'sface')?.schematic).toBe(true)
    expect(RECOGNITION_PIPELINE.layers.find((l) => l.id === 'sface')?.sublabel).toContain('schematic, layers not shown')
  })

  it('labels the generic network as an example', () => {
    expect(GENERIC_CNN.title).toBe('Generic CNN (VGG-style example)')
    expect(GENERIC_CNN.note).toBe('Example only')
  })

  it('has unique layer ids', () => {
    for (const p of PRESETS) expect(new Set(p.layers.map((l) => l.id)).size).toBe(p.layers.length)
  })
})

describe('NetworkDiagram', () => {
  it('renders a button per layer, the legend and the initial detail', () => {
    render(<NetworkDiagram spec={RECOGNITION_PIPELINE} />)
    expect(screen.getByRole('group', { name: RECOGNITION_PIPELINE.title })).toBeInTheDocument()
    expect(screen.getAllByRole('button', { pressed: undefined }).length).toBeGreaterThanOrEqual(RECOGNITION_PIPELINE.layers.length)
    expect(screen.getByRole('button', { name: 'SFace backbone, to 128-d, schematic' })).toHaveAttribute('aria-pressed', 'true')
    const detail = screen.getByRole('complementary', { name: 'Layer details' })
    expect(within(detail).getByRole('heading', { name: 'SFace backbone' })).toBeInTheDocument()
    expect(within(detail).getByText('Schematic')).toBeInTheDocument()
    const legend = screen.getByRole('list', { name: 'Legend' })
    expect(within(legend).getByText('Convolution + ReLU')).toBeInTheDocument()
    expect(within(legend).getByText('Layers not shown')).toBeInTheDocument()
    expect(within(legend).queryByText('Pooling')).toBeNull()
  })

  it('highlights on hover and falls back to the selection on leave', async () => {
    const user = userEvent.setup()
    render(<NetworkDiagram spec={RECOGNITION_PIPELINE} />)
    const detail = screen.getByRole('complementary', { name: 'Layer details' })
    await user.hover(screen.getByRole('button', { name: 'Result' }))
    expect(within(detail).getByRole('heading', { name: 'Result' })).toBeInTheDocument()
    expect(document.querySelector('.nd-halo')).not.toBeNull()
    expect(document.querySelectorAll('.nd-dim').length).toBeGreaterThan(0)
    await user.unhover(screen.getByRole('button', { name: 'Result' }))
    expect(within(detail).getByRole('heading', { name: 'SFace backbone' })).toBeInTheDocument()
  })

  it('works with the keyboard: focus highlights, Enter selects', async () => {
    const user = userEvent.setup()
    render(<NetworkDiagram spec={GENERIC_CNN} />)
    const layers = screen.getAllByRole('button').filter((b) => b.closest('svg'))
    layers[0]?.focus()
    await user.keyboard('{Tab}')
    const second = layers[1]
    expect(second).toHaveFocus()
    expect(within(screen.getByRole('complementary')).getByRole('heading', { name: 'Conv 1' })).toBeInTheDocument()
    await user.keyboard('{Tab}{Enter}')
    expect(layers[2]).toHaveAttribute('aria-pressed', 'true')
    await user.keyboard('{Tab} ')
    expect(layers[3]).toHaveAttribute('aria-pressed', 'true')
    await user.keyboard('x')
  })

  it('toggles the labels', async () => {
    const user = userEvent.setup()
    render(<NetworkDiagram spec={GENERIC_CNN} />)
    expect(document.querySelectorAll('.nd-group')).toHaveLength(2)
    expect(screen.getAllByText('224x224x3').length).toBeGreaterThan(0)
    await user.click(screen.getByRole('button', { name: 'Labels' }))
    expect(screen.getByRole('button', { name: 'Labels' })).toHaveAttribute('aria-pressed', 'false')
    expect(document.querySelectorAll('.nd-group')).toHaveLength(0)
    expect(document.querySelectorAll('.nd-label')).toHaveLength(0)
    await user.click(screen.getByRole('button', { name: 'Labels' }))
    expect(document.querySelectorAll('.nd-group')).toHaveLength(2)
  })

  it('shows the example note and a hint without an initial layer', () => {
    render(<NetworkDiagram spec={{ ...GENERIC_CNN, initial: undefined }} />)
    expect(screen.getByText('Example only')).toBeInTheDocument()
    expect(screen.getByText('Hover or focus a layer to see what it does.')).toBeInTheDocument()
  })

  it('draws every kind of glyph without crashing', () => {
    render(<NetworkDiagram spec={tiny} />)
    expect(document.querySelectorAll('.nd-node').length).toBe(11)
    expect(screen.getByText('three')).toBeInTheDocument()
    expect(document.querySelectorAll('.nd-cell').length).toBeGreaterThan(3)
  })
})

describe('NetworkView', () => {
  it('switches between the presets', async () => {
    const user = userEvent.setup()
    render(<NetworkView />)
    expect(screen.getByRole('heading', { name: 'Recognition pipeline (schematic)' })).toBeInTheDocument()
    await user.selectOptions(screen.getByLabelText('Network'), 'generic')
    expect(screen.getByRole('heading', { name: 'Generic CNN (VGG-style example)' })).toBeInTheDocument()
    expect(screen.getByText('Example only')).toBeInTheDocument()
  })
})
