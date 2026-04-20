import { useEffect, useState } from 'react'
import { collection, onSnapshot } from 'firebase/firestore'
import { db } from '../services/firebase.js'

// Subscribes to the public-ish roomBookings collection. Each doc is a
// per-event record of {location, dayOfWeek, date, startTime, endTime}.
export function useRoomBookings() {
  const [bookings, setBookings] = useState([])
  const [loading, setLoading] = useState(true)

  useEffect(() => {
    if (!db) {
      setLoading(false)
      return
    }
    const unsub = onSnapshot(
      collection(db, 'roomBookings'),
      (snap) => {
        setBookings(snap.docs.map((d) => ({ id: d.id, ...d.data() })))
        setLoading(false)
      },
      (err) => {
        console.error('roomBookings subscription error', err)
        setLoading(false)
      },
    )
    return unsub
  }, [])

  return { bookings, loading }
}
