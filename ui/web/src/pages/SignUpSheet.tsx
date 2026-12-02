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
import type { Meeting } from '../mock/types'

interface Props {
  meeting: Meeting
  onSignUp: (nickname: string) => void
  onClose: () => void
}

const HINT = 'Your own nickname. A free one is reserved for you. After this, signing up is one tap.'

/** The first sign-up asks for a nickname, nothing else. The meeting code word belongs to the check-in at the door only. */
export function SignUpSheet({ meeting, onSignUp, onClose }: Props) {
  const [nickname, setNickname] = useState('')
  const [error, setError] = useState<string>()
  const submit = (e: FormEvent) => {
    e.preventDefault()
    if (!/^[a-z0-9]{3,12}$/.test(nickname)) return setError('Use 3 to 12 lowercase letters or digits.')
    onSignUp(nickname)
  }
  return (
    <Sheet title={`Sign up for ${formatDate(meeting.date)}`} onClose={onClose}>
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
