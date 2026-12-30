import type { Position } from './distance.ts'
import type { Pharmacy } from './pharmacyFile.ts'

export type NearbyPharmacy = { pharmacy: Pharmacy; meters: number }

export function sortByDistance(_pharmacies: Pharmacy[], _from: Position): NearbyPharmacy[] {
  return []
}
