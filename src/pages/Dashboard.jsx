import { Link } from 'react-router-dom'
import NextClassCard from '../components/dashboard/NextClassCard.jsx'
import TodayList from '../components/dashboard/TodayList.jsx'
import Spinner from '../components/ui/Spinner.jsx'
import { useCalendar } from '../context/CalendarContext.jsx'
import { useAuth } from '../hooks/useAuth.js'
import { useNow } from '../hooks/useNow.js'
import { DAY_NAMES_LONG } from '../utils/time.js'

export default function Dashboard() {
  const { user } = useAuth()
  const { events, loading } = useCalendar()
  const now = useNow(60_000)

  const greeting = greetingFor(now.getHours())
  const name = user?.displayName?.split(' ')[0] || 'there'

  return (
    <div className="mx-auto max-w-3xl space-y-4 p-4">
      <div>
        <div className="text-xs uppercase tracking-wider text-slate-500">
          {DAY_NAMES_LONG[now.getDay()]}, {now.toLocaleDateString(undefined, {
            month: 'long',
            day: 'numeric',
          })}
        </div>
        <h1 className="mt-1 text-2xl font-semibold text-slate-900">
          {greeting}, {name}
        </h1>
      </div>

      {loading ? (
        <Spinner label="Loading your calendar…" />
      ) : events.length === 0 ? (
        <div className="card p-6 text-center">
          <div className="text-base font-semibold text-slate-800">
            Your calendar is empty.
          </div>
          <p className="mt-1 text-sm text-slate-500">
            Import your timetable or add your first event.
          </p>
          <div className="mt-3 flex justify-center gap-2">
            <Link to="/calendar/import" className="btn-primary">
              Import timetable
            </Link>
            <Link to="/calendar" className="btn-ghost">
              Add manually
            </Link>
          </div>
        </div>
      ) : (
        <>
          <NextClassCard events={events} />
          <TodayList events={events} />
        </>
      )}
    </div>
  )
}

function greetingFor(h) {
  if (h < 5) return 'Still up'
  if (h < 12) return 'Good morning'
  if (h < 17) return 'Good afternoon'
  if (h < 21) return 'Good evening'
  return 'Good night'
}
