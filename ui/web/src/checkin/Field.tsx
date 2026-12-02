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
import type { ReactNode } from 'react'

interface Props {
  id: string
  label: string
  hint?: string
  wide?: boolean
  error?: string
  /** Something to do about the error, for example a suggestion button. */
  action?: ReactNode
  children: ReactNode
}

/** Visible label, helper text and the error next to the field. The input wires itself up with describedBy(). */
export function Field({ id, label, hint, wide, error, action, children }: Props) {
  return (
    <div className={`field${error ? ' field--bad' : ''}${wide ? ' field--wide' : ''}`}>
      <label htmlFor={id}>{label}</label>
      {children}
      {hint && !error && (
        <p id={`${id}-hint`} className="field__hint">
          {hint}
        </p>
      )}
      {error && (
        <div className="field__row">
          <p id={`${id}-err`} className="field__err">
            {error}
          </p>
          {action}
        </div>
      )}
    </div>
  )
}

export const describedBy = (id: string, hint?: string, error?: string) => (error ? `${id}-err` : hint ? `${id}-hint` : undefined)
