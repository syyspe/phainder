export type TimeRange = { opens: string; closes: string }

export type Day = 'mon' | 'tue' | 'wed' | 'thu' | 'fri' | 'sat' | 'sun'

export type Week = Record<Day, TimeRange[]>

export type FinnishTime = { day: Day; time: string }

export type Status = 'open' | 'closed' | 'unknown'

export function toFinnishTime(_date: Date): FinnishTime {
  return { day: 'mon', time: '' }
}

export function statusAt(_hours: Week | null, _now: FinnishTime): Status {
  return 'closed'
}
