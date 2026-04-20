import { useMemo, useState } from 'react'
import { Link, useSearchParams } from 'react-router-dom'
import Button from '../components/ui/Button.jsx'
import Modal from '../components/ui/Modal.jsx'
import Spinner from '../components/ui/Spinner.jsx'
import WeekGrid from '../components/calendar/WeekGrid.jsx'
import DayColumn from '../components/calendar/DayColumn.jsx'
import EventForm from '../components/calendar/EventForm.jsx'
import { useCalendar } from '../context/CalendarContext.jsx'
import { useAuth } from '../hooks/useAuth.js'
import {
  DAY_END_MIN,
  DAY_NAMES_LONG,
  DAY_START_MIN,
  formatTime12,
  fromMinutes,
  isEventOnDay,
  isoDate,
} from '../utils/time.js'
import { createEvent, deleteEvent, updateEvent } from '../services/events.js'

export default function CalendarPage() {
  const { events, loading, refetch } = useCalendar()
  const { user } = useAuth()
  const [params, setParams] = useSearchParams()
  const view = params.get('view') === 'day' ? 'day' : 'week'
  const dateParam = params.get('date')
  const anchor = useMemo(() => (dateParam ? new Date(dateParam) : new Date()), [dateParam])

  const [editing, setEditing] = useState(null) // event or 'new' or null
  const [submitting, setSubmitting] = useState(false)
  const [modalError, setModalError] = useState(null)

  const dayEvents = useMemo(
    () => events.filter((e) => isEventOnDay(e, anchor)),
    [events, anchor],
  )

  function setView(v) {
    const next = new URLSearchParams(params)
    next.set('view', v)
    setParams(next, { replace: true })
  }

  function shift(days) {
    const next = new Date(anchor)
    next.setDate(next.getDate() + days)
    const p = new URLSearchParams(params)
    p.set('date', isoDate(next))
    setParams(p, { replace: true })
  }

  async function onSubmit(payload) {
    setSubmitting(true)
    setModalError(null)
    try {
      if (editing === 'new') {
        await createEvent({
          ...payload,
          ownerUid: user.uid,
          calendarId: user.uid,
        })
      } else if (editing) {
        await updateEvent(editing.id, payload)
      }
      await refetch()
      setEditing(null)
    } catch (err) {
      console.error('Event save failed:', err)
      setModalError(err.message || 'Save failed. Check the console for details.')
    } finally {
      setSubmitting(false)
    }
  }

  async function onDelete() {
    if (!editing || editing === 'new') return
    setSubmitting(true)
    setModalError(null)
    try {
      await deleteEvent(editing.id)
      await refetch()
      setEditing(null)
    } catch (err) {
      console.error('Event delete failed:', err)
      setModalError(err.message || 'Delete failed. Check the console for details.')
    } finally {
      setSubmitting(false)
    }
  }

  function closeModal() {
    setEditing(null)
    setModalError(null)
  }

  return (
    <div className="mx-auto max-w-6xl p-4">
      <div className="mb-4 flex flex-wrap items-center justify-between gap-2">
        <div className="flex items-center gap-2">
          <Button variant="ghost" onClick={() => shift(view === 'week' ? -7 : -1)}>
            ←
          </Button>
          <div className="text-sm font-medium text-slate-700">
            {view === 'week'
              ? `Week of ${anchor.toLocaleDateString(undefined, { month: 'short', day: 'numeric' })}`
              : `${DAY_NAMES_LONG[anchor.getDay()]}, ${anchor.toLocaleDateString(undefined, {
                  month: 'short',
                  day: 'numeric',
                })}`}
          </div>
          <Button variant="ghost" onClick={() => shift(view === 'week' ? 7 : 1)}>
            →
          </Button>
          <Button
            variant="ghost"
            onClick={() => {
              const p = new URLSearchParams(params)
              p.set('date', isoDate(new Date()))
              setParams(p, { replace: true })
            }}
          >
            Today
          </Button>
        </div>
        <div className="flex items-center gap-2">
          <div className="rounded-lg border border-slate-200 bg-white p-0.5 text-xs">
            <button
              type="button"
              onClick={() => setView('week')}
              className={`rounded-md px-3 py-1 ${
                view === 'week' ? 'bg-slate-900 text-white' : 'text-slate-600'
              }`}
            >
              Week
            </button>
            <button
              type="button"
              onClick={() => setView('day')}
              className={`rounded-md px-3 py-1 ${
                view === 'day' ? 'bg-slate-900 text-white' : 'text-slate-600'
              }`}
            >
              Day
            </button>
          </div>
          <Link to="/calendar/import" className="btn-ghost text-xs">
            Import
          </Link>
          <Button onClick={() => setEditing('new')}>+ Event</Button>
        </div>
      </div>

      {loading ? (
        <Spinner label="Loading events…" />
      ) : view === 'week' ? (
        <WeekGrid events={events} anchorDate={anchor} onEventClick={setEditing} />
      ) : (
        <DayView date={anchor} events={dayEvents} onEventClick={setEditing} />
      )}

      <Modal
        open={Boolean(editing)}
        onClose={closeModal}
        title={editing === 'new' ? 'New event' : 'Edit event'}
      >
        {modalError && (
          <div className="mb-3 rounded-md border border-red-300 bg-red-50 p-2 text-xs text-red-800">
            {modalError}
          </div>
        )}
        <EventForm
          initial={editing === 'new' ? null : editing}
          onSubmit={onSubmit}
          onDelete={editing && editing !== 'new' ? onDelete : null}
          submitting={submitting}
        />
      </Modal>
    </div>
  )
}

function DayView({ date, events, onEventClick }) {
  const today = isoDate(new Date())
  return (
    <div className="card overflow-hidden">
      <div
        className="grid grid-cols-[56px_minmax(0,1fr)] relative"
        style={{ height: `${(DAY_END_MIN - DAY_START_MIN) * 1.2}px` }}
      >
        <div className="relative border-r border-slate-200">
          {Array.from({ length: 16 }).map((_, i) => (
            <div
              key={i}
              className="absolute left-0 right-1 text-right text-[10px] text-slate-400"
              style={{ top: `${(i / 15) * 100}%`, transform: 'translateY(-50%)' }}
            >
              {i === 0 ? '' : formatTime12(fromMinutes(DAY_START_MIN + i * 60))}
            </div>
          ))}
        </div>
        <DayColumn
          date={date}
          events={events}
          showNow={isoDate(date) === today}
          onEventClick={onEventClick}
        />
      </div>
    </div>
  )
}
