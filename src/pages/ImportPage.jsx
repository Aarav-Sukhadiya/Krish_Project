import { useMemo, useRef, useState } from 'react'
import { Link, useNavigate } from 'react-router-dom'
import Button from '../components/ui/Button.jsx'
import Spinner from '../components/ui/Spinner.jsx'
import { buildEventsFromGrid, guessMapping, parseFile } from '../services/importer.js'
import { batchCreateEvents, deleteAllUserEvents } from '../services/events.js'
import { useAuth } from '../hooks/useAuth.js'
import { useCalendar } from '../context/CalendarContext.jsx'
import { DAY_NAMES_LONG } from '../utils/time.js'

export default function ImportPage() {
  const fileRef = useRef(null)
  const [rows, setRows] = useState(null)
  const [parsing, setParsing] = useState(false)
  const [committing, setCommitting] = useState(false)
  const [replaceExisting, setReplaceExisting] = useState(false)
  const [error, setError] = useState(null)
  const [successCount, setSuccessCount] = useState(0)
  const [fileName, setFileName] = useState(null)
  const { user } = useAuth()
  const { refetch } = useCalendar()
  const navigate = useNavigate()

  async function onFile(e) {
    const file = e.target.files?.[0]
    if (!file) return
    setParsing(true)
    setError(null)
    setRows(null)
    setFileName(file.name)
    try {
      const parsed = await parseFile(file)
      setRows(parsed)
    } catch (err) {
      setError(`Failed to parse file: ${err.message}`)
    } finally {
      setParsing(false)
    }
  }

  const { mapping, previewEvents, detectionOk } = useMemo(() => {
    if (!rows) return { mapping: null, previewEvents: [], detectionOk: false }
    const m = guessMapping(rows)
    const ok = m.timeCol >= 0 && Object.keys(m.dayCols).length > 0
    const events = ok ? buildEventsFromGrid(rows, m) : []
    return { mapping: m, previewEvents: events, detectionOk: ok }
  }, [rows])

  async function onImport() {
    if (!user || !previewEvents.length) return
    setCommitting(true)
    setError(null)
    try {
      if (replaceExisting) await deleteAllUserEvents(user.uid)
      const enriched = previewEvents.map((ev) => ({
        ...ev,
        ownerUid: user.uid,
        calendarId: user.uid,
      }))
      await batchCreateEvents(enriched)
      await refetch()
      navigate('/calendar')
    } catch (err) {
      setError(err.message)
    } finally {
      setCommitting(false)
    }
  }

  return (
    <div className="mx-auto max-w-3xl p-4">
      <h1 className="text-xl font-semibold text-slate-900">Import timetable</h1>
      <p className="mt-1 text-sm text-slate-500">
        Upload a <code>.xlsx</code> or <code>.csv</code> and hit import. We'll parse cells like{' '}
        <code>Subject [Instructor] [Room]</code> and consolidate adjacent 15-minute rows.
      </p>

      <div className="mt-4 card p-6 text-center">
        <input
          ref={fileRef}
          type="file"
          accept=".xlsx,.xls,.csv"
          onChange={onFile}
          className="hidden"
        />
        <Button onClick={() => fileRef.current?.click()}>
          {fileName ? 'Choose a different file' : 'Choose file'}
        </Button>
        {fileName && (
          <div className="mt-2 text-xs text-slate-500">
            {fileName}
            {rows && !parsing && (
              <span className="ml-2">
                ({rows.length} rows × {rows[0]?.length || 0} cols)
              </span>
            )}
          </div>
        )}
        {parsing && (
          <div className="mt-3">
            <Spinner label="Parsing…" />
          </div>
        )}
      </div>

      {error && (
        <div className="mt-3 rounded-md border border-red-300 bg-red-50 p-3 text-sm text-red-800">
          {error}
        </div>
      )}

      {rows && !parsing && !detectionOk && (
        <div className="mt-4 card border-amber-300 bg-amber-50 p-4 text-sm text-amber-900">
          <div className="font-semibold">Couldn't detect your timetable structure.</div>
          <p className="mt-1 text-xs">
            Make sure your file has a column with time ranges (like <code>09:00-10:00</code> or{' '}
            <code>9am-10am</code>) and header cells named <code>Mon</code>, <code>Tue</code>,
            etc. You can try{' '}
            <a href="/sample-timetable.csv" className="underline" download>
              the sample CSV
            </a>{' '}
            to see the expected format.
          </p>
        </div>
      )}

      {rows && !parsing && detectionOk && (
        <>
          <div className="mt-4 card p-4">
            <div className="flex items-center justify-between">
              <div>
                <h2 className="text-sm font-semibold text-slate-800">
                  {previewEvents.length} events detected
                </h2>
                <p className="text-xs text-slate-500">
                  Time column: #{mapping.timeCol + 1} · Days mapped:{' '}
                  {Object.keys(mapping.dayCols).length}
                </p>
              </div>
            </div>

            {previewEvents.length === 0 ? (
              <p className="mt-2 text-xs text-slate-500">
                No events parsed — the mapping looks right but none of the cells contain
                recognizable content. Are the cells empty?
              </p>
            ) : (
              <div className="mt-3 max-h-72 overflow-y-auto text-xs">
                <table className="w-full">
                  <thead className="sticky top-0 bg-white text-left text-slate-500">
                    <tr>
                      <th className="py-1 pr-2">Day</th>
                      <th className="py-1 pr-2">Time</th>
                      <th className="py-1 pr-2">Title</th>
                      <th className="py-1 pr-2">Instructor</th>
                      <th className="py-1 pr-2">Room</th>
                    </tr>
                  </thead>
                  <tbody>
                    {previewEvents.slice(0, 100).map((e, i) => (
                      <tr key={i} className="border-t border-slate-100">
                        <td className="py-1 pr-2">{DAY_NAMES_LONG[e.dayOfWeek]?.slice(0, 3)}</td>
                        <td className="py-1 pr-2">
                          {e.startTime}–{e.endTime}
                        </td>
                        <td className="py-1 pr-2">{e.title}</td>
                        <td className="py-1 pr-2 text-slate-500">{e.instructor ?? '—'}</td>
                        <td className="py-1 pr-2 text-slate-500">{e.location ?? '—'}</td>
                      </tr>
                    ))}
                  </tbody>
                </table>
                {previewEvents.length > 100 && (
                  <div className="mt-2 text-slate-400">
                    + {previewEvents.length - 100} more…
                  </div>
                )}
              </div>
            )}
          </div>

          <div className="mt-4 flex items-center justify-between">
            <label className="flex items-center gap-2 text-xs text-slate-600">
              <input
                type="checkbox"
                checked={replaceExisting}
                onChange={(e) => setReplaceExisting(e.target.checked)}
              />
              Replace my existing events
            </label>
            <Button disabled={!previewEvents.length || committing} onClick={onImport}>
              {committing ? 'Importing…' : `Import ${previewEvents.length} events`}
            </Button>
          </div>
        </>
      )}
    </div>
  )
}
