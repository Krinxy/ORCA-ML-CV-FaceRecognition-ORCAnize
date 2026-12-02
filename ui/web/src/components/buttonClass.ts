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
export type ButtonVariant = 'primary' | 'secondary' | 'ghost' | 'icon' | 'chip' | 'fab'
export type ButtonSize = 'md' | 'lg'

/** One class recipe for every button and link-button, so all variants share size, radius, focus and states. */
export function buttonClass(variant: ButtonVariant, size: ButtonSize, extra?: string, collapse = false): string {
  return ['btn', `btn--${variant}`, size === 'lg' ? 'btn--lg' : '', collapse ? 'btn--collapse' : '', extra ?? ''].filter(Boolean).join(' ')
}
