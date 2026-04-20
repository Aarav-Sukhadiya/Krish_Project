import * as XLSX from 'xlsx'
import { fromMinutes, toMinutes } from '../utils/time.js'

// Parse a File into a 2D array of raw cells (strings).
export async function parseFile(file) {
  const buf = await file.arrayBuffer()
  const wb = XLSX.read(buf, { type: 'array' })
  const sheet = wb.Sheets[wb.SheetNames[0]]
  const rows = XLSX.utils.sheet_to_json(sheet, { header: 1, defval: '', raw: false })
  return rows.map((r) => r.map((c) => String(c ?? '').trim()))
}

// Extract {title, instructor, location} from a cell like:
//   "Fundamental DSA [Utkarsh] [Class A - 2nd Floor]"
// Also tolerates parentheses or missing brackets.
const BRACKET_RE = /\[([^\]]+)\]|\(([^)]+)\)/g
export function parseCell(text) {
  if (!text) return null
  const brackets = []
  let m
  const re = new RegExp(BRACKET_RE.source, BRACKET_RE.flags)
  while ((m = re.exec(text))) brackets.push(m[1] || m[2])
  const title = text.replace(re, '').replace(/\s+/g, ' ').trim()
  if (!title) return null
  let instructor = null
  let location = null
  if (brackets.length === 1) {
    // Heuristic: a room usually contains digits or "Floor"/"Room" keywords.
    if (/\d|floor|room|lab|class/i.test(brackets[0])) location = brackets[0]
    else instructor = brackets[0]
  } else if (brackets.length >= 2) {
    instructor = brackets[0]
    location = brackets[1]
  }
  return { title, instructor, location }
}

// Parse a time-slot string like "9:00 - 9:15" or "09:00-09:15" into {start, end} "HH:MM".
export function parseSlot(text) {
  if (!text) return null
  const normalized = text.replace(/\s+/g, '').toLowerCase()
  const m = normalized.match(
    /^(\d{1,2})(?::(\d{2}))?(am|pm)?[-–to]+(\d{1,2})(?::(\d{2}))?(am|pm)?$/i,
  )
  if (!m) return null
  let [, h1, mi1, ap1, h2, mi2, ap2] = m
  function to24(h, ap) {
    let hh = Number(h)
    if (ap === 'pm' && hh < 12) hh += 12
    if (ap === 'am' && hh === 12) hh = 0
    return hh
  }
  const hh1 = to24(h1, ap1)
  const hh2 = to24(h2, ap2 || ap1)
  return {
    start: `${String(hh1).padStart(2, '0')}:${(mi1 || '00').padStart(2, '0')}`,
    end: `${String(hh2).padStart(2, '0')}:${(mi2 || '00').padStart(2, '0')}`,
  }
}

// Given rows and a mapping { timeCol, dayCols: { 1: col, 2: col, ... } },
// produce normalized events (weekly recurrence) with consolidated time ranges.
export function buildEventsFromGrid(rows, mapping) {
  const events = []
  const { timeCol, dayCols, startRow = 1 } = mapping

  for (const [dayStr, col] of Object.entries(dayCols)) {
    if (col == null || col === '') continue
    const dayOfWeek = Number(dayStr)
    let active = null // { cell, start, end }

    for (let r = startRow; r < rows.length; r += 1) {
      const row = rows[r] || []
      const slot = parseSlot(row[timeCol])
      const cellText = (row[col] || '').trim()

      if (!slot) {
        if (active) {
          commit(active, dayOfWeek, events)
          active = null
        }
        continue
      }

      if (!cellText) {
        if (active) {
          commit(active, dayOfWeek, events)
          active = null
        }
        continue
      }

      if (active && active.cell === cellText && active.end === slot.start) {
        active.end = slot.end
      } else {
        if (active) commit(active, dayOfWeek, events)
        active = { cell: cellText, start: slot.start, end: slot.end }
      }
    }
    if (active) commit(active, dayOfWeek, events)
  }

  return events
}

function commit(active, dayOfWeek, out) {
  const parsed = parseCell(active.cell)
  if (!parsed) return
  out.push({
    title: parsed.title,
    instructor: parsed.instructor,
    location: parsed.location,
    dayOfWeek,
    startTime: active.start,
    endTime: active.end,
    recurrence: 'weekly',
    date: null,
  })
}

// Heuristic: scan the first few rows to guess which column is the time column
// and which columns correspond to Mon–Fri.
export function guessMapping(rows) {
  const scanRows = Math.min(rows.length, 10)
  let timeCol = -1
  for (let c = 0; c < (rows[0]?.length || 0); c += 1) {
    let hits = 0
    for (let r = 0; r < scanRows; r += 1) {
      if (parseSlot(rows[r]?.[c])) hits += 1
    }
    if (hits >= 2) {
      timeCol = c
      break
    }
  }

  const dayNames = ['Sun', 'Mon', 'Tue', 'Wed', 'Thu', 'Fri', 'Sat']
  const dayCols = {}
  for (let r = 0; r < scanRows; r += 1) {
    const row = rows[r] || []
    row.forEach((cell, c) => {
      const lower = cell.toLowerCase()
      dayNames.forEach((n, i) => {
        if (lower.startsWith(n.toLowerCase()) && dayCols[i] == null) {
          dayCols[i] = c
        }
      })
    })
  }

  return { timeCol, dayCols, startRow: 1 }
}
