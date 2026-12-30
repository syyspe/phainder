export type TimeRange = { opens: string; closes: string }

export type Day = 'mon' | 'tue' | 'wed' | 'thu' | 'fri' | 'sat' | 'sun'

export type Week = Record<Day, TimeRange[]>

export function parseOpeningHours(_text: string): Week | null {
  return { mon: [], tue: [], wed: [], thu: [], fri: [], sat: [], sun: [] }
}
