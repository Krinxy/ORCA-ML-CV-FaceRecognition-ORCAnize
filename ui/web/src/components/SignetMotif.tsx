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
import { asset } from '../asset'

interface Props {
  size?: number
  className?: string
}

/**
 * The real ORCA signet (the O with its notch and petrol pupil), tone on tone: navy hell on navy.
 * Square, never distorted, cropped by its parent.
 */
export function SignetMotif({ size = 640, className }: Props) {
  return <img className={className} src={asset('brand/orca-signet-tone.png')} width={size} height={size} alt="" aria-hidden="true" />
}
