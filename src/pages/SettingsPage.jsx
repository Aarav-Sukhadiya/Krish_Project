import { useState } from 'react'
import Button from '../components/ui/Button.jsx'
import { useAuth } from '../hooks/useAuth.js'
import { deleteAllUserEvents } from '../services/events.js'

export default function SettingsPage() {
  const { user, logout } = useAuth()
  const [deleting, setDeleting] = useState(false)
  const [confirm, setConfirm] = useState(false)

  async function onDelete() {
    if (!user) return
    setDeleting(true)
    try {
      await deleteAllUserEvents(user.uid)
      setConfirm(false)
    } finally {
      setDeleting(false)
    }
  }

  return (
    <div className="mx-auto max-w-2xl p-4">
      <h1 className="text-xl font-semibold text-slate-900">Settings</h1>

      <div className="mt-4 card p-4">
        <div className="text-sm font-semibold text-slate-800">Account</div>
        <div className="mt-1 text-xs text-slate-500">
          {user?.displayName && <div>Name: {user.displayName}</div>}
          <div>Email: {user?.email}</div>
          <div>User ID: {user?.uid}</div>
        </div>
        <div className="mt-3">
          <Button variant="ghost" onClick={() => logout()}>
            Sign out
          </Button>
        </div>
      </div>

      <div className="mt-4 card p-4">
        <div className="text-sm font-semibold text-slate-800">Danger zone</div>
        <p className="mt-1 text-xs text-slate-500">
          Deletes all events you've created. Cannot be undone.
        </p>
        <div className="mt-3">
          {!confirm ? (
            <Button variant="danger" onClick={() => setConfirm(true)}>
              Delete all my events
            </Button>
          ) : (
            <div className="flex items-center gap-2">
              <span className="text-xs text-red-700">Really delete everything?</span>
              <Button variant="ghost" onClick={() => setConfirm(false)}>
                Cancel
              </Button>
              <Button variant="danger" onClick={onDelete} disabled={deleting}>
                {deleting ? 'Deleting…' : 'Yes, delete'}
              </Button>
            </div>
          )}
        </div>
      </div>
    </div>
  )
}
