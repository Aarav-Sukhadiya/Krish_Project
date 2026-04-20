import { useCallback, useEffect, useRef, useState } from 'react'
import { fetchUserEvents, subscribeToUserEvents } from '../services/events.js'

export function useEvents(uid) {
  const [events, setEvents] = useState([])
  const [loading, setLoading] = useState(Boolean(uid))
  const [error, setError] = useState(null)
  const uidRef = useRef(uid)
  uidRef.current = uid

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

  const refetch = useCallback(async () => {
    const currentUid = uidRef.current
    if (!currentUid) return
    try {
      const list = await fetchUserEvents(currentUid)
      setEvents(list)
    } catch (err) {
      setError(err)
    }
  }, [])

  return { events, loading, error, refetch }
}
