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
import type { NetworkLayer, NetworkSpec } from './types'

const KIND: Record<NetworkLayer['kind'], string> = {
  input: 'Input',
  conv: 'Convolution + ReLU',
  pool: 'Pooling',
  flatten: 'Flatten or vector',
  dense: 'Fully connected',
  output: 'Output',
  block: 'Process step',
}

/** Side card with the details of the highlighted layer. */
export function LayerDetail({ spec, layer }: { spec: NetworkSpec; layer?: NetworkLayer }) {
  const group = spec.groups?.find((g) => g.id === layer?.group)
  return (
    <aside className="nd-detail" aria-live="polite" aria-label="Layer details">
      {layer ? (
        <>
          <h3>{layer.label}</h3>
          <p className="nd-detail__tags">
            <span className="chip">{KIND[layer.kind]}</span>
            {layer.shape && <span className="chip">{layer.shape}</span>}
            {layer.schematic && <span className="chip chip--petrol">Schematic</span>}
            {group && <span className="chip">{group.label}</span>}
          </p>
          <p>{layer.detail}</p>
        </>
      ) : (
        <p className="mute">Hover or focus a layer to see what it does.</p>
      )}
    </aside>
  )
}
