import type { Week } from './openingHours.ts'

type Position = { lat: number; lon: number }

type Tags = Partial<Record<string, string>>

export type OsmElement = { id: number; tags: Tags } & (
  | ({ type: 'node' } & Position)
  | { type: 'way' | 'relation'; center: Position }
)

export type Pharmacy = Position & {
  id: string
  name?: string
  address?: { street?: string; postcode?: string; city?: string }
  phone?: string
  website?: string
  hours: Week | null
}

export function toPharmacy(_element: OsmElement): Pharmacy {
  return { id: '', lat: 0, lon: 0, hours: null }
}
