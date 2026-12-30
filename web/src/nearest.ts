import { distanceInMeters, type Position } from './distance.ts'
import { statusAt, type FinnishTime } from './openingHours.ts'
import type { Pharmacy } from './pharmacyFile.ts'

export type NearbyPharmacy = { pharmacy: Pharmacy; meters: number }

const entriesShown = 10

export function sortByDistance(pharmacies: Pharmacy[], from: Position): NearbyPharmacy[] {
  return pharmacies
    .map((pharmacy) => ({ pharmacy, meters: distanceInMeters(from, pharmacy) }))
    .toSorted((a, b) => a.meters - b.meters)
}

export function pickNearest(sorted: NearbyPharmacy[]): NearbyPharmacy[] {
  return sorted.slice(0, entriesShown)
}

/** The nearest open ones, however far they are. */
export function pickNearestOpen(sorted: NearbyPharmacy[], now: FinnishTime): NearbyPharmacy[] {
  return pickNearest(sorted.filter(({ pharmacy }) => statusAt(pharmacy.hours, now) === 'open'))
}

/** How many of the entries shown without the filter have unknown hours. */
export function countUnknownHours(sorted: NearbyPharmacy[]): number {
  return pickNearest(sorted).filter(({ pharmacy }) => pharmacy.hours === null).length
}
