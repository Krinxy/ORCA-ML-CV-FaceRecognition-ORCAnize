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
import { useEffect, useState } from 'react'
import { asset } from '../asset'
import { LinkButton } from '../components/LinkButton'
import { Leiterbahn } from '../components/Leiterbahn'
import { SignetMotif } from '../components/SignetMotif'

const ABOUT = [
  { term: 'Who', text: 'ORCA, the Open Robotics Club Ansbach. Members of the club and of Hochschule Ansbach take part.' },
  { term: 'Where', text: 'In Ansbach, in the workshop. We meet there every week.' },
  { term: 'What', text: 'We solder, screw and test. We build robots, and sometimes they fall over. You do not need any prior knowledge.' },
]

const PHOTO = 'brand/workshop.jpg'

/** The workshop photo appears only when the file exists. No empty placeholder box. */
function usePhoto(): boolean {
  const [exists, setExists] = useState(false)
  useEffect(() => {
    const img = new Image()
    img.onload = () => setExists(true)
    img.src = asset(PHOTO)
    return () => {
      img.onload = null
    }
  }, [])
  return exists
}

export function HomePage() {
  const photo = usePhoto()

  return (
    <>
      <section className="hero on-navy" aria-labelledby="hero-h">
        <SignetMotif className="hero__signet" size={720} />
        <div className="wrap hero__in">
          <img src={asset('brand/orca-full-light.png')} width={200} height={72} alt="ORCA, Open Robotics Club Ansbach" />
          <Leiterbahn />
          <h1 id="hero-h">Build robots. Together.</h1>
          <p className="lede">ORCA is the Open Robotics Club Ansbach. We meet in the workshop. You do not need any prior knowledge.</p>
        </div>
      </section>

      <div className="wrap page home">
        <div className={`home__grid${photo ? ' home__grid--photo' : ''}`}>
          <section className="card" aria-labelledby="about-h">
            <h2 id="about-h">About ORCA</h2>
            <dl className="about">
              {ABOUT.map(({ term, text }) => (
                <div key={term}>
                  <dt>{term}</dt>
                  <dd>{text}</dd>
                </div>
              ))}
            </dl>
          </section>
          <section className="card" aria-labelledby="round-h">
            <h2 id="round-h">Our weekly round</h2>
            <p>Every week starts with a round. ORCAnize organizes it:</p>
            <ol className="steps">
              <li>See the next dates.</li>
              <li>Sign up for the ones you want.</li>
              <li>Check in at the door when the round starts.</li>
            </ol>
            <p className="small mute">Check-in uses the camera. No image is stored, and unknown faces are discarded.</p>
          </section>
          {photo && (
            <figure className="photo">
              <img src={asset(PHOTO)} alt="From the workshop" />
            </figure>
          )}
        </div>
        <div className="home__cta">
          <LinkButton size="lg" icon={ScanFace} href="#/checkin">
            Check in
          </LinkButton>
          <LinkButton size="lg" variant="secondary" icon={CalendarDays} href="#/dates">
            See dates
          </LinkButton>
        </div>
      </div>
    </>
  )
}
