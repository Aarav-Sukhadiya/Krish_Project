import { useEffect, useState } from 'react'
import { subscribeToMyGroups } from '../services/groups.js'

export function useMyGroups(uid) {
  const [groups, setGroups] = useState([])
  const [loading, setLoading] = useState(Boolean(uid))

  useEffect(() => {
    if (!uid) {
      setGroups([])
      setLoading(false)
      return
    }
    setLoading(true)
    const unsub = subscribeToMyGroups(uid, (list) => {
      setGroups(list)
      setLoading(false)
    })
    return unsub
  }, [uid])

  return { groups, loading }
}
