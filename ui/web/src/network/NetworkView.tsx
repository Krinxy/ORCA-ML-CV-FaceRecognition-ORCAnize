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
import { useId, useState } from 'react'
import { Select } from '../components/Select'
import { NetworkDiagram } from './NetworkDiagram'
import { PRESETS } from './presets'

/** The "Network" tab of the check-in screen: pick a preset, read the diagram. */
export function NetworkView() {
  const id = useId()
  const [presetId, setPresetId] = useState(PRESETS[0]?.id ?? '')
  const spec = PRESETS.find((p) => p.id === presetId) ?? PRESETS[0]
  return (
    <div className="netview">
      <div className="netview__pick">
        <label htmlFor={id}>Network</label>
        <Select id={id} value={presetId} onChange={(e) => setPresetId(e.target.value)}>
          {PRESETS.map((p) => (
            <option key={p.id} value={p.id}>
              {p.title}
            </option>
          ))}
        </Select>
      </div>
      {spec && <NetworkDiagram key={spec.id} spec={spec} />}
    </div>
  )
}
