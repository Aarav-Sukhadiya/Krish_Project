import { Link } from 'react-router-dom'
import Button from '../components/ui/Button.jsx'
import Spinner from '../components/ui/Spinner.jsx'
import { useAuth } from '../hooks/useAuth.js'
import { useMyGroups } from '../hooks/useMyGroups.js'

export default function GroupsPage() {
  const { user } = useAuth()
  const { groups, loading } = useMyGroups(user?.uid)

  return (
    <div className="mx-auto max-w-3xl p-4">
      <div className="mb-4 flex items-center justify-between">
        <h1 className="text-xl font-semibold text-slate-900">Groups</h1>
        <div className="flex gap-2">
          <Link to="/groups/join" className="btn-ghost">
            Join
          </Link>
          <Link to="/groups/new" className="btn-primary">
            + Create
          </Link>
        </div>
      </div>
      <p className="mb-4 text-sm text-slate-500">
        Create a group, share the invite code, and find time when you're all free.
      </p>

      {loading ? (
        <Spinner label="Loading groups…" />
      ) : groups.length === 0 ? (
        <div className="card p-6 text-center text-sm text-slate-500">
          You're not in any groups yet.
        </div>
      ) : (
        <div className="grid gap-3 sm:grid-cols-2">
          {groups.map((g) => (
            <Link
              key={g.id}
              to={`/groups/${g.id}`}
              className="card p-4 transition hover:shadow-md"
            >
              <div className="flex items-start justify-between">
                <div className="truncate font-medium text-slate-800">{g.name}</div>
                <span className="rounded bg-slate-100 px-2 py-0.5 font-mono text-[10px] text-slate-600">
                  {g.inviteCode}
                </span>
              </div>
              <div className="mt-1 text-xs text-slate-500">
                {g.memberUids.length} {g.memberUids.length === 1 ? 'member' : 'members'}
              </div>
            </Link>
          ))}
        </div>
      )}
    </div>
  )
}
