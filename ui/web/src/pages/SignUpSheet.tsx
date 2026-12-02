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
import { useState, type FormEvent } from 'react'
import { Button } from '../components/Button'
import { Sheet } from '../components/Sheet'
import { Field, describedBy } from '../checkin/Field'
import { formatDate } from '../mock/format'
import { alreadySignedUp, type LogState } from '../mock/log'
import type { Meeting } from '../mock/types'

interface Props {
  meeting: Meeting
  state: LogState
  onSignUp: (nickname: string) => void
  onClose: () => void
}

const HINT = 'Your own nickname. A free nickname is reserved for you.'

/** One sign-up per person and date. A second try for the same date is blocked with a friendly message. */
export function SignUpSheet({ meeting, state, onSignUp, onClose }: Props) {
  const [nickname, setNickname] = useState('')
  const [error, setError] = useState<string>()
  const date = formatDate(meeting.date)
  const submit = (e: FormEvent) => {
    e.preventDefault()
    if (!/^[a-z0-9]{3,12}$/.test(nickname)) return setError('Use 3 to 12 lowercase letters or digits.')
    if (alreadySignedUp(state, meeting.id, nickname)) return setError(`You are already signed up for ${date}. One sign-up per date is enough.`)
    onSignUp(nickname)
  }
  return (
    <Sheet title={`Sign up for ${date}`} onClose={onClose}>
      <form className="create" noValidate onSubmit={submit}>
        <Field id="su-nick" label="Your nickname" hint={HINT} error={error}>
          <input id="su-nick" name="nickname" value={nickname} autoComplete="off" autoCapitalize="none" spellCheck={false}
            aria-invalid={!!error} aria-describedby={describedBy('su-nick', HINT, error)}
            onChange={(e) => { setNickname(e.target.value.toLowerCase()); setError(undefined) }} />
        </Field>
        <div className="form-actions">
          <Button type="submit" size="lg">
            Sign up
          </Button>
        </div>
      </form>
    </Sheet>
  )
}
