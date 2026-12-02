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
interface Props {
  width?: number
  kink?: boolean
  className?: string
}

/** Motif: trace line with a solder dot. The dot is 5x the stroke (3px stroke, 15px dot), always petrol. */
export function Leiterbahn({ width = 128, kink = false, className = 'trace' }: Props) {
  const y = 9
  const end = width - 7.5
  const d = kink ? `M0 ${y + 6} H${end - 40} L${end - 30} ${y - 4} H${end}` : `M0 ${y} H${end}`
  const cy = kink ? y - 4 : y
  return (
    <svg className={className} width={width} height={18} viewBox={`0 0 ${width} 18`} aria-hidden="true" focusable="false">
      <path d={d} fill="none" stroke="currentColor" strokeWidth={3} />
      <circle cx={end} cy={cy} r={7.5} fill="currentColor" />
    </svg>
  )
}
