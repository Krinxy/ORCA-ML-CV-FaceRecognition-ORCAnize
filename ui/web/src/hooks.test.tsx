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
import { cameraErrorState, useBox, useNow } from './hooks'

afterEach(() => {
  vi.unstubAllGlobals()
  vi.useRealTimers()
})

describe('useBox', () => {
  it('uses the fallback size without ResizeObserver', () => {
    const { result } = renderHook(() => useBox<HTMLDivElement>(300, 150))
    expect(result.current[1]).toEqual({ w: 300, h: 150 })
  })

  it('measures the element and follows resizes', () => {
    let notify: () => void = () => undefined
    const disconnect = vi.fn()
    vi.stubGlobal('ResizeObserver', class {
      constructor(cb: () => void) { notify = cb }
      observe() { return undefined }
      disconnect = disconnect
    })
    const el = document.createElement('div')
    Object.defineProperty(el, 'clientWidth', { configurable: true, value: 640 })
    Object.defineProperty(el, 'clientHeight', { configurable: true, value: 220 })
    const { result, unmount } = renderHook(() => {
      const r = useBox<HTMLDivElement>()
      ;(r[0] as { current: HTMLDivElement | null }).current = el
      return r
    })
    act(() => notify())
    expect(result.current[1]).toEqual({ w: 640, h: 220 })
    unmount()
    expect(disconnect).toHaveBeenCalled()
  })
})

describe('useNow', () => {
  it('ticks', () => {
    vi.useFakeTimers({ now: 1000 })
    const { result } = renderHook(() => useNow(1000))
    expect(result.current).toBe(1000)
    act(() => void vi.advanceTimersByTime(3000))
    expect(result.current).toBe(4000)
  })
})

describe('cameraErrorState', () => {
  it('maps browser errors to states', () => {
    expect(cameraErrorState({ name: 'NotAllowedError' })).toBe('denied')
    expect(cameraErrorState({ name: 'SecurityError' })).toBe('denied')
    expect(cameraErrorState({ name: 'NotFoundError' })).toBe('nodevice')
    expect(cameraErrorState({ name: 'OverconstrainedError' })).toBe('nodevice')
    expect(cameraErrorState({ name: 'NotReadableError' })).toBe('busy')
    expect(cameraErrorState({ name: 'AbortError' })).toBe('busy')
    expect(cameraErrorState(new Error('x'))).toBe('error')
    expect(cameraErrorState(null)).toBe('error')
    expect(cameraErrorState('nope')).toBe('error')
  })
})
