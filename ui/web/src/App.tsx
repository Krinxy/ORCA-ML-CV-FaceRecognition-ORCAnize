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
import { useRef, type MouseEvent } from 'react'
import { Footer } from './components/Footer'
import { TabBar } from './components/TabBar'
import { MockProvider } from './mock/store'
import { ROUTES } from './routes'
import { useHashRoute } from './useHashRoute'

export function App() {
  const route = useHashRoute()
  const mainRef = useRef<HTMLElement>(null)
  const Page = ROUTES[route]
  // A plain #main link would overwrite the hash route, so focus moves in code.
  const skip = (e: MouseEvent) => {
    e.preventDefault()
    mainRef.current?.focus()
  }
  return (
    <MockProvider>
    <div className={`app${route === 'checkin' ? ' app--kiosk' : ''}${route === 'dashboard' ? ' app--fit' : ''}`}>
      <a className="skip" href="#main" onClick={skip}>
        Skip to content
      </a>
      <TabBar route={route} />
      <main id="main" ref={mainRef} tabIndex={-1} key={route} className={`route route--${route}`}>
        <Page />
      </main>
      {route !== 'checkin' && <Footer />}
    </div>
    </MockProvider>
  )
}
