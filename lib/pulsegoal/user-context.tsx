'use client'

import { createContext, useContext, useMemo, useState, type ReactNode } from 'react'

interface PulseGoalUserContextValue {
  userId: string
  saveError: string | null
  setSaveError: (message: string | null) => void
}

const PulseGoalUserContext = createContext<PulseGoalUserContextValue | null>(null)

export function PulseGoalUserProvider({
  userId,
  children,
}: {
  userId: string
  children: ReactNode
}) {
  const [saveError, setSaveError] = useState<string | null>(null)
  const value = useMemo(
    () => ({ userId, saveError, setSaveError }),
    [userId, saveError],
  )

  return <PulseGoalUserContext.Provider value={value}>{children}</PulseGoalUserContext.Provider>
}

export function usePulseGoalUser() {
  const context = useContext(PulseGoalUserContext)
  if (!context) throw new Error('PulseGoalUserProvider está ausente.')
  return context
}
