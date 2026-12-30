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
  holidays: string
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
  holidays: 'Hours on public holidays may differ.',
}

export const texts: Record<Language, Texts> = { en }
