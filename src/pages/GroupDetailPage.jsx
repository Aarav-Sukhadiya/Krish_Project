import { useEffect, useMemo, useState } from 'react'
import { Link, useParams } from 'react-router-dom'
import CommonSlotGrid from '../components/groups/CommonSlotGrid.jsx'
import Spinner from '../components/ui/Spinner.jsx'
import { useGroupMembersEvents } from '../hooks/useGroupMembersEvents.js'
import { subscribeToGroup, getUserProfile } from '../services/groups.js'
import { useAuth } from '../hooks/useAuth.js'

export default function GroupDetailPage() {
  const { id } = useParams()
  const { user } = useAuth()
  const [group, setGroup] = useState(null)
  const [members, setMembers] = useState([])
  const [active, setActive] = useState([]) // subset of uids included in calc
  const [copied, setCopied] = useState(false)

  useEffect(() => {
    const unsub = subscribeToGroup(id, setGroup)
    return unsub
  }, [id])

  useEffect(() => {
    if (!group) return
    setActive(group.memberUids)
    Promise.all(group.memberUids.map((uid) => getUserProfile(uid))).then(setMembers)
  }, [group?.id, group?.memberUids?.join(',')])

  const { events, loading } = useGroupMembersEvents(active)

  const memberLabels = useMemo(() => {
    const map = new Map()
    members.forEach((m) => map.set(m.uid, m.displayName || m.email || m.uid.slice(0, 6)))
    return map
  }, [members])

  function toggleMember(uid) {
    setActive((cur) => (cur.includes(uid) ? cur.filter((x) => x !== uid) : [...cur, uid]))
  }

  async function copyCode() {
    if (!group) return
    await navigator.clipboard.writeText(group.inviteCode)
    setCopied(true)
    setTimeout(() => setCopied(false), 1500)
  }

  if (!group) return <Spinner label="Loading group…" />

  return (
    <div className="mx-auto max-w-5xl p-4">
      <div className="mb-2">
        <Link to="/groups" className="text-xs text-brand-600 hover:underline">
          ← All groups
        </Link>
      </div>
      <div className="mb-4 flex flex-wrap items-center justify-between gap-3">
        <div>
          <h1 className="text-xl font-semibold text-slate-900">{group.name}</h1>
          <p className="text-xs text-slate-500">
            {group.memberUids.length} {group.memberUids.length === 1 ? 'member' : 'members'} ·
            Common free time across selected members.
          </p>
        </div>
        <button
          type="button"
          onClick={copyCode}
          className="rounded-lg border border-slate-200 bg-white px-3 py-2 text-xs font-mono tracking-widest text-slate-700 hover:bg-slate-50"
        >
          {copied ? 'Copied!' : group.inviteCode}
        </button>
      </div>

      <div className="mb-3 flex flex-wrap gap-2">
        {members.map((m) => {
          const on = active.includes(m.uid)
          return (
            <button
              key={m.uid}
              type="button"
              onClick={() => toggleMember(m.uid)}
              className={`rounded-full border px-3 py-1 text-xs transition ${
                on
                  ? 'border-brand-500 bg-brand-50 text-brand-700'
                  : 'border-slate-200 bg-white text-slate-500'
              }`}
            >
              {memberLabels.get(m.uid) || m.uid.slice(0, 6)}
              {m.uid === user.uid && <span className="ml-1 text-slate-400">(you)</span>}
            </button>
          )
        })}
      </div>

      {loading ? (
        <Spinner label="Computing free slots…" />
      ) : active.length === 0 ? (
        <div className="card p-6 text-center text-sm text-slate-500">
          Select at least one member to see free time.
        </div>
      ) : (
        <CommonSlotGrid events={events} memberUids={active} />
      )}
    </div>
  )
}
