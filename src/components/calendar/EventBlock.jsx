import { DAY_END_MIN, DAY_START_MIN, formatTime12, toMinutes } from '../../utils/time.js'
import { colorForTitle, tintedBackground } from '../../utils/colors.js'

export default function EventBlock({ event, lane = 0, lanes = 1, onClick }) {
  const total = DAY_END_MIN - DAY_START_MIN
  const start = Math.max(DAY_START_MIN, toMinutes(event.startTime))
  const end = Math.min(DAY_END_MIN, toMinutes(event.endTime))
  if (end <= start) return null

  const top = ((start - DAY_START_MIN) / total) * 100
  const height = ((end - start) / total) * 100
  const widthPct = 100 / lanes
  const leftPct = lane * widthPct

  const color = event.color || colorForTitle(event.title)

  return (
    <button
      type="button"
      onClick={() => onClick?.(event)}
      style={{
        top: `${top}%`,
        height: `${height}%`,
        left: `calc(${leftPct}% + 2px)`,
        width: `calc(${widthPct}% - 4px)`,
        borderLeftColor: color,
        backgroundColor: tintedBackground(color),
      }}
      className="absolute rounded-md border-l-4 bg-white/80 p-1.5 text-left text-xs shadow-sm transition hover:shadow-md focus:outline-none focus:ring-2 focus:ring-brand-500"
    >
      <div className="line-clamp-1 font-semibold text-slate-800">{event.title}</div>
      <div className="line-clamp-1 text-[10px] text-slate-500">
        {formatTime12(event.startTime)} – {formatTime12(event.endTime)}
      </div>
      {event.location && (
        <div className="line-clamp-1 text-[10px] text-slate-500">{event.location}</div>
      )}
    </button>
  )
}
