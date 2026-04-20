import { useMemo } from 'react'
import {
  DAY_END_MIN,
  DAY_NAMES,
  DAY_START_MIN,
  formatTime12,
  fromMinutes,
  humanDuration,
} from '../../utils/time.js'
import { computeCommonFreeByDay } from '../../utils/freeSlots.js'

const DAY_ORDER = [1, 2, 3, 4, 5, 6, 0]

export default function CommonSlotGrid({ events, memberUids }) {
  const free = useMemo(
    () => computeCommonFreeByDay(events, memberUids),
    [events, memberUids],
  )

  const total = DAY_END_MIN - DAY_START_MIN

  return (
    <div className="card overflow-hidden">
      <div className="grid grid-cols-[56px_repeat(7,_minmax(0,1fr))] border-b border-slate-200 bg-white">
        <div />
        {DAY_ORDER.map((d) => (
          <div
            key={d}
            className="p-2 text-center text-xs font-semibold uppercase tracking-wider text-slate-500"
          >
            {DAY_NAMES[d]}
          </div>
        ))}
      </div>
      <div
        className="relative grid grid-cols-[56px_repeat(7,_minmax(0,1fr))]"
        style={{ height: `${total * 1.2}px` }}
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
        {DAY_ORDER.map((d) => (
          <div key={d} className="relative border-r border-slate-200 bg-slate-50 last:border-r-0">
            {Array.from({ length: 16 }).map((_, i) => (
              <div
                key={i}
                className="absolute inset-x-0 border-t border-slate-100"
                style={{ top: `${(i / 15) * 100}%` }}
              />
            ))}
            {(free.get(d) || []).map((iv, idx) => {
              const top = ((iv.start - DAY_START_MIN) / total) * 100
              const height = ((iv.end - iv.start) / total) * 100
              return (
                <div
                  key={idx}
                  className="absolute left-1 right-1 rounded-md border border-emerald-300 bg-emerald-100/80 p-1 text-[10px] text-emerald-900 shadow-sm"
                  style={{ top: `${top}%`, height: `${height}%` }}
                  title={`${formatTime12(fromMinutes(iv.start))} – ${formatTime12(fromMinutes(iv.end))}`}
                >
                  <div className="truncate font-semibold">
                    {formatTime12(fromMinutes(iv.start))}
                  </div>
                  <div className="truncate">{humanDuration(iv.end - iv.start)}</div>
                </div>
              )
            })}
          </div>
        ))}
      </div>
    </div>
  )
}
