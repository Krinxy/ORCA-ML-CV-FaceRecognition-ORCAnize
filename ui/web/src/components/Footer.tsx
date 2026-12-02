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
import { useVersion } from '../hooks'
import { asset } from '../asset'

interface Props {
  dark?: boolean
  /** Floats over the bottom edge of a full-bleed screen instead of taking its own row. */
  overlay?: boolean
  lead?: ReactNode
  /** Extra controls in front of the Mock data chip. */
  extra?: ReactNode
}

export function Footer({ dark = false, overlay = false, lead, extra }: Props) {
  const version = useVersion()
  return (
    <footer className={`footer${dark ? ' on-navy' : ''}${overlay ? ' footer--overlay' : ''}`}>
      <div className="footer__in">
        <span className="footer__ver">
          {lead}
          {version && <span>Version {version.current}</span>}
          {version?.available && version.latest && <span className="chip chip--petrol">Update available: {version.latest}</span>}
        </span>
        {extra}
        <span className="chip">Mock data</span>
        <img
          className="footer__mark"
          src={asset(dark ? 'brand/orca-wordmark-light.png' : 'brand/orca-wordmark.png')}
          srcSet={asset(dark ? 'brand/orca-wordmark-light@2x.png 2x' : 'brand/orca-wordmark@2x.png 2x')}
          width={96}
          height={27}
          alt="ORCA"
        />
      </div>
    </footer>
  )
}
