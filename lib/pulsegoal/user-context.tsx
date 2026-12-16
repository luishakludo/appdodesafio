'use client'

import { createContext, useContext, useMemo, useState, type ReactNode } from 'react'

interface PulseGoalContextValue {
  saveError: string | null
  setSaveError: (message: string | null) => void
}

const PulseGoalContext = createContext<PulseGoalContextValue | null>(null)

export function PulseGoalProvider({ children }: { children: ReactNode }) {
  const [saveError, setSaveError] = useState<string | null>(null)
  const value = useMemo(() => ({ saveError, setSaveError }), [saveError])

  return <PulseGoalContext.Provider value={value}>{children}</PulseGoalContext.Provider>
}

export function usePulseGoalContext() {
  const context = useContext(PulseGoalContext)
  if (!context) throw new Error('PulseGoalProvider está ausente.')
  return context
}
