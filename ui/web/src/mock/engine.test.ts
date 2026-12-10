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
import { act, renderHook } from '@testing-library/react'
import { afterEach, describe, expect, it, vi } from 'vitest'
import { SCENES, TICKS_PER_SCENE, TICK_MS, detectionsAt, useDetections } from './engine'

afterEach(() => vi.useRealTimers())

describe('detectionsAt', () => {
  it('starts with one known and one unknown face so both flows are reachable', () => {
    const kinds = detectionsAt(0).map((d) => d.kind)
    expect(kinds).toEqual(['known', 'unknown'])
  })

  it('shows a pseudonym and similarity for matches and candidates', () => {
    for (let tick = 0; tick < SCENES.length * TICKS_PER_SCENE; tick++) {
      for (const d of detectionsAt(tick)) {
        if (d.kind === 'known') {
          expect(d.pseudonym).toMatch(/^[a-z0-9]{4}$/)
          expect(d.similarity).toBeGreaterThan(0.8)
          expect(d.similarity).toBeLessThan(1)
        } else if (d.kind === 'candidate') {
          expect(d.pseudonym).toBeDefined()
          expect(d.similarity).toBeLessThan(0.8)
        } else {
          expect(d.pseudonym).toBeUndefined()
          expect(d.similarity).toBeUndefined()
        }
      }
    }
  })

  it('keeps ids stable inside a scene and changes them between scenes', () => {
    expect(detectionsAt(0)[0]?.id).toBe(detectionsAt(TICKS_PER_SCENE - 1)[0]?.id)
    expect(detectionsAt(0)[0]?.id).not.toBe(detectionsAt(TICKS_PER_SCENE)[0]?.id)
  })

  it('cycles through the scenes, including an empty one', () => {
    const sizes = SCENES.map((_, i) => detectionsAt(i * TICKS_PER_SCENE).length)
    expect(sizes).toContain(0)
    expect(detectionsAt(SCENES.length * TICKS_PER_SCENE)).toHaveLength(detectionsAt(0).length)
  })

  it('keeps boxes inside the stage', () => {
    for (let tick = 0; tick < 40; tick++) {
      for (const { box } of detectionsAt(tick)) {
        expect(box.cx).toBeGreaterThan(15)
        expect(box.cx).toBeLessThan(85)
        expect(box.top + box.h).toBeLessThan(85)
      }
    }
  })
})

describe('useDetections', () => {
  it('advances on a timer', () => {
    vi.useFakeTimers()
    const { result } = renderHook(() => useDetections(false))
    expect(result.current.tick).toBe(0)
    act(() => void vi.advanceTimersByTime(TICK_MS * 2))
    expect(result.current.tick).toBe(2)
  })

  it('freezes while paused so boxes do not move under a finger', () => {
    vi.useFakeTimers()
    const { result, rerender } = renderHook(({ paused }) => useDetections(paused), { initialProps: { paused: true } })
    act(() => void vi.advanceTimersByTime(TICK_MS * 5))
    expect(result.current.tick).toBe(0)
    rerender({ paused: false })
    act(() => void vi.advanceTimersByTime(TICK_MS))
    expect(result.current.tick).toBe(1)
  })
})
