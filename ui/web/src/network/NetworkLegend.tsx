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
import type { NetworkSpec } from './types'

const ITEMS: { kind: string; label: string }[] = [
  { kind: 'input', label: 'Input' },
  { kind: 'conv', label: 'Convolution + ReLU' },
  { kind: 'pool', label: 'Pooling' },
  { kind: 'flatten', label: 'Flatten or vector' },
  { kind: 'dense', label: 'Fully connected' },
  { kind: 'output', label: 'Output' },
  { kind: 'block', label: 'Process step' },
]

/** Only the kinds that this diagram uses. */
export function NetworkLegend({ spec }: { spec: NetworkSpec }) {
  const used = new Set(spec.layers.map((l) => l.kind))
  return (
    <ul className="nd-legend" aria-label="Legend">
      {ITEMS.filter((i) => used.has(i.kind as never)).map((i) => (
        <li key={i.kind}>
          <span className={`nd-sw nd-sw--${i.kind}`} aria-hidden="true" />
          {i.label}
        </li>
      ))}
      {spec.layers.some((l) => l.schematic) && (
        <li>
          <span className="nd-sw nd-sw--schematic" aria-hidden="true" />
          Layers not shown
        </li>
      )}
    </ul>
  )
}
