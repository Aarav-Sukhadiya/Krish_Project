import { useEffect, useState } from 'react'
import Button from '../ui/Button.jsx'
import { DAY_NAMES_LONG } from '../../utils/time.js'

const BLANK = {
  title: '',
  location: '',
  instructor: '',
  dayOfWeek: 1,
  date: '',
  startTime: '09:00',
  endTime: '10:00',
  recurrence: 'weekly',
  color: '',
}

export default function EventForm({ initial, onSubmit, onDelete, submitting }) {
  const [form, setForm] = useState(BLANK)
  const [error, setError] = useState(null)

  useEffect(() => {
    setForm({ ...BLANK, ...(initial || {}) })
  }, [initial])

  function set(key, value) {
    setForm((f) => ({ ...f, [key]: value }))
  }

  async function onSave(e) {
    e.preventDefault()
    setError(null)
    if (!form.title.trim()) return setError('Title is required.')
    if (form.startTime >= form.endTime) return setError('End time must be after start time.')
    const payload = {
      title: form.title.trim(),
      location: form.location.trim() || null,
      instructor: form.instructor.trim() || null,
      startTime: form.startTime,
      endTime: form.endTime,
      recurrence: form.recurrence,
      color: form.color || null,
      dayOfWeek: form.recurrence === 'weekly' ? Number(form.dayOfWeek) : null,
      date: form.recurrence === 'once' ? form.date : null,
    }
    if (form.recurrence === 'once' && !form.date) return setError('Date is required for one-off events.')
    await onSubmit(payload)
  }

  return (
    <form onSubmit={onSave} className="space-y-3">
      <div>
        <label className="mb-1 block text-xs font-medium text-slate-600">Title</label>
        <input
          type="text"
          className="input"
          value={form.title}
          onChange={(e) => set('title', e.target.value)}
          placeholder="e.g. Fundamental DSA"
          required
        />
      </div>
      <div className="grid grid-cols-2 gap-3">
        <div>
          <label className="mb-1 block text-xs font-medium text-slate-600">Location</label>
          <input
            type="text"
            className="input"
            value={form.location}
            onChange={(e) => set('location', e.target.value)}
            placeholder="Class A - 2nd Floor"
          />
        </div>
        <div>
          <label className="mb-1 block text-xs font-medium text-slate-600">Instructor</label>
          <input
            type="text"
            className="input"
            value={form.instructor}
            onChange={(e) => set('instructor', e.target.value)}
            placeholder="Utkarsh"
          />
        </div>
      </div>
      <div className="grid grid-cols-2 gap-3">
        <div>
          <label className="mb-1 block text-xs font-medium text-slate-600">Recurrence</label>
          <select
            className="input"
            value={form.recurrence}
            onChange={(e) => set('recurrence', e.target.value)}
          >
            <option value="weekly">Weekly</option>
            <option value="once">One-off</option>
          </select>
        </div>
        {form.recurrence === 'weekly' ? (
          <div>
            <label className="mb-1 block text-xs font-medium text-slate-600">Day</label>
            <select
              className="input"
              value={form.dayOfWeek}
              onChange={(e) => set('dayOfWeek', e.target.value)}
            >
              {DAY_NAMES_LONG.map((n, i) => (
                <option key={n} value={i}>
                  {n}
                </option>
              ))}
            </select>
          </div>
        ) : (
          <div>
            <label className="mb-1 block text-xs font-medium text-slate-600">Date</label>
            <input
              type="date"
              className="input"
              value={form.date}
              onChange={(e) => set('date', e.target.value)}
            />
          </div>
        )}
      </div>
      <div className="grid grid-cols-2 gap-3">
        <div>
          <label className="mb-1 block text-xs font-medium text-slate-600">Start</label>
          <input
            type="time"
            className="input"
            value={form.startTime}
            onChange={(e) => set('startTime', e.target.value)}
          />
        </div>
        <div>
          <label className="mb-1 block text-xs font-medium text-slate-600">End</label>
          <input
            type="time"
            className="input"
            value={form.endTime}
            onChange={(e) => set('endTime', e.target.value)}
          />
        </div>
      </div>
      <div>
        <label className="mb-1 block text-xs font-medium text-slate-600">
          Color <span className="text-slate-400">(optional)</span>
        </label>
        <input
          type="color"
          className="h-10 w-16 cursor-pointer rounded border border-slate-300"
          value={form.color || '#2563eb'}
          onChange={(e) => set('color', e.target.value)}
        />
      </div>
      {error && <div className="text-xs text-red-600">{error}</div>}
      <div className="flex items-center justify-between pt-2">
        {onDelete ? (
          <Button variant="danger" type="button" onClick={onDelete} disabled={submitting}>
            Delete
          </Button>
        ) : (
          <div />
        )}
        <Button type="submit" disabled={submitting}>
          {submitting ? 'Saving…' : 'Save'}
        </Button>
      </div>
    </form>
  )
}
