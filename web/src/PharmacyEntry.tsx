import { distanceText } from './distance.ts'
import type { NearbyPharmacy } from './nearest.ts'
import type { Pharmacy } from './pharmacyFile.ts'
import { texts, type Language } from './texts.ts'

type Props = { entry: NearbyPharmacy; language: Language }

export function PharmacyEntry({ entry, language }: Props) {
  const { pharmacy, meters } = entry

  return (
    <li>
      <p>{distanceText(meters, language)}</p>
      <h2>{pharmacy.name ?? texts[language].noName}</h2>
      <p>{addressText(pharmacy)}</p>
    </li>
  )
}

function addressText({ address }: Pharmacy): string {
  const city = [address?.postcode, address?.city].filter(Boolean).join(' ')
  return [address?.street, city].filter(Boolean).join(', ')
}
