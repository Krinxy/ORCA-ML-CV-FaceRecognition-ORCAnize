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
  size?: number
  className?: string
}

/** Roboter-Auge: three circles. Iris 46 percent and pupil 13 percent of the diameter. Placed so it can be cropped by its parent. */
export function EyeMotif({ size = 560, className }: Props) {
  const r = size / 2
  return (
    <svg className={className} width={size} height={size} viewBox={`0 0 ${size} ${size}`} aria-hidden="true" focusable="false">
      <circle cx={r} cy={r} r={r} fill="var(--navy-2)" />
      <circle cx={r} cy={r} r={size * 0.23} fill="var(--navy)" />
      <circle cx={r} cy={r} r={size * 0.065} fill="var(--petrol)" />
    </svg>
  )
}
