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
  const response = await requestFile()
  if (!response.ok) throw new Error(`The pharmacy file answered with status ${response.status}`)

  const file = parseFile(await response.text())
  if (!Array.isArray(file?.pharmacies)) throw new Error('The pharmacy file has no list of pharmacies')
  return file
}

async function requestFile(): Promise<Response> {
  try {
    return await fetch(`${import.meta.env.BASE_URL}pharmacies.json`)
  } catch (cause) {
    throw new Error('Could not reach the pharmacy file', { cause })
  }
}

function parseFile(text: string): PharmacyFile | null {
  try {
    return JSON.parse(text)
  } catch (cause) {
    throw new Error('The pharmacy file is not JSON', { cause })
  }
}
