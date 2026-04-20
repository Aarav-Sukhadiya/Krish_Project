import { useEffect, useState } from 'react'
import { collection, onSnapshot, query, where } from 'firebase/firestore'
import { db } from '../services/firebase.js'

// Subscribes to events for a list of member UIDs. Firestore's `in` operator
// supports up to 30 values per query, which is plenty for group sizes.
export function useGroupMembersEvents(memberUids) {
  const [events, setEvents] = useState([])
  const [loading, setLoading] = useState(Boolean(memberUids?.length))

  useEffect(() => {
    if (!db || !memberUids?.length) {
      setEvents([])
      setLoading(false)
      return
    }
    setLoading(true)
    const q = query(
      collection(db, 'events'),
      where('ownerUid', 'in', memberUids.slice(0, 30)),
    )
    const unsub = onSnapshot(
      q,
      (snap) => {
        setEvents(snap.docs.map((d) => ({ id: d.id, ...d.data() })))
        setLoading(false)
      },
      (err) => {
        console.error('group events subscription error', err)
        setLoading(false)
      },
    )
    return unsub
  }, [memberUids?.join(',')])

  return { events, loading }
}
