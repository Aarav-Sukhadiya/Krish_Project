import { createContext, useContext, useMemo } from 'react'
import { useAuth } from '../hooks/useAuth.js'
import { useEvents } from '../hooks/useEvents.js'

const CalendarContext = createContext(null)

export function CalendarProvider({ children }) {
  const { user } = useAuth()
  const { events, loading, error, refetch } = useEvents(user?.uid)

  const value = useMemo(
    () => ({ events, loading, error, refetch }),
    [events, loading, error, refetch],
  )

  return <CalendarContext.Provider value={value}>{children}</CalendarContext.Provider>
}

export function useCalendar() {
  const ctx = useContext(CalendarContext)
  if (!ctx) throw new Error('useCalendar must be used within CalendarProvider')
  return ctx
}
