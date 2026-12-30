import { distanceText } from './distance.ts'
import type { NearbyPharmacy } from './nearest.ts'
import type { FinnishTime } from './openingHours.ts'
import { OpeningStatus } from './OpeningStatus.tsx'
import type { Pharmacy } from './pharmacyFile.ts'
import { PharmacyLinks } from './PharmacyLinks.tsx'
import { texts, type Language } from './texts.ts'

const signStyle = {
  entry: 'mb-2 rounded-xl bg-sign px-6 py-7 text-white [--open-color:white] outline-2 -outline-offset-8 outline-white',
  distance: 'text-6xl font-bold',
  name: 'mt-2 text-2xl font-bold',
}

const rowStyle = {
  entry: 'grid grid-cols-[5rem_1fr] gap-x-3 border-b border-ink/15 py-4 [--open-color:var(--color-open)]',
  distance: 'text-xl font-bold',
  name: 'text-xl font-semibold',
}

type Props = {
  entry: NearbyPharmacy
  isNearest: boolean
  now: FinnishTime
  language: Language
}

export function PharmacyEntry({ entry, isNearest, now, language }: Props) {
  const { pharmacy, meters } = entry
  const style = isNearest ? signStyle : rowStyle

  return (
    <li className={style.entry}>
      <p className={`tabular-nums ${style.distance}`}>{distanceText(meters, language)}</p>
      <div className="min-w-0 wrap-break-word">
        <h2 className={style.name}>{pharmacy.name ?? texts[language].noName}</h2>
        <p>{addressText(pharmacy)}</p>
        <OpeningStatus hours={pharmacy.hours} now={now} language={language} />
        <PharmacyLinks pharmacy={pharmacy} language={language} />
      </div>
    </li>
  )
}

function addressText({ address }: Pharmacy): string {
  const city = [address?.postcode, address?.city].filter(Boolean).join(' ')
  return [address?.street, city].filter(Boolean).join(', ')
}
