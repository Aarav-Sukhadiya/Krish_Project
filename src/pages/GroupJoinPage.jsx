import { useState } from 'react'
import { useNavigate } from 'react-router-dom'
import Button from '../components/ui/Button.jsx'
import { useAuth } from '../hooks/useAuth.js'
import { joinByCode } from '../services/groups.js'

export default function GroupJoinPage() {
  const { user } = useAuth()
  const [code, setCode] = useState('')
  const [error, setError] = useState(null)
  const [submitting, setSubmitting] = useState(false)
  const navigate = useNavigate()

  async function onSubmit(e) {
    e.preventDefault()
    if (!code.trim()) return setError('Enter an invite code.')
    setSubmitting(true)
    setError(null)
    try {
      const id = await joinByCode({ inviteCode: code.trim(), uid: user.uid })
      navigate(`/groups/${id}`)
    } catch (err) {
      setError(err.message)
    } finally {
      setSubmitting(false)
    }
  }

  return (
    <div className="mx-auto max-w-md p-4">
      <h1 className="text-xl font-semibold text-slate-900">Join group</h1>
      <form onSubmit={onSubmit} className="mt-4 card space-y-3 p-4">
        <div>
          <label className="mb-1 block text-xs font-medium text-slate-600">Invite code</label>
          <input
            type="text"
            className="input font-mono uppercase tracking-widest"
            value={code}
            onChange={(e) => setCode(e.target.value.toUpperCase())}
            placeholder="K7X9QM"
            maxLength={8}
          />
        </div>
        {error && <div className="text-xs text-red-600">{error}</div>}
        <div className="flex justify-end gap-2">
          <Button variant="ghost" type="button" onClick={() => navigate(-1)}>
            Cancel
          </Button>
          <Button type="submit" disabled={submitting}>
            {submitting ? 'Joining…' : 'Join'}
          </Button>
        </div>
      </form>
    </div>
  )
}
