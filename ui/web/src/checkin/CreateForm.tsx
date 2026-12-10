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
import { useRef, useState, type FormEvent } from 'react'
import { GROUPS, LANGUAGES, type Group, type Language } from '../mock/types'
import { Button } from '../components/Button'
import { Select } from '../components/Select'
import { Field, describedBy } from './Field'

export interface NewMember {
  pseudonym: string
  group: Group
  language: Language
  ranking: boolean
}

interface Props {
  idPrefix: string
  isTaken: (nickname: string) => boolean
  suggest: (nickname: string) => string
  onSubmit: (member: NewMember) => void
}

type Errors = Partial<Record<'pseudonym' | 'group' | 'code' | 'consent', string>>

const HINT_PSEUDONYM = 'No real name. Letters and digits.'
const HINT_CODE = 'Only people at the meeting know it. It proves you took part and gives you your safe entry for today.'
export const TAKEN_TEXT = 'That nickname is taken. Pick another.'

interface Values {
  pseudonym: string
  group: string
  code: string
  consent: boolean
}

export function validate(v: Values, isTaken: (nickname: string) => boolean): Errors {
  const errors: Errors = {}
  if (!/^[a-z0-9]{3,12}$/.test(v.pseudonym)) errors.pseudonym = 'Use 3 to 12 lowercase letters or digits.'
  else if (isTaken(v.pseudonym)) errors.pseudonym = TAKEN_TEXT
  if (!(GROUPS as readonly string[]).includes(v.group)) errors.group = 'Choose your course group.'
  if (!/^[a-z0-9]{6}$/i.test(v.code)) errors.code = 'Enter the 6-character code word from the meeting.'
  if (!v.consent) errors.consent = 'Consent is required to join.'
  return errors
}

/** Registration form. Real names are never asked for, only a pseudonym. */
export function CreateForm({ idPrefix, isTaken, suggest, onSubmit }: Props) {
  const [pseudonym, setPseudonym] = useState('')
  const [group, setGroup] = useState('')
  const [language, setLanguage] = useState<Language>('en')
  const [code, setCode] = useState('')
  const [consent, setConsent] = useState(false)
  const [ranking, setRanking] = useState(false)
  const [errors, setErrors] = useState<Errors>({})
  const formRef = useRef<HTMLFormElement>(null)
  const id = (name: string) => `${idPrefix}-${name}`
  // The nickname is checked while typing, not only on submit.
  const nicknameError = errors.pseudonym ?? (pseudonym && isTaken(pseudonym) ? TAKEN_TEXT : undefined)

  const submit = (e: FormEvent) => {
    e.preventDefault()
    const found = validate({ pseudonym, group, code, consent }, isTaken)
    setErrors(found)
    const first = Object.keys(found)[0]
    if (first) {
      formRef.current?.querySelector<HTMLElement>(`[name="${first}"]`)?.focus()
      return
    }
    onSubmit({ pseudonym, group: group as Group, language, ranking })
  }

  return (
    <form ref={formRef} className="create" noValidate onSubmit={submit}>
      <div className="create__grid">
        <Field id={id('pseudonym')} label="Your nickname" hint={HINT_PSEUDONYM} error={nicknameError}
          action={nicknameError === TAKEN_TEXT ? (
            <button type="button" className="linklike" onClick={() => setPseudonym(suggest(pseudonym))}>
              Try {suggest(pseudonym)}
            </button>
          ) : undefined}>
          <input id={id('pseudonym')} name="pseudonym" value={pseudonym} autoComplete="off" autoCapitalize="none" spellCheck={false}
            aria-invalid={!!nicknameError} aria-describedby={describedBy(id('pseudonym'), HINT_PSEUDONYM, nicknameError)}
            onChange={(e) => setPseudonym(e.target.value.toLowerCase())} />
        </Field>
        <Field id={id('group')} label="Course group" error={errors.group}>
          <Select id={id('group')} name="group" value={group} aria-invalid={!!errors.group}
            aria-describedby={describedBy(id('group'), undefined, errors.group)} onChange={(e) => setGroup(e.target.value)}>
            <option value="">Choose a group</option>
            {GROUPS.map((g) => (
              <option key={g} value={g}>
                {g}
              </option>
            ))}
          </Select>
        </Field>
        <fieldset className="field choice">
          <legend>Language</legend>
          <div className="seg">
            {LANGUAGES.map((l) => (
              <label key={l}>
                <input type="radio" name="language" value={l} checked={language === l} onChange={() => setLanguage(l)} />
                <span>{l}</span>
              </label>
            ))}
          </div>
        </fieldset>
        <Field id={id('code')} label="Meeting code word" wide hint={HINT_CODE} error={errors.code}>
          <input id={id('code')} name="code" value={code} maxLength={6} autoComplete="off" autoCapitalize="none" spellCheck={false}
            aria-invalid={!!errors.code} aria-describedby={describedBy(id('code'), HINT_CODE, errors.code)}
            onChange={(e) => setCode(e.target.value.replace(/[^a-z0-9]/gi, ''))} />
        </Field>
      </div>
      <label className="check">
        <input type="checkbox" name="consent" checked={consent} onChange={(e) => setConsent(e.target.checked)} aria-invalid={!!errors.consent}
          aria-describedby={errors.consent ? id('consent-err') : undefined} />
        <span>I agree that live mode stores a numeric face vector under my nickname. No image is kept; mock mode stores no vector.</span>
      </label>
      {errors.consent && (
        <p id={id('consent-err')} className="field__err">
          {errors.consent}
        </p>
      )}
      <label className="check">
        <input type="checkbox" name="ranking" checked={ranking} onChange={(e) => setRanking(e.target.checked)} />
        <span>Show my nickname in the ranking (optional)</span>
      </label>
      <div className="form-actions">
        <Button type="submit" size="lg">
          Create nickname
        </Button>
      </div>
    </form>
  )
}
