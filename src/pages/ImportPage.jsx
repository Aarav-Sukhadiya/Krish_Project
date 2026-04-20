import { useMemo, useRef, useState } from 'react'
import { useNavigate } from 'react-router-dom'
import Button from '../components/ui/Button.jsx'
import Spinner from '../components/ui/Spinner.jsx'
import { buildEventsFromGrid, guessMapping, parseFile } from '../services/importer.js'
import { batchCreateEvents, deleteAllUserEvents } from '../services/events.js'
import { useAuth } from '../hooks/useAuth.js'
import { DAY_NAMES_LONG } from '../utils/time.js'

export default function ImportPage() {
  const fileRef = useRef(null)
  const [rows, setRows] = useState(null)
  const [mapping, setMapping] = useState(null)
  const [parsing, setParsing] = useState(false)
  const [committing, setCommitting] = useState(false)
  const [replaceExisting, setReplaceExisting] = useState(false)
  const [error, setError] = useState(null)
  const { user } = useAuth()
  const navigate = useNavigate()

  async function onFile(e) {
    const file = e.target.files?.[0]
    if (!file) return
    setParsing(true)
    setError(null)
    try {
      const parsed = await parseFile(file)
      setRows(parsed)
      setMapping(guessMapping(parsed))
    } catch (err) {
      setError(`Failed to parse file: ${err.message}`)
    } finally {
      setParsing(false)
    }
  }

  const previewEvents = useMemo(() => {
    if (!rows || !mapping) return []
    try {
      return buildEventsFromGrid(rows, mapping)
    } catch (err) {
      console.error(err)
      return []
    }
  }, [rows, mapping])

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
      navigate('/calendar')
    } catch (err) {
      setError(err.message)
    } finally {
      setCommitting(false)
    }
  }

  function updateDayCol(day, col) {
    setMapping((m) => ({
      ...m,
      dayCols: { ...m.dayCols, [day]: col === '' ? null : Number(col) },
    }))
  }

  const columnCount = rows?.[0]?.length || 0

  return (
    <div className="mx-auto max-w-5xl p-4">
      <h1 className="text-xl font-semibold text-slate-900">Import timetable</h1>
      <p className="mt-1 text-sm text-slate-500">
        Upload a <code>.xlsx</code> or <code>.csv</code>. We'll parse cells like{' '}
        <code>Subject [Instructor] [Room]</code> and consolidate adjacent 15-minute rows.
      </p>

      <div className="mt-4 card p-4">
        <input
          ref={fileRef}
          type="file"
          accept=".xlsx,.xls,.csv"
          onChange={onFile}
          className="hidden"
        />
        <div className="flex items-center gap-3">
          <Button onClick={() => fileRef.current?.click()}>Choose file…</Button>
          {parsing && <Spinner label="Parsing…" />}
          {rows && !parsing && (
            <span className="text-xs text-slate-500">
              {rows.length} rows × {columnCount} columns
            </span>
          )}
        </div>
      </div>

      {error && (
        <div className="mt-3 rounded-md border border-red-300 bg-red-50 p-3 text-sm text-red-800">
          {error}
        </div>
      )}

      {rows && (
        <>
          <div className="mt-4 card p-4">
            <h2 className="text-sm font-semibold text-slate-800">Column mapping</h2>
            <p className="mt-1 text-xs text-slate-500">
              Tell us which column holds time slots and which columns belong to each weekday.
            </p>
            <div className="mt-3 grid grid-cols-2 gap-3 sm:grid-cols-4">
              <label className="text-xs">
                <span className="mb-1 block font-medium text-slate-600">Time column</span>
                <select
                  className="input"
                  value={mapping.timeCol}
                  onChange={(e) =>
                    setMapping((m) => ({ ...m, timeCol: Number(e.target.value) }))
                  }
                >
                  {Array.from({ length: columnCount }).map((_, i) => (
                    <option key={i} value={i}>
                      Column {i + 1}
                    </option>
                  ))}
                </select>
              </label>
              <label className="text-xs">
                <span className="mb-1 block font-medium text-slate-600">Start row</span>
                <input
                  type="number"
                  min={0}
                  className="input"
                  value={mapping.startRow}
                  onChange={(e) =>
                    setMapping((m) => ({ ...m, startRow: Number(e.target.value) || 0 }))
                  }
                />
              </label>
              {DAY_NAMES_LONG.map((n, idx) => (
                <label key={n} className="text-xs">
                  <span className="mb-1 block font-medium text-slate-600">{n}</span>
                  <select
                    className="input"
                    value={mapping.dayCols[idx] ?? ''}
                    onChange={(e) => updateDayCol(idx, e.target.value)}
                  >
                    <option value="">— none —</option>
                    {Array.from({ length: columnCount }).map((_, i) => (
                      <option key={i} value={i}>
                        Column {i + 1}
                      </option>
                    ))}
                  </select>
                </label>
              ))}
            </div>
          </div>

          <div className="mt-4 card p-4">
            <h2 className="text-sm font-semibold text-slate-800">
              Preview ({previewEvents.length} events)
            </h2>
            {previewEvents.length === 0 ? (
              <p className="mt-2 text-xs text-slate-500">
                No events detected — double-check the column mapping above.
              </p>
            ) : (
              <div className="mt-2 max-h-72 overflow-y-auto text-xs">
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
                  <div className="mt-2 text-slate-400">+ {previewEvents.length - 100} more…</div>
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
            <Button
              disabled={!previewEvents.length || committing}
              onClick={onImport}
            >
              {committing ? 'Importing…' : `Import ${previewEvents.length} events`}
            </Button>
          </div>
        </>
      )}
    </div>
  )
}
