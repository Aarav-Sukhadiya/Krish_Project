import { isoDate, toMinutes } from './time.js'

// Given all bookings and a target Date, return a list of
// { room, status: 'free' | 'occupied', untilTime, currentEvent, nextStart }
export function computeRoomStatus(bookings, when) {
  const targetDay = when.getDay()
  const targetMin = when.getHours() * 60 + when.getMinutes()
  const targetDate = isoDate(when)

  // bucket by room
  const byRoom = new Map()
  for (const b of bookings) {
    if (!b.location) continue
    const matches =
      (b.recurrence === 'weekly' && b.dayOfWeek === targetDay) ||
      (b.recurrence === 'once' && b.date === targetDate)
    if (!matches) continue
    if (!byRoom.has(b.location)) byRoom.set(b.location, [])
    byRoom.get(b.location).push(b)
  }

  const rooms = []
  for (const [room, list] of byRoom.entries()) {
    list.sort((a, b) => toMinutes(a.startTime) - toMinutes(b.startTime))
    const current = list.find(
      (b) => toMinutes(b.startTime) <= targetMin && toMinutes(b.endTime) > targetMin,
    )
    if (current) {
      rooms.push({
        room,
        status: 'occupied',
        untilTime: current.endTime,
      })
    } else {
      const next = list.find((b) => toMinutes(b.startTime) > targetMin)
      rooms.push({
        room,
        status: 'free',
        untilTime: next?.startTime ?? null,
      })
    }
  }
  rooms.sort((a, b) => {
    if (a.status !== b.status) return a.status === 'free' ? -1 : 1
    return a.room.localeCompare(b.room)
  })
  return rooms
}
