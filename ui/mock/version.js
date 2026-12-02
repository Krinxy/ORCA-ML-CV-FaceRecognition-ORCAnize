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
// Shows the running version and, read-only, whether a newer one exists. Applying an update is done by the updater on the Pi.
fetch('api/version').then(r => r.json()).then(v => {
  const f = document.createElement('footer')
  f.style.cssText = 'text-align:center;color:var(--mut);font-size:.8rem;padding:1rem'
  f.textContent = v.available ? `Version ${v.current}, Update verfügbar: ${v.latest}` : `Version ${v.current}`
  document.body.append(f)
}).catch(() => {})
