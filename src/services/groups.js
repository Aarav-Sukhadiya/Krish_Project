import {
  addDoc,
  arrayUnion,
  collection,
  doc,
  getDoc,
  getDocs,
  onSnapshot,
  query,
  serverTimestamp,
  updateDoc,
  where,
} from 'firebase/firestore'
import { db } from './firebase.js'

const GROUPS = 'groups'

function randomCode(len = 6) {
  const alphabet = 'ABCDEFGHJKLMNPQRSTUVWXYZ23456789'
  let out = ''
  for (let i = 0; i < len; i += 1) {
    out += alphabet[Math.floor(Math.random() * alphabet.length)]
  }
  return out
}

async function uniqueCode() {
  for (let i = 0; i < 6; i += 1) {
    const code = randomCode()
    const q = query(collection(db, GROUPS), where('inviteCode', '==', code))
    const snap = await getDocs(q)
    if (snap.empty) return code
  }
  throw new Error('Could not generate a unique invite code. Try again.')
}

export async function createGroup({ name, ownerUid }) {
  if (!db) throw new Error('Firebase not configured')
  const inviteCode = await uniqueCode()
  const ref = await addDoc(collection(db, GROUPS), {
    name,
    ownerUid,
    memberUids: [ownerUid],
    inviteCode,
    createdAt: serverTimestamp(),
  })
  return { id: ref.id, inviteCode }
}

export async function joinByCode({ inviteCode, uid }) {
  if (!db) throw new Error('Firebase not configured')
  const q = query(collection(db, GROUPS), where('inviteCode', '==', inviteCode.toUpperCase()))
  const snap = await getDocs(q)
  if (snap.empty) throw new Error('No group with that invite code.')
  const docRef = snap.docs[0].ref
  await updateDoc(docRef, { memberUids: arrayUnion(uid) })
  return snap.docs[0].id
}

export function subscribeToMyGroups(uid, cb) {
  if (!db || !uid) {
    cb([])
    return () => {}
  }
  const q = query(collection(db, GROUPS), where('memberUids', 'array-contains', uid))
  return onSnapshot(q, (snap) => {
    cb(snap.docs.map((d) => ({ id: d.id, ...d.data() })))
  })
}

export function subscribeToGroup(id, cb) {
  if (!db || !id) {
    cb(null)
    return () => {}
  }
  return onSnapshot(doc(db, GROUPS, id), (snap) => {
    cb(snap.exists() ? { id: snap.id, ...snap.data() } : null)
  })
}

export async function getUserProfile(uid) {
  if (!db) return null
  const snap = await getDoc(doc(db, 'users', uid))
  return snap.exists() ? { uid, ...snap.data() } : { uid }
}
