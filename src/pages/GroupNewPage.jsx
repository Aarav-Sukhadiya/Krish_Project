import { useState } from 'react'
import { useNavigate } from 'react-router-dom'
import Button from '../components/ui/Button.jsx'
import { useAuth } from '../hooks/useAuth.js'
import { createGroup } from '../services/groups.js'

export default function GroupNewPage() {
  const { user } = useAuth()
  const [name, setName] = useState('')
  const [submitting, setSubmitting] = useState(false)
  const [error, setError] = useState(null)
  const navigate = useNavigate()

  async function onSubmit(e) {
    e.preventDefault()
    if (!name.trim()) return setError('Name is required.')
    setSubmitting(true)
    setError(null)
    try {
      const { id } = await createGroup({ name: name.trim(), ownerUid: user.uid })
      navigate(`/groups/${id}`)
    } catch (err) {
      setError(err.message)
    } finally {
      setSubmitting(false)
    }
  }

  return (
    <div className="mx-auto max-w-md p-4">
      <h1 className="text-xl font-semibold text-slate-900">Create group</h1>
      <form onSubmit={onSubmit} className="mt-4 card space-y-3 p-4">
        <div>
          <label className="mb-1 block text-xs font-medium text-slate-600">Group name</label>
          <input
            type="text"
            className="input"
            value={name}
            onChange={(e) => setName(e.target.value)}
            placeholder="e.g. DSA Squad"
          />
        </div>
        {error && <div className="text-xs text-red-600">{error}</div>}
        <div className="flex justify-end gap-2">
          <Button variant="ghost" type="button" onClick={() => navigate(-1)}>
            Cancel
          </Button>
          <Button type="submit" disabled={submitting}>
            {submitting ? 'Creating…' : 'Create'}
          </Button>
        </div>
      </form>
    </div>
  )
}
