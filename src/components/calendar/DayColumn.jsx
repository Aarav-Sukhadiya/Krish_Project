import { useMemo } from 'react'
import EventBlock from './EventBlock.jsx'
import NowLine from './NowLine.jsx'
import { assignLanes } from '../../utils/layout.js'

export default function DayColumn({ date, events, showNow, onEventClick }) {
  const lanes = useMemo(() => assignLanes(events), [events])
  return (
    <div className="relative h-full border-r border-slate-200 last:border-r-0">
      <HourLines />
      {showNow && <NowLine />}
      {events.map((ev) => {
        const info = lanes[ev.id] || { lane: 0, lanes: 1 }
        return (
          <EventBlock
            key={ev.id}
            event={ev}
            lane={info.lane}
            lanes={info.lanes}
            onClick={onEventClick}
          />
        )
      })}
    </div>
  )
}

function HourLines() {
  const lines = []
  for (let i = 0; i <= 15; i += 1) {
    lines.push(
      <div
        key={i}
        className="absolute inset-x-0 border-t border-slate-100"
        style={{ top: `${(i / 15) * 100}%` }}
      />,
    )
  }
  return <>{lines}</>
}
