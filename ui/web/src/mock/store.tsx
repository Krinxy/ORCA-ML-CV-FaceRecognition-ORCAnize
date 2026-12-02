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
import { createContext, useContext, type ReactNode } from 'react'
import { useMockLog } from './log'

type Store = ReturnType<typeof useMockLog>

const Ctx = createContext<Store | null>(null)

/** One mock backend for all pages, so a nickname reserved by a sign-up is taken in the registration form too. */
export function MockProvider({ children }: { children: ReactNode }) {
  return <Ctx.Provider value={useMockLog()}>{children}</Ctx.Provider>
}

export function useMock(): Store {
  const store = useContext(Ctx)
  if (!store) throw new Error('useMock needs a MockProvider')
  return store
}
