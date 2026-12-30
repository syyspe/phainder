export type TimeRange = { opens: string; closes: string }

const days = ['mon', 'tue', 'wed', 'thu', 'fri', 'sat', 'sun'] as const

export type Day = (typeof days)[number]

export type Week = Record<Day, TimeRange[]>

type Rule = { days: readonly Day[]; times: TimeRange[]; adds: boolean }

const osmDays = ['Mo', 'Tu', 'We', 'Th', 'Fr', 'Sa', 'Su']

/** A week of opening times, or null if the text isn't fully understood. */
export function parseOpeningHours(text: string): Week | null {
  const rules = parseRules(text)
  if (rules === null || rules.every((rule) => rule.days.length === 0)) return null

  const week = combine(rules)
  return Object.values(week).some(hasOverlap) ? null : week
}

function parseRules(text: string): Rule[] | null {
  const groups = text.trim().replace(/;$/, '').split(';')
  const rules = groups.flatMap(parseGroup)
  return rules.includes(null) ? null : rules.filter((rule) => rule !== null)
}

/** The rules between two semicolons. A comma starts a new one if a day follows a time. */
function parseGroup(text: string): (Rule | null)[] {
  const parts = text.split(/(?<=\d|off|closed)\s*,\s*(?=[A-Z])/)
  return parts.map((part, index) => parseRule(part.trim(), index > 0))
}

function parseRule(text: string, adds: boolean): Rule | null {
  if (text === '24/7') return { days, times: [{ opens: '00:00', closes: '24:00' }], adds }

  const match = /^(?:([A-Za-z, -]+)\s+)?(\d.*|off|closed)$/.exec(text)
  if (match === null) return null

  const ruleDays = match[1] === undefined ? days : parseDays(match[1])
  const times = parseTimes(match[2])
  return ruleDays && times && { days: ruleDays, times, adds }
}

function combine(rules: Rule[]): Week {
  const week: Week = { mon: [], tue: [], wed: [], thu: [], fri: [], sat: [], sun: [] }
  for (const { days, times, adds } of rules) {
    // "off" closes the day even after a comma.
    const keepsEarlier = adds && times.length > 0
    for (const day of days) week[day] = sortTimes(keepsEarlier ? [...week[day], ...times] : times)
  }
  return week
}

function sortTimes(times: TimeRange[]): TimeRange[] {
  return times.toSorted((a, b) => a.opens.localeCompare(b.opens))
}

function hasOverlap(times: TimeRange[]): boolean {
  return times.some((range, index) => index > 0 && range.opens < times[index - 1].closes)
}

/** Public holidays are dropped, so the list can be empty. */
function parseDays(text: string): Day[] | null {
  const parts = text.split(',').map((part) => part.trim())
  const ranges = parts.filter((part) => part !== 'PH').map(parseDayRange)
  return ranges.includes(null) ? null : ranges.filter((range) => range !== null).flat()
}

function parseDayRange(text: string): Day[] | null {
  const [first, last = first, ...rest] = text.split('-').map((name) => osmDays.indexOf(name.trim()))
  if (first === -1 || last === -1 || rest.length > 0) return null

  const length = ((last - first + 7) % 7) + 1
  return Array.from({ length }, (_, offset) => days[(first + offset) % 7])
}

function parseTimes(text: string): TimeRange[] | null {
  if (text === 'off' || text === 'closed') return []

  const ranges = text.split(',').map((part) => parseTimeRange(part.trim()))
  return ranges.includes(null) ? null : ranges.filter((range) => range !== null)
}

function parseTimeRange(text: string): TimeRange | null {
  const match = /^((?:[01]\d|2[0-3]):[0-5]\d)\s*-\s*((?:[01]\d|2[0-3]):[0-5]\d|24:00)$/.exec(text)
  if (match === null) return null

  const [, opens, closes] = match
  return closes > opens ? { opens, closes } : null
}
