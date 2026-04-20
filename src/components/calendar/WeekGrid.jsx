import { useEffect, useMemo, useRef } from 'react'
import DayColumn from './DayColumn.jsx'
import {
  DAY_END_MIN,
  DAY_NAMES,
  DAY_START_MIN,
  isoDate,
  formatTime12,
  fromMinutes,
  isEventOnDay,
} from '../../utils/time.js'

function weekDatesStartingMonday(anchor = new Date()) {
  const d = new Date(anchor)
  const offset = ((d.getDay() + 6) % 7) // 0 for Mon..6 for Sun
  d.setDate(d.getDate() - offset)
  return Array.from({ length: 7 }).map((_, i) => {
    const x = new Date(d)
    x.setDate(d.getDate() + i)
    return x
  })
}

const HOUR_LABELS = Array.from({ length: 16 }).map((_, i) => DAY_START_MIN + i * 60)

export default function WeekGrid({ events, onEventClick, anchorDate }) {
  const days = useMemo(() => weekDatesStartingMonday(anchorDate), [anchorDate])
  const today = isoDate(new Date())

  const byDay = useMemo(() => {
    return days.map((d) => events.filter((e) => isEventOnDay(e, d)))
  }, [events, days])

  const scrollRef = useRef(null)

  useEffect(() => {
    const el = scrollRef.current
    if (!el) return
    // scroll to ~8am on mount
    const frac = (8 * 60 - DAY_START_MIN) / (DAY_END_MIN - DAY_START_MIN)
    el.scrollTop = Math.max(0, frac * el.scrollHeight - 80)
  }, [])

  return (
    <div className="card overflow-hidden">
      <div className="grid grid-cols-[56px_repeat(7,_minmax(0,1fr))] border-b border-slate-200 bg-white">
        <div />
        {days.map((d, i) => (
          <div key={i} className="p-2 text-center">
            <div className="text-[10px] uppercase tracking-wider text-slate-500">
              {DAY_NAMES[d.getDay()]}
            </div>
            <div
              className={`mx-auto mt-0.5 inline-flex h-7 w-7 items-center justify-center rounded-full text-sm font-semibold ${
                isoDate(d) === today ? 'bg-brand-600 text-white' : 'text-slate-700'
              }`}
            >
              {d.getDate()}
            </div>
          </div>
        ))}
      </div>
      <div ref={scrollRef} className="relative max-h-[72vh] overflow-y-auto">
        <div
          className="grid grid-cols-[56px_repeat(7,_minmax(0,1fr))]"
          style={{ height: `${(DAY_END_MIN - DAY_START_MIN) * 1.2}px` }}
        >
          <div className="relative">
            {HOUR_LABELS.map((m, i) => (
              <div
                key={m}
                className="absolute left-0 right-1 text-right text-[10px] text-slate-400"
                style={{ top: `${(i / 15) * 100}%`, transform: 'translateY(-50%)' }}
              >
                {i === 0 ? '' : formatTime12(fromMinutes(m))}
              </div>
            ))}
          </div>
          {days.map((d, i) => (
            <DayColumn
              key={i}
              date={d}
              events={byDay[i]}
              showNow={isoDate(d) === today}
              onEventClick={onEventClick}
            />
          ))}
        </div>
      </div>
    </div>
  )
}
