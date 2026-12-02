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
import { useState } from 'react'
import { Check, Users } from 'lucide-react'
import { PageHead } from '../components/PageHead'
import { MEETINGS } from '../mock/data'
import { dayOf, formatDate, monthShort } from '../mock/format'
import type { Meeting } from '../mock/types'

interface CardProps {
  meeting: Meeting
  joined: boolean
  onToggle: () => void
  featured?: boolean
}

function MeetingCard({ meeting, joined, onToggle, featured = false }: CardProps) {
  const count = meeting.signedUp + (joined ? 1 : 0)
  return (
    <article className={`meeting${featured ? ' meeting--featured card card--navy' : ' card'}`} aria-labelledby={`${meeting.id}-t`}>
      <div className="meeting__date" aria-hidden="true">
        <b>{dayOf(meeting.date)}</b>
        <span>{monthShort(meeting.date)}</span>
      </div>
      <div className="meeting__main">
        {featured && <span className="chip chip--petrol">Next up</span>}
        <h3 id={`${meeting.id}-t`}>{meeting.title}</h3>
        <p className="meeting__when">
          {formatDate(meeting.date)}, {meeting.time}
        </p>
        {featured && <p className="meeting__detail">{meeting.detail}</p>}
      </div>
      <div className="meeting__side">
        <p className="meeting__count" aria-live="polite">
          <Users size={18} strokeWidth={2} aria-hidden="true" /> {count} signed up
        </p>
        {joined && (
          <p className="meeting__in">
            <Check size={18} strokeWidth={2} aria-hidden="true" /> You are in
          </p>
        )}
        <button type="button" className={`btn${joined ? ' btn--ghost' : ' btn--primary'}`} onClick={onToggle}
          aria-label={`${joined ? 'Cancel' : 'Sign up for'} ${meeting.title}, ${formatDate(meeting.date)}`}>
          {joined ? 'Cancel' : 'Sign up'}
        </button>
      </div>
    </article>
  )
}

export function DatesPage() {
  const [joined, setJoined] = useState<Set<string>>(new Set())
  const toggle = (id: string) =>
    setJoined((prev) => {
      const next = new Set(prev)
      if (!next.delete(id)) next.add(id)
      return next
    })
  const [first, ...rest] = MEETINGS
  return (
    <div className="wrap page">
      <PageHead title="Dates">We meet in the workshop. Sign up so we know who to expect.</PageHead>
      <div className="dates">
        {first && <MeetingCard meeting={first} joined={joined.has(first.id)} onToggle={() => toggle(first.id)} featured />}
        <ul className="dates__list" aria-label="More dates">
          {rest.map((m) => (
            <li key={m.id}>
              <MeetingCard meeting={m} joined={joined.has(m.id)} onToggle={() => toggle(m.id)} />
            </li>
          ))}
        </ul>
      </div>
    </div>
  )
}
