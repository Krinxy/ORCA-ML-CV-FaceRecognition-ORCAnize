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
const N = 25

// Deterministic pseudo pattern. It is a placeholder, not a scannable code.
const cell = (x: number, y: number) => ((x * 7 + y * 13 + x * y * 3) % 5) < 2

function finder(x: number, y: number) {
  const inBox = (ox: number, oy: number) => x >= ox && x < ox + 7 && y >= oy && y < oy + 7
  for (const [ox, oy] of [[0, 0], [N - 7, 0], [0, N - 7]] as const) {
    if (inBox(ox, oy)) {
      const dx = x - ox
      const dy = y - oy
      return dx === 0 || dy === 0 || dx === 6 || dy === 6 || (dx >= 2 && dx <= 4 && dy >= 2 && dy <= 4)
    }
  }
  return null
}

export function QrPlaceholder() {
  const cells: { x: number; y: number }[] = []
  for (let y = 0; y < N; y++) for (let x = 0; x < N; x++) if (finder(x, y) ?? cell(x, y)) cells.push({ x, y })
  return (
    <div className="qr">
      <svg viewBox={`-2 -2 ${N + 4} ${N + 4}`} role="img" aria-label="QR code placeholder" shapeRendering="crispEdges">
        <rect x={-2} y={-2} width={N + 4} height={N + 4} fill="var(--paper)" />
        {cells.map(({ x, y }) => (
          <rect key={`${x}-${y}`} x={x} y={y} width={1} height={1} fill="var(--navy)" />
        ))}
      </svg>
      <p>or scan the code, link valid 15 minutes</p>
    </div>
  )
}
