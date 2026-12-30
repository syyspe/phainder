export type Language = 'en'

type Texts = {
  heading: string
  loading: string
  noName: string
  open: string
  closed: string
  closedToday: string
  unknown: string
  hoursToday: (hours: string) => string
  directions: string
  call: string
  onlyOpen: string
  leftOut: (count: number) => string
  noneOpen: string
  noLocation: string
  fileFailed: string
  retry: string
  holidays: string
  oldData: string
  straightLine: string
  fetched: (date: string) => string
}

const en: Texts = {
  heading: 'Nearest pharmacies',
  loading: 'Finding the nearest pharmacies…',
  noName: 'Pharmacy',
  open: 'Open now',
  closed: 'Closed now',
  closedToday: 'Closed all day today',
  unknown: 'Hours unknown',
  hoursToday: (hours) => `Today ${hours}`,
  directions: 'Directions',
  call: 'Call',
  onlyOpen: 'Open now only',
  leftOut: (count) =>
    `Left out of the 10 nearest because their hours are unknown: ${count}`,
  noneOpen: 'No pharmacy with known hours is open now.',
  noLocation:
    "Phainder needs your location to find the nearest pharmacies. If you have blocked it, allow it for this page in your browser's settings.",
  fileFailed:
    "The list of pharmacies couldn't be loaded. Check your internet connection and try again.",
  retry: 'Try again',
  holidays: 'Hours on public holidays may differ.',
  oldData: 'This data is more than a week old, so the hours may be out of date.',
  straightLine: 'Distances are in a straight line.',
  fetched: (date) => `Data fetched ${date}`,
}

export const texts: Record<Language, Texts> = { en }

export function startingLanguage(_browserLanguage: string): string {
  return 'en'
}
