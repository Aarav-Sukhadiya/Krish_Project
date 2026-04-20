import { useNow } from '../../hooks/useNow.js'
import { DAY_END_MIN, DAY_START_MIN, nowMinutes } from '../../utils/time.js'

export default function NowLine() {
  const now = useNow(30_000)
  const mins = nowMinutes(now)
  if (mins < DAY_START_MIN || mins > DAY_END_MIN) return null
  const top = ((mins - DAY_START_MIN) / (DAY_END_MIN - DAY_START_MIN)) * 100
  return (
    <div
      className="pointer-events-none absolute left-0 right-0 z-20"
      style={{ top: `${top}%` }}
    >
      <div className="flex items-center">
        <div className="h-2 w-2 -ml-1 rounded-full bg-red-500" />
        <div className="h-px flex-1 bg-red-500" />
      </div>
    </div>
  )
}
