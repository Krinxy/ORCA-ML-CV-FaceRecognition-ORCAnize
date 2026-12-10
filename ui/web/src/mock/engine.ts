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
import { useEffect, useState } from 'react'

/** Box position in percent of the stage: horizontal center, top edge, height. The width follows from a 3:4 ratio. */
export interface Box {
  cx: number
  top: number
  h: number
  w?: number
}

export interface Detection {
  id: string
  kind: 'known' | 'candidate' | 'unknown'
  pseudonym?: string
  similarity?: number
  sourceFaceBox?: { x: number; y: number; width: number; height: number }
  box: Box
}

type Seed = Omit<Detection, 'id'>

const known = (pseudonym: string, similarity: number, box: Box): Seed => ({ kind: 'known', pseudonym, similarity, box })
const candidate = (pseudonym: string, similarity: number, box: Box): Seed => ({ kind: 'candidate', pseudonym, similarity, box })
const unknown = (box: Box): Seed => ({ kind: 'unknown', box })

// The first scene shows a known and an unknown face so both flows are reachable right after load.
export const SCENES: Seed[][] = [
  [known('a3f9', 0.91, { cx: 34, top: 17, h: 60 }), unknown({ cx: 62, top: 22, h: 55 })],
  [known('k7m2', 0.87, { cx: 48, top: 17, h: 62 }), candidate('domi', 0.72, { cx: 76, top: 24, h: 51 })],
  [unknown({ cx: 46, top: 18, h: 60 })],
  [known('b81c', 0.93, { cx: 30, top: 21, h: 56 }), known('q9x4', 0.89, { cx: 60, top: 17, h: 60 })],
  [],
]

export const TICK_MS = 1200
export const TICKS_PER_SCENE = 4

const round2 = (v: number) => Math.round(v * 100) / 100

/** Pure: what the camera "sees" at a given tick. Boxes drift a little and similarity wobbles, like a real tracker. */
export function detectionsAt(tick: number): Detection[] {
  const sceneIndex = Math.floor(tick / TICKS_PER_SCENE) % SCENES.length
  const scene = SCENES[sceneIndex] ?? []
  return scene.map((seed, i) => {
    const wobble = Math.sin(tick * 1.7 + i * 2.3)
    return {
      ...seed,
      id: `${sceneIndex}-${i}`,
      similarity: seed.similarity === undefined ? undefined : Math.min(0.99, round2(seed.similarity + wobble * 0.015)),
      box: { cx: round2(seed.box.cx + wobble * 0.9), top: round2(seed.box.top + Math.cos(tick * 1.3 + i) * 0.7), h: seed.box.h },
    }
  })
}

/** Advances the simulated detections on a timer. Paused while a sheet is open so boxes do not move under a finger. */
export function useDetections(paused: boolean, tickMs: number = TICK_MS) {
  const [tick, setTick] = useState(0)
  useEffect(() => {
    if (paused) return
    const timer = setInterval(() => setTick((t) => t + 1), tickMs)
    return () => clearInterval(timer)
  }, [paused, tickMs])
  return { tick, detections: detectionsAt(tick) }
}
