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
import { CalendarDays, ScanFace } from 'lucide-react'
import { asset } from '../asset'
import { EyeMotif } from '../components/EyeMotif'
import { Leiterbahn } from '../components/Leiterbahn'

const LETTERS = [
  { letter: 'O', text: 'A robot eye.' },
  { letter: 'R', text: 'Stands solid.' },
  { letter: 'C', text: 'The orca jumps out of it.' },
  { letter: 'A', text: 'Carries a circuit trace.' },
]

export function HomePage() {
  return (
    <>
      <section className="hero on-navy" aria-labelledby="hero-h">
        <EyeMotif className="hero__eye" size={620} />
        <div className="wrap hero__in">
          <img src={asset('brand/orca-full-light.png')} width={200} height={72} alt="ORCA, Open Robotics Club Ansbach" />
          <Leiterbahn />
          <h1 id="hero-h">Build robots. Together.</h1>
          <p className="lede">ORCA is the Open Robotics Club Ansbach. We meet in the workshop. You do not need any prior knowledge.</p>
        </div>
      </section>

      <div className="wrap page home">
        <div className="home__grid">
          <div>
            <h2>Our weekly round</h2>
            <p>We are a workshop club. We solder, screw and test, and sometimes our robots fall over. Every week starts with a round.</p>
            <p>ORCAnize organizes it:</p>
            <ol className="steps">
              <li>See the next dates.</li>
              <li>Sign up for the ones you want.</li>
              <li>Check in at the door when the round starts.</li>
            </ol>
            <p className="small mute">Check-in uses the camera. No image is stored, and unknown faces are discarded.</p>
            <div className="home__cta">
              <a className="btn btn--primary btn--big" href="#/checkin">
                <ScanFace size={22} strokeWidth={2} aria-hidden="true" />
                Check in
              </a>
              <a className="btn btn--big" href="#/dates">
                <CalendarDays size={22} strokeWidth={2} aria-hidden="true" />
                See dates
              </a>
            </div>
          </div>
          <figure className="photo" aria-label="Placeholder for a photo from the workshop">
            <span>Photo from the workshop</span>
          </figure>
        </div>

        <h2 className="home__logo-h">The logo in four letters</h2>
        <ul className="letters">
          {LETTERS.map(({ letter, text }) => (
            <li key={letter} className="card">
              <span className="letters__big" aria-hidden="true">
                {letter}
              </span>
              <span>
                <span className="sr-only">{letter}: </span>
                {text}
              </span>
            </li>
          ))}
        </ul>
      </div>
    </>
  )
}
