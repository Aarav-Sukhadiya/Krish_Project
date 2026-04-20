import { useCallback, useMemo, useState } from 'react'
import Spinner from '../components/ui/Spinner.jsx'
import { useRoomBookings } from '../hooks/useRoomBookings.js'
import { useNow } from '../hooks/useNow.js'
import { computeRoomStatus } from '../utils/rooms.js'
import { formatTime12, humanDuration, nowMinutes, toMinutes } from '../utils/time.js'

export default function RoomsPage() {
  const { bookings, loading } = useRoomBookings()
  const now = useNow(60_000)
  const [picked, setPicked] = useState('') // "HH:MM" or ''

  const when = useMemo(() => {
    if (!picked) return now
    const d = new Date(now)
    const [h, m] = picked.split(':').map(Number)
    d.setHours(h, m, 0, 0)
    return d
  }, [now, picked])

  const rooms = useMemo(() => computeRoomStatus(bookings, when), [bookings, when])

  const refMinutes = useMemo(() => nowMinutes(when), [when])

  const onPick = useCallback((e) => setPicked(e.target.value), [])

  return (
    <div className="mx-auto max-w-3xl p-4">
      <div className="mb-4 flex flex-wrap items-center justify-between gap-2">
        <div>
          <h1 className="text-xl font-semibold text-slate-900">Free right now</h1>
          <p className="text-xs text-slate-500">
            Based on every imported timetable. Updates live.
          </p>
        </div>
        <label className="flex items-center gap-2 text-xs text-slate-600">
          At time:
          <input type="time" className="input w-28" value={picked} onChange={onPick} />
          {picked && (
            <button
              type="button"
              className="text-brand-600 hover:underline"
              onClick={() => setPicked('')}
            >
              Now
            </button>
          )}
        </label>
      </div>

      {loading ? (
        <Spinner label="Loading room bookings…" />
      ) : rooms.length === 0 ? (
        <div className="card p-6 text-center text-sm text-slate-500">
          No rooms known yet. Import a timetable with room info to get started.
        </div>
      ) : (
        <div className="grid gap-3 sm:grid-cols-2">
          {rooms.map((r) => (
            <div
              key={r.room}
              className={`card p-4 ${
                r.status === 'free' ? 'border-emerald-200' : 'border-slate-200'
              }`}
            >
              <div className="flex items-center justify-between">
                <div className="truncate font-medium text-slate-800">{r.room}</div>
                <span
                  className={`rounded-full px-2 py-0.5 text-[10px] font-semibold ${
                    r.status === 'free'
                      ? 'bg-emerald-100 text-emerald-700'
                      : 'bg-amber-100 text-amber-700'
                  }`}
                >
                  {r.status === 'free' ? 'FREE' : 'IN USE'}
                </span>
              </div>
              <div className="mt-1 text-xs text-slate-500">
                {r.status === 'free' ? (
                  r.untilTime ? (
                    <>
                      Free for {humanDuration(toMinutes(r.untilTime) - refMinutes)} · next booking{' '}
                      {formatTime12(r.untilTime)}
                    </>
                  ) : (
                    <>Free for the rest of the day.</>
                  )
                ) : (
                  <>Booked until {formatTime12(r.untilTime)}</>
                )}
              </div>
            </div>
          ))}
        </div>
      )}
    </div>
  )
}
