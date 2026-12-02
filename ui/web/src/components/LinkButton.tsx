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
import type { LucideIcon } from 'lucide-react'
import type { AnchorHTMLAttributes, ReactNode } from 'react'
import { buttonClass, type ButtonSize, type ButtonVariant } from './buttonClass'

interface Props extends AnchorHTMLAttributes<HTMLAnchorElement> {
  href: string
  variant?: ButtonVariant
  size?: ButtonSize
  icon?: LucideIcon
  children: ReactNode
}

/** A link that looks and behaves like a Button. */
export function LinkButton({ variant = 'primary', size = 'md', icon: Icon, className, children, ...rest }: Props) {
  return (
    <a className={buttonClass(variant, size, className)} {...rest}>
      {Icon && <Icon size={22} strokeWidth={2} aria-hidden="true" />}
      <span className="btn__label">{children}</span>
    </a>
  )
}
