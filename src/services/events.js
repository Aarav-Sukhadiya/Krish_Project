import {
  addDoc,
  collection,
  deleteDoc,
  doc,
  getDocs,
  onSnapshot,
  query,
  serverTimestamp,
  setDoc,
  updateDoc,
  where,
  writeBatch,
} from 'firebase/firestore'
import { db } from './firebase.js'
import { compareByStart } from '../utils/time.js'

const EVENTS = 'events'
const ROOM_BOOKINGS = 'roomBookings'

export function subscribeToUserEvents(uid, onData, onError) {
  if (!db || !uid) {
    onData([])
    return () => {}
  }
  const q = query(collection(db, EVENTS), where('ownerUid', '==', uid))
  return onSnapshot(
    q,
    (snap) => {
      const list = snap.docs.map((d) => ({ id: d.id, ...d.data() }))
      list.sort(compareByStart)
      onData(list)
    },
    (err) => {
      console.error('events subscription error', err)
      onError?.(err)
    },
  )
}

export async function fetchUserEvents(uid) {
  if (!db || !uid) return []
  const q = query(collection(db, EVENTS), where('ownerUid', '==', uid))
  const snap = await getDocs(q)
  const list = snap.docs.map((d) => ({ id: d.id, ...d.data() }))
  list.sort(compareByStart)
  return list
}

function bookingFromEvent(eventId, ev) {
  return {
    eventId,
    location: ev.location ?? null,
    dayOfWeek: ev.dayOfWeek ?? null,
    date: ev.date ?? null,
    startTime: ev.startTime,
    endTime: ev.endTime,
    recurrence: ev.recurrence ?? 'weekly',
  }
}

export async function createEvent(ev) {
  if (!db) throw new Error('Firebase not configured')
  const payload = {
    ...ev,
    createdAt: serverTimestamp(),
  }
  const ref = await addDoc(collection(db, EVENTS), payload)
  if (ev.location) {
    await setDoc(doc(db, ROOM_BOOKINGS, ref.id), bookingFromEvent(ref.id, ev))
  }
  return ref.id
}

export async function updateEvent(id, patch) {
  if (!db) throw new Error('Firebase not configured')
  await updateDoc(doc(db, EVENTS, id), patch)
  if ('location' in patch || 'startTime' in patch || 'endTime' in patch || 'dayOfWeek' in patch) {
    await setDoc(doc(db, ROOM_BOOKINGS, id), bookingFromEvent(id, patch), { merge: true })
  }
}

export async function deleteEvent(id) {
  if (!db) throw new Error('Firebase not configured')
  await deleteDoc(doc(db, EVENTS, id))
  try {
    await deleteDoc(doc(db, ROOM_BOOKINGS, id))
  } catch (_) {
    // booking may not exist; ignore
  }
}

export async function batchCreateEvents(events) {
  if (!db) throw new Error('Firebase not configured')
  if (!events.length) return []
  const batch = writeBatch(db)
  const ids = []
  for (const ev of events) {
    const ref = doc(collection(db, EVENTS))
    ids.push(ref.id)
    batch.set(ref, { ...ev, createdAt: serverTimestamp() })
    if (ev.location) {
      const bookingRef = doc(db, ROOM_BOOKINGS, ref.id)
      batch.set(bookingRef, bookingFromEvent(ref.id, ev))
    }
  }
  await batch.commit()
  return ids
}

export async function deleteAllUserEvents(uid) {
  if (!db || !uid) return
  const q = query(collection(db, EVENTS), where('ownerUid', '==', uid))
  const snap = await getDocs(q)
  const batch = writeBatch(db)
  snap.forEach((d) => {
    batch.delete(d.ref)
    batch.delete(doc(db, ROOM_BOOKINGS, d.id))
  })
  await batch.commit()
}
