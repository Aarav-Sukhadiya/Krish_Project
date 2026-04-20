import { useMemo } from 'react'
import { useNow } from '../../hooks/useNow.js'
import {
  formatTime12,
  humanDuration,
  isEventOnDay,
  nowMinutes,
  toMinutes,
} from '../../utils/time.js'
import { colorForTitle, tintedBackground } from '../../utils/colors.js'

export default function NextClassCard({ events }) {
  const now = useNow(30_000)
  const { current, next } = useMemo(() => {
    const todayEvents = events
      .filter((e) => isEventOnDay(e, now))
      .sort((a, b) => toMinutes(a.startTime) - toMinutes(b.startTime))
    const m = nowMinutes(now)
    const current = todayEvents.find(
      (e) => toMinutes(e.startTime) <= m && toMinutes(e.endTime) > m,
    )
    const next = todayEvents.find((e) => toMinutes(e.startTime) > m)
    return { current, next }
  }, [events, now])

  if (!current && !next) {
    return (
      <div className="card p-6 text-center">
        <div className="text-2xl">🎉</div>
        <div className="mt-2 text-base font-semibold text-slate-800">No more classes today</div>
        <div className="text-xs text-slate-500">Enjoy the free time.</div>
      </div>
    )
  }

  const m = nowMinutes(now)
  const color = colorForTitle((current || next).title)

  return (
    <div
      className="card overflow-hidden"
      style={{ borderLeft: `6px solid ${color}`, background: tintedBackground(color) }}
    >
      <div className="p-5">
        {current ? (
          <>
            <div className="text-[10px] uppercase tracking-wider text-slate-500">In class now</div>
            <div className="mt-1 text-2xl font-semibold text-slate-900">{current.title}</div>
            <div className="mt-1 text-sm text-slate-600">
              {formatTime12(current.startTime)} – {formatTime12(current.endTime)} ·{' '}
              {humanDuration(toMinutes(current.endTime) - m)} left
            </div>
            {current.location && (
              <div className="text-sm text-slate-600">📍 {current.location}</div>
            )}
            {current.instructor && (
              <div className="text-sm text-slate-600">👤 {current.instructor}</div>
            )}
            {next && (
              <div className="mt-3 text-xs text-slate-500">
                Next: {next.title} at {formatTime12(next.startTime)}
              </div>
            )}
          </>
        ) : (
          <>
            <div className="text-[10px] uppercase tracking-wider text-slate-500">Up next</div>
            <div className="mt-1 text-2xl font-semibold text-slate-900">{next.title}</div>
            <div className="mt-1 text-sm text-slate-600">
              Starts in {humanDuration(toMinutes(next.startTime) - m)} ·{' '}
              {formatTime12(next.startTime)}
            </div>
            {next.location && <div className="text-sm text-slate-600">📍 {next.location}</div>}
            {next.instructor && <div className="text-sm text-slate-600">👤 {next.instructor}</div>}
          </>
        )}
      </div>
    </div>
  )
}
