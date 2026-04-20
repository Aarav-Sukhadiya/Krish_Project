import { useMemo } from 'react'
import { useNow } from '../../hooks/useNow.js'
import { formatTime12, isEventOnDay, nowMinutes, toMinutes } from '../../utils/time.js'
import { colorForTitle } from '../../utils/colors.js'

export default function TodayList({ events }) {
  const now = useNow(60_000)
  const items = useMemo(() => {
    return events
      .filter((e) => isEventOnDay(e, now))
      .sort((a, b) => toMinutes(a.startTime) - toMinutes(b.startTime))
  }, [events, now])

  if (!items.length) {
    return (
      <div className="card p-6 text-center text-sm text-slate-500">Free day — nothing scheduled.</div>
    )
  }

  const m = nowMinutes(now)

  return (
    <div className="card divide-y divide-slate-100">
      <div className="px-4 py-3 text-xs font-semibold uppercase tracking-wider text-slate-500">
        Today
      </div>
      {items.map((ev) => {
        const done = toMinutes(ev.endTime) <= m
        const live = toMinutes(ev.startTime) <= m && toMinutes(ev.endTime) > m
        const color = colorForTitle(ev.title)
        return (
          <div
            key={ev.id}
            className={`flex items-start gap-3 px-4 py-3 ${done ? 'opacity-60' : ''}`}
          >
            <div className="w-16 shrink-0 text-xs text-slate-500">
              {formatTime12(ev.startTime)}
            </div>
            <div className="h-2 w-2 mt-1.5 shrink-0 rounded-full" style={{ background: color }} />
            <div className="min-w-0 flex-1">
              <div className="flex items-center gap-2">
                <div className="truncate text-sm font-medium text-slate-800">{ev.title}</div>
                {live && (
                  <span className="rounded-full bg-red-100 px-2 py-0.5 text-[10px] font-semibold text-red-700">
                    LIVE
                  </span>
                )}
              </div>
              {(ev.location || ev.instructor) && (
                <div className="truncate text-xs text-slate-500">
                  {[ev.location, ev.instructor].filter(Boolean).join(' · ')}
                </div>
              )}
            </div>
          </div>
        )
      })}
    </div>
  )
}
