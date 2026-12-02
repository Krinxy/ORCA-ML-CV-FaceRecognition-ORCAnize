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
import { Keyboard, ScanFace } from 'lucide-react'
import { RoleList } from '../components/RoleList'
import { describe, type LogEntry } from '../mock/log'
import type { CheckIn } from '../mock/types'

interface Props {
  checkins: CheckIn[]
  log: LogEntry[]
}

export function RecentList({ checkins, log }: Props) {
  return (
    <div className="recent">
      <p className="recent__total">
        <strong>{checkins.length}</strong> checked in today
      </p>
      <RoleList
        items={checkins}
        render={(c) => (
          <li key={c.pseudonym} className="recent__item">
            <span className="pseudo">{c.pseudonym}</span>
            <span className="recent__meta">
              {c.via === 'face' ? <ScanFace size={16} strokeWidth={2} aria-label="by face" /> : <Keyboard size={16} strokeWidth={2} aria-label="by hand" />}
              {c.time}
            </span>
          </li>
        )}
      />
      <details className="recent__log">
        <summary>Mock log ({log.length})</summary>
        {log.length === 0 ? (
          <p className="small mute">Nothing yet. Answers and check-ins show up here.</p>
        ) : (
          <ol>
            {log.slice(0, 8).map((e, i) => (
              <li key={`${i}-${e.pseudonym}`}>{describe(e)}</li>
            ))}
          </ol>
        )}
      </details>
    </div>
  )
}
