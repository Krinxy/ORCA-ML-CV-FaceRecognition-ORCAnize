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
import type { LayerKind, NetworkLayer, NetworkSpec } from './types'

export const OFFSET = 7
export const GAP = 22
export const PAD = 24
export const TOP = 74
const MAX_NODES = 8
const NODE_SPACING = 24
const CHAR = 7.4
const SUB_CHAR = 6.4

export interface Rect {
  x: number
  y: number
  w: number
  h: number
}

export interface PlacedLayer extends Rect {
  layer: NetworkLayer
  index: number
  /** Horizontal space this layer owns, including labels. */
  slot: { x: number; w: number }
  cx: number
  cy: number
  maps: number
  /** Front face of a map stack. */
  front?: Rect
  nodes: { x: number; y: number }[]
  /** The nodes are cut after this many and three dots are drawn. */
  dotsAfter?: number
  labelLines: string[]
  subLines: string[]
}

export type EdgeType = 'kernel' | 'funnel' | 'fan' | 'dense' | 'flow'

export interface PlacedGroup {
  id: string
  label: string
  x1: number
  x2: number
}

export interface NetworkLayout {
  width: number
  height: number
  placed: PlacedLayer[]
  edges: { from: number; to: number; type: EdgeType }[]
  groups: PlacedGroup[]
  /** y of the row with shapes and sublabels. */
  belowY: number
  /** y of the bracket row. */
  groupY: number
}

const clamp = (v: number, lo: number, hi: number) => Math.min(hi, Math.max(lo, v))

/** Wraps a label into lines of at most `max` characters, at spaces. */
export function wrap(text: string, max = 14): string[] {
  const lines: string[] = []
  let line = ''
  for (const word of text.split(' ')) {
    if (line && `${line} ${word}`.length > max) {
      lines.push(line)
      line = word
    } else line = line ? `${line} ${word}` : word
  }
  if (line) lines.push(line)
  return lines
}

/** Size of the drawn glyph of one layer. */
export function measure(layer: NetworkLayer): { w: number; h: number; maps: number; shown: number } {
  const maps = clamp(layer.maps ?? 1, 1, 8)
  switch (layer.kind) {
    case 'input':
    case 'conv':
    case 'pool': {
      const face = Math.round(30 + (layer.size ?? 0.6) * 84)
      return { w: face + (maps - 1) * OFFSET, h: face + (maps - 1) * OFFSET, maps, shown: 0 }
    }
    case 'flatten':
      return { w: 24, h: Math.round(60 + (layer.size ?? 0.6) * 120), maps: 1, shown: 0 }
    case 'dense':
    case 'output': {
      const units = Math.max(1, layer.units ?? 4)
      const shown = Math.min(units, MAX_NODES)
      return { w: 20, h: (shown - 1) * NODE_SPACING + (units > MAX_NODES ? 18 : 0) + 20, maps: 1, shown }
    }
    case 'block':
      return { w: 124, h: 72, maps: 1, shown: 0 }
  }
}

function edgeType(a: LayerKind, b: LayerKind): EdgeType {
  const maps = (k: LayerKind) => k === 'input' || k === 'conv' || k === 'pool'
  const nodes = (k: LayerKind) => k === 'dense' || k === 'output'
  if (maps(a) && maps(b)) return 'kernel'
  if (maps(a) && b === 'flatten') return 'funnel'
  if ((a === 'flatten' || maps(a)) && nodes(b)) return 'fan'
  if (nodes(a) && nodes(b)) return 'dense'
  return 'flow'
}

/** Pure auto layout: left to right, every layer centered on one line, spaced by the width of its labels. */
export function layoutNetwork(spec: NetworkSpec): NetworkLayout {
  const sizes = spec.layers.map(measure)
  const maxH = Math.max(0, ...sizes.map((s) => s.h))
  const cy = TOP + maxH / 2
  let cursor = PAD
  const placed: PlacedLayer[] = spec.layers.map((layer, index) => {
    const m = sizes[index] ?? measure(layer)
    const labelLines = layer.kind === 'block' ? [] : wrap(layer.label)
    const subLines = wrap(layer.sublabel ?? '', 16)
    const textW = Math.max(
      ...labelLines.map((l) => l.length * CHAR),
      ...subLines.map((l) => l.length * SUB_CHAR),
      (layer.shape?.length ?? 0) * SUB_CHAR,
      0,
    )
    const side = layer.nodeLabels?.length ? Math.max(...layer.nodeLabels.map((n) => n.length)) * CHAR + 16 : 0
    const slotW = Math.max(m.w, textW) + 16 + side
    const slotX = cursor
    cursor += slotW + GAP
    const cx = slotX + (slotW - side) / 2
    const x = cx - m.w / 2
    const y = cy - m.h / 2
    const slot = { x: slotX, w: slotW }
    const p: PlacedLayer = { layer, index, slot, cx, cy, x, y, w: m.w, h: m.h, maps: m.maps, nodes: [], labelLines, subLines }
    if (layer.kind === 'input' || layer.kind === 'conv' || layer.kind === 'pool') {
      const face = m.w - (m.maps - 1) * OFFSET
      p.front = { x, y: y + (m.maps - 1) * OFFSET, w: face, h: face }
    }
    if (m.shown > 0) {
      const units = Math.max(1, layer.units ?? 4)
      const truncated = units > MAX_NODES
      const top = y + 10
      for (let i = 0; i < m.shown; i++) p.nodes.push({ x: cx, y: top + i * NODE_SPACING + (truncated && i >= 4 ? 18 : 0) })
      if (truncated) p.dotsAfter = 4
    }
    return p
  })
  const width = Math.max(cursor - GAP + PAD, 2 * PAD)
  const belowY = cy + maxH / 2 + 28
  const groupY = belowY + 56
  const edges = placed.slice(1).map((p, i) => ({ from: i, to: i + 1, type: edgeType(spec.layers[i]?.kind ?? 'block', p.layer.kind) }))
  const groups = (spec.groups ?? []).flatMap((g) => {
    const own = placed.filter((p) => p.layer.group === g.id)
    const first = own[0]
    const last = own[own.length - 1]
    return first && last ? [{ id: g.id, label: g.label, x1: first.slot.x, x2: last.slot.x + last.slot.w }] : []
  })
  return { width, height: groupY + (groups.length ? 44 : 8), placed, edges, groups, belowY, groupY }
}
