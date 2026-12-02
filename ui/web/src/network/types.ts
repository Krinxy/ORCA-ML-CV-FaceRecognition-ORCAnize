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
/** What a layer is. The kind decides how it is drawn (3D map stack, flatten bar, node column, process block). */
export type LayerKind = 'input' | 'conv' | 'pool' | 'flatten' | 'dense' | 'output' | 'block'

/** Color role. Defaults to the layer kind, can be set to highlight a layer. */
export type ColorRole = 'input' | 'conv' | 'pool' | 'flatten' | 'dense' | 'output' | 'accent' | 'muted'

export interface NetworkLayer {
  id: string
  kind: LayerKind
  /** Name above the layer, for example "Pooling". */
  label: string
  /** Second line below the layer, for example "Convolution + ReLU". */
  sublabel?: string
  /** Tensor shape or size, for example "112x112x3". */
  shape?: string
  /** Text for the detail card. */
  detail: string
  /** Number of stacked feature maps (drawn up to 8). */
  maps?: number
  /** Relative size 0..1 of a map or of the flatten bar. */
  size?: number
  /** Number of nodes of a dense or output column (drawn up to 8, then dots). */
  units?: number
  /** Names printed next to the nodes of an output column. */
  nodeLabels?: string[]
  role?: ColorRole
  /** The layers inside are not shown. Drawn dashed and tagged. */
  schematic?: boolean
  /** Id of a group (bracket below the diagram). */
  group?: string
}

export interface NetworkGroup {
  id: string
  label: string
}

export interface NetworkSpec {
  id: string
  title: string
  subtitle?: string
  /** A caution shown with the diagram, for example "Example, not our model". */
  note?: string
  layers: NetworkLayer[]
  groups?: NetworkGroup[]
  /** Layer shown in the detail card before anything is hovered. */
  initial?: string
}
