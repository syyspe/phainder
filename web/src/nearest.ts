import { distanceInMeters, type Position } from './distance.ts'
import type { Pharmacy } from './pharmacyFile.ts'

export type NearbyPharmacy = { pharmacy: Pharmacy; meters: number }

export function sortByDistance(pharmacies: Pharmacy[], from: Position): NearbyPharmacy[] {
  return pharmacies
    .map((pharmacy) => ({ pharmacy, meters: distanceInMeters(from, pharmacy) }))
    .toSorted((a, b) => a.meters - b.meters)
}

export function countUnknownHours(_sorted: NearbyPharmacy[]): number {
  return 0
}
