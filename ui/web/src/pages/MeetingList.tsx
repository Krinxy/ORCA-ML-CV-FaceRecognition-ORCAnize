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
import { Check, Users } from 'lucide-react'
import { useState } from 'react'
import { Button } from '../components/Button'
import { useNow } from '../hooks'
import { MEETINGS } from '../mock/data'
import { dayOf, formatDate, isoWeek, monthShort } from '../mock/format'
import { alreadySignedUp } from '../mock/log'
import { signupLeft, windowLabel } from '../mock/meetings'
import { useMock } from '../mock/store'
import type { Meeting } from '../mock/types'
import { SignUpSheet } from './SignUpSheet'

interface RowProps {
  meeting: Meeting
  /** The nickname signed up in this session, if any. */
  mine?: string
  /** A friendly note, for example that this date is already taken care of. */
  notice?: string
  now: number
  onSignUp: () => void
  onCancel: () => void
}

function Row({ meeting, mine, notice, now, onSignUp, onCancel }: RowProps) {
  const left = signupLeft(meeting, now)
  const closed = left <= 0
  const full = formatDate(meeting.date)
  return (
    <article className="mrow" aria-labelledby={`${meeting.id}-t`}>
      <div className="mrow__date">
        <b aria-hidden="true">{dayOf(meeting.date)}</b>
        <span aria-hidden="true">{monthShort(meeting.date)}</span>
        <span className="sr-only">{full}</span>
      </div>
      <p className="mrow__time">{meeting.time}</p>
      <div className="mrow__title">
        <h3 id={`${meeting.id}-t`}>{meeting.title}</h3>
        {mine && (
          <p className="mrow__in">
            <Check size={16} strokeWidth={2.5} aria-hidden="true" /> Signed up as {mine}
            <button type="button" className="linklike" onClick={onCancel} aria-label={`Cancel sign-up for ${meeting.title}, ${full}`}>
              Cancel
            </button>
          </p>
        )}
        {notice && (
          <p className="mrow__notice" role="status">
            {notice}
          </p>
        )}
      </div>
      <p className="mrow__count" aria-live="polite">
        <Users size={18} strokeWidth={2} aria-hidden="true" /> {meeting.signedUp + (mine ? 1 : 0)} signed up
      </p>
      <Button variant={closed ? 'ghost' : 'primary'} className="mrow__btn mrow__btn--two" disabled={closed} onClick={onSignUp}
        aria-label={`Sign up for ${meeting.title}, ${full}. ${windowLabel(left)}`}>
        <span>Sign up</span>
        <small>{windowLabel(left)}</small>
      </Button>
    </article>
  )
}

/** Meetings grouped by calendar week (KW). Date, time, title, count and button sit in fixed columns. */
export function MeetingList() {
  const { state, signUp, cancel } = useMock()
  const now = useNow()
  const [target, setTarget] = useState<Meeting | null>(null)
  const [mine, setMine] = useState<Record<string, string>>({})
  /** The nickname used for the first sign-up. Every later sign-up is one tap. */
  const [me, setMe] = useState<string | null>(null)
  const [notice, setNotice] = useState<Record<string, string>>({})
  const join = (m: Meeting, nickname: string) => {
    signUp(m.id, nickname)
    setMine((prev) => ({ ...prev, [m.id]: nickname }))
  }
  const tap = (m: Meeting) => {
    setNotice({})
    if (me === null) return setTarget(m)
    if (alreadySignedUp(state, m.id, me)) return setNotice({ [m.id]: `You are already signed up for ${formatDate(m.date)}. One sign-up per date is enough.` })
    join(m, me)
  }
  const weeks = [...new Set(MEETINGS.map((m) => isoWeek(m.date)))]
  return (
    <div className="mlist">
      <div className="mrow mrow--head" aria-hidden="true">
        <span>Date</span>
        <span>Time</span>
        <span>Meeting</span>
        <span>Signed up</span>
        <span />
      </div>
      {weeks.map((kw) => (
        <section key={kw} className="mweek" aria-label={`KW ${kw}`}>
          <h3 className="mweek__h">KW {kw}</h3>
          {MEETINGS.filter((m) => isoWeek(m.date) === kw).map((m) => (
            <Row key={m.id} meeting={m} mine={mine[m.id]} notice={notice[m.id]} now={now} onSignUp={() => tap(m)}
              onCancel={() => {
                cancel(m.id, mine[m.id] ?? '')
                setMine((prev) => Object.fromEntries(Object.entries(prev).filter(([id]) => id !== m.id)))
              }} />
          ))}
        </section>
      ))}
      {target && (
        <SignUpSheet meeting={target} onClose={() => setTarget(null)}
          onSignUp={(nickname) => {
            setMe(nickname)
            join(target, nickname)
            setTarget(null)
          }} />
      )}
    </div>
  )
}
