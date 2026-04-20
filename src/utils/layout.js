import { toMinutes } from './time.js'

// Assign overlapping events to "lanes" so they render side-by-side.
// Returns a map of eventId → { lane, lanes } where lanes is the number of
// concurrent tracks needed for that event's cluster.
export function assignLanes(events) {
  const sorted = [...events].sort(
    (a, b) => toMinutes(a.startTime) - toMinutes(b.startTime),
  )
  const result = {}
  let cluster = []
  let clusterEnd = 0

  const flush = () => {
    if (!cluster.length) return
    const lanesCount = Math.max(...cluster.map((c) => c.lane + 1))
    cluster.forEach((c) => {
      result[c.id] = { lane: c.lane, lanes: lanesCount }
    })
    cluster = []
    clusterEnd = 0
  }

  for (const ev of sorted) {
    const s = toMinutes(ev.startTime)
    const e = toMinutes(ev.endTime)
    if (s >= clusterEnd && cluster.length) flush()

    // find lowest available lane
    const taken = new Set(
      cluster.filter((c) => toMinutes(c.endTime) > s).map((c) => c.lane),
    )
    let lane = 0
    while (taken.has(lane)) lane += 1
    cluster.push({ ...ev, lane })
    clusterEnd = Math.max(clusterEnd, e)
  }
  flush()
  return result
}
