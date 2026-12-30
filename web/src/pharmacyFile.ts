import type { Position } from './distance.ts'
import type { Week } from './openingHours.ts'

type Address = { street?: string; postcode?: string; city?: string }

export type Pharmacy = Position & {
  id: string
  name?: string
  address?: Address
  phone?: string
  hours: Week | null
}

export type PharmacyFile = { fetchedAt: string; pharmacies: Pharmacy[] }

export async function fetchPharmacyFile(): Promise<PharmacyFile> {
  return { fetchedAt: '', pharmacies: [] }
}
