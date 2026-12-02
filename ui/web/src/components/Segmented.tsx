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
import { useRef, type KeyboardEvent } from 'react'

interface Item<T extends string> {
  id: T
  label: string
  /** Shorter text for narrow screens. */
  short?: string
  icon?: LucideIcon
}

interface Props<T extends string> {
  items: Item<T>[]
  value: T
  onChange: (id: T) => void
  label: string
  /** tabs: a tablist that switches a panel (arrow keys move). Otherwise a group of toggle buttons. */
  tabs?: boolean
  panelId?: string
}

export function Segmented<T extends string>({ items, value, onChange, label, tabs = false, panelId }: Props<T>) {
  const refs = useRef<Record<string, HTMLButtonElement | null>>({})
  const onKey = (e: KeyboardEvent, index: number) => {
    if (!tabs || (e.key !== 'ArrowRight' && e.key !== 'ArrowLeft')) return
    const next = items[(index + (e.key === 'ArrowRight' ? 1 : items.length - 1)) % items.length]
    if (!next) return
    e.preventDefault()
    onChange(next.id)
    refs.current[next.id]?.focus()
  }
  return (
    <div className="seg" role={tabs ? 'tablist' : 'group'} aria-label={label}>
      {items.map(({ id, label: text, short, icon: Icon }, i) => (
        <button key={id} aria-label={short ? text : undefined} ref={(el) => { refs.current[id] = el }} type="button" onClick={() => onChange(id)} onKeyDown={(e) => onKey(e, i)}
          {...(tabs
            ? { role: 'tab', 'aria-selected': value === id, 'aria-controls': panelId, tabIndex: value === id ? 0 : -1 }
            : { 'aria-pressed': value === id })}>
          {Icon && <Icon size={20} strokeWidth={2} aria-hidden="true" />}
          {short ? (
            <>
              <span className="seg__long" aria-hidden="true">{text}</span>
              <span className="seg__short" aria-hidden="true">{short}</span>
            </>
          ) : (
            <span>{text}</span>
          )}
        </button>
      ))}
    </div>
  )
}
