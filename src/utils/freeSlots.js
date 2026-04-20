import { DAY_END_MIN, DAY_START_MIN, toMinutes } from './time.js'

// Subtract a list of busy intervals from a single free interval.
// Returns the remaining free intervals.
function subtract(free, busyList) {
  let current = [free]
  for (const b of busyList) {
    const next = []
    const bStart = Math.max(toMinutes(b.startTime), DAY_START_MIN)
    const bEnd = Math.min(toMinutes(b.endTime), DAY_END_MIN)
    if (bEnd <= bStart) continue
    for (const c of current) {
      if (bEnd <= c.start || bStart >= c.end) {
        next.push(c)
      } else {
        if (bStart > c.start) next.push({ start: c.start, end: bStart })
        if (bEnd < c.end) next.push({ start: bEnd, end: c.end })
      }
    }
    current = next
  }
  return current
}

// Given an array of events-per-member (each member's events for a given day),
// returns the intervals of time that are free for *every* member.
function intersectFree(memberBusyLists, dayBounds) {
  let acc = [{ start: dayBounds.start, end: dayBounds.end }]
  for (const busy of memberBusyLists) {
    const next = []
    for (const free of acc) {
      next.push(...subtract(free, busy))
    }
    acc = next
    if (!acc.length) break
  }
  return acc
}

// Compute common-free intervals per weekday.
// events: flat array, each with ownerUid, dayOfWeek, startTime, endTime.
// memberUids: array of uids to consider.
// Returns Map<dayOfWeek, Array<{start, end}>>  (minutes-of-day).
export function computeCommonFreeByDay(events, memberUids) {
  const days = [1, 2, 3, 4, 5, 6, 0] // Mon..Sun display order
  const dayBounds = { start: DAY_START_MIN, end: DAY_END_MIN }
  const out = new Map()

  for (const day of days) {
    const memberBusy = memberUids.map((uid) =>
      events
        .filter(
          (e) => e.ownerUid === uid && e.dayOfWeek === day && e.recurrence !== 'once',
        )
        .sort((a, b) => toMinutes(a.startTime) - toMinutes(b.startTime)),
    )
    const free = intersectFree(memberBusy, dayBounds)
    // drop zero-length or very short intervals (< 15 min)
    out.set(
      day,
      free.filter((iv) => iv.end - iv.start >= 15),
    )
  }

  return out
}
