import type { Position } from './distance.ts'
import { sortByDistance } from './nearest.ts'
import { PharmacyEntry } from './PharmacyEntry.tsx'
import type { Pharmacy } from './pharmacyFile.ts'
import type { Language } from './texts.ts'

const entriesShown = 10

type Props = { pharmacies: Pharmacy[]; location: Position; language: Language }

export function PharmacyList({ pharmacies, location, language }: Props) {
  const entries = sortByDistance(pharmacies, location).slice(0, entriesShown)

  return (
    <ol>
      {entries.map((entry) => (
        <PharmacyEntry key={entry.pharmacy.id} entry={entry} language={language} />
      ))}
    </ol>
  )
}
