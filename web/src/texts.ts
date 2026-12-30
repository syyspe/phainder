export type Language = 'en'

type Texts = {
  heading: string
  loading: string
  noName: string
}

const en: Texts = {
  heading: 'Nearest pharmacies',
  loading: 'Finding the nearest pharmacies…',
  noName: 'Pharmacy',
}

export const texts: Record<Language, Texts> = { en }
