export type TimeRange = { opens: string; closes: string }

const days = ['mon', 'tue', 'wed', 'thu', 'fri', 'sat', 'sun'] as const

export type Day = (typeof days)[number]

export type Week = Record<Day, TimeRange[]>

type Rule = { days: readonly Day[]; times: TimeRange[] }

const osmDays = ['Mo', 'Tu', 'We', 'Th', 'Fr', 'Sa', 'Su']

/** A week of opening times, or null if the text isn't fully understood. */
export function parseOpeningHours(text: string): Week | null {
  const rule = parseRule(text.trim())
  if (rule === null) return null

  const week: Week = { mon: [], tue: [], wed: [], thu: [], fri: [], sat: [], sun: [] }
  for (const day of rule.days) week[day] = rule.times
  return week
}

function parseRule(text: string): Rule | null {
  if (text === '24/7') return { days, times: [{ opens: '00:00', closes: '24:00' }] }

  const match = /^(?:([A-Za-z, -]+)\s+)?(\d.*)$/.exec(text)
  if (match === null) return null

  const ruleDays = match[1] === undefined ? days : parseDays(match[1])
  const times = parseTimes(match[2])
  return ruleDays && times && { days: ruleDays, times }
}

function parseDays(text: string): Day[] | null {
  const ranges = text.split(',').map((part) => parseDayRange(part.trim()))
  return ranges.includes(null) ? null : ranges.filter((range) => range !== null).flat()
}

function parseDayRange(text: string): Day[] | null {
  const [first, last = first, ...rest] = text.split('-').map((name) => osmDays.indexOf(name.trim()))
  if (first === -1 || last === -1 || rest.length > 0) return null

  const length = ((last - first + 7) % 7) + 1
  return Array.from({ length }, (_, offset) => days[(first + offset) % 7])
}

function parseTimes(text: string): TimeRange[] | null {
  const ranges = text.split(',').map((part) => parseTimeRange(part.trim()))
  return ranges.includes(null) ? null : ranges.filter((range) => range !== null)
}

function parseTimeRange(text: string): TimeRange | null {
  const match = /^((?:[01]\d|2[0-3]):[0-5]\d)\s*-\s*((?:[01]\d|2[0-3]):[0-5]\d|24:00)$/.exec(text)
  if (match === null) return null

  const [, opens, closes] = match
  return closes > opens ? { opens, closes } : null
}
