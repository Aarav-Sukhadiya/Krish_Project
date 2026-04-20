import { useEffect, useState } from 'react'
import { subscribeToUserEvents } from '../services/events.js'

export function useEvents(uid) {
  const [events, setEvents] = useState([])
  const [loading, setLoading] = useState(Boolean(uid))
  const [error, setError] = useState(null)

  useEffect(() => {
    if (!uid) {
      setEvents([])
      setLoading(false)
      return
    }
    setLoading(true)
    const unsub = subscribeToUserEvents(
      uid,
      (list) => {
        setEvents(list)
        setLoading(false)
      },
      (err) => {
        setError(err)
        setLoading(false)
      },
    )
    return unsub
  }, [uid])

  return { events, loading, error }
}
