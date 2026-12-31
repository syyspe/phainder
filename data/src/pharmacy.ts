import { parseOpeningHours, type Week } from './openingHours.ts'

type Position = { lat: number; lon: number }

type Tags = Partial<Record<string, string>>

export type OsmElement = { id: number; tags: Tags } & (
  | ({ type: 'node' } & Position)
  | { type: 'way' | 'relation'; center: Position }
)

type Address = { street?: string; postcode?: string; city?: string }

export type Pharmacy = Position & {
  id: string
  name?: string
  address?: Address
  phone?: string
  website?: string
  hours: Week | null
}

/** What OpenStreetMap doesn't have is undefined, which JSON leaves out. */
export function toPharmacy(element: OsmElement): Pharmacy {
  const { type, id, tags } = element
  const { lat, lon } = element.type === 'node' ? element : element.center
  const hours = tags.opening_hours

  return {
    id: `${type}/${id}`,
    lat,
    lon,
    name: tags.name,
    address: toAddress(tags),
    phone: toPhone([tags.phone, tags['contact:phone']]),
    website: toWebsite(tags.website ?? tags['contact:website']),
    hours: hours === undefined ? null : parseOpeningHours(hours),
  }
}

function toAddress(tags: Tags): Address | undefined {
  const street = toStreet(tags['addr:street'], tags['addr:housenumber'])
  const postcode = tags['addr:postcode']
  const city = tags['addr:city']
  return street || postcode || city ? { street, postcode, city } : undefined
}

function toStreet(name?: string, houseNumber?: string): string | undefined {
  return name && houseNumber ? `${name} ${houseNumber}` : name
}

function toPhone(texts: (string | undefined)[]): string | undefined {
  // OpenStreetMap separates several numbers with ";".
  const numbers = texts.join(';').split(';')
  return numbers.map((number) => number.trim()).find(isSafeToCall)
}

/**
 * Anyone can edit OpenStreetMap, and the apps make a call link from the number. A foreign
 * number, or a premium-rate one (0600, 0700), could be expensive. A 0 after +358 is a typo.
 */
function isSafeToCall(number: string): boolean {
  // The apps call only these characters.
  const dialled = number.replace(/[^+\d]/g, '')
  return /^\+358(?!0|600|700)\d+$/.test(dialled)
}

function toWebsite(text = ''): string | undefined {
  // OpenStreetMap separates several values with ";", which a URL would accept.
  const isWebAddress = /^https?:\/\/[^\s;]+$/.test(text) && URL.canParse(text)
  return isWebAddress ? text : undefined
}
