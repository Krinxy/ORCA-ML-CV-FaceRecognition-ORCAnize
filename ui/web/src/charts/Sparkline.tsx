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
import { linePath, linear } from './scale'

interface Props {
  values: number[]
  /** Text alternative, e.g. "Trend over 12 weeks". */
  label: string
  width?: number
  height?: number
}

/** A 2px trend line with a solder dot on the latest value. No axes, the number next to it carries the value. */
export function Sparkline({ values, label, width = 96, height = 32 }: Props) {
  const lo = Math.min(...values)
  const hi = Math.max(...values)
  const x = linear(0, Math.max(1, values.length - 1), 4, width - 6)
  const y = linear(lo, hi === lo ? lo + 1 : hi, height - 6, 6)
  const pts = values.map((v, i): [number, number] => [x(i), y(v)])
  const last = pts[pts.length - 1]
  return (
    <svg className="spark" role="img" aria-label={label} width={width} height={height} viewBox={`0 0 ${width} ${height}`}>
      <path className="spark__line" d={linePath(pts)} />
      {last && <circle className="spark__dot" cx={last[0]} cy={last[1]} r={4} />}
    </svg>
  )
}
