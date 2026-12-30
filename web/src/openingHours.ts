export type TimeRange = { opens: string; closes: string }

export type Day = 'mon' | 'tue' | 'wed' | 'thu' | 'fri' | 'sat' | 'sun'

export type Week = Record<Day, TimeRange[]>

export type FinnishTime = { day: Day; time: string }

export type Status = 'open' | 'closed' | 'unknown'

const finnishClock = new Intl.DateTimeFormat('en-GB', {
  timeZone: 'Europe/Helsinki',
  weekday: 'short',
  hour: '2-digit',
  minute: '2-digit',
  hourCycle: 'h23',
})

/** The weekday and the time as "HH:MM" in Finland, whatever the device's time zone. */
export function toFinnishTime(date: Date): FinnishTime {
  const parts = finnishClock.formatToParts(date)
  const part = (type: string) => parts.find((candidate) => candidate.type === type)!.value
  return { day: part('weekday').toLowerCase() as Day, time: `${part('hour')}:${part('minute')}` }
}

/** Both sides are "HH:MM", so they compare as text, also with "24:00". */
export function statusAt(hours: Week | null, { day, time }: FinnishTime): Status {
  if (hours === null) return 'unknown'

  const isOpen = hours[day].some(({ opens, closes }) => opens <= time && time < closes)
  return isOpen ? 'open' : 'closed'
}
