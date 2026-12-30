import type { Position } from './distance.ts'
import { sortByDistance } from './nearest.ts'
import { toFinnishTime } from './openingHours.ts'
import { PharmacyEntry } from './PharmacyEntry.tsx'
import type { Pharmacy } from './pharmacyFile.ts'
import { texts, type Language } from './texts.ts'
import { useNow } from './useNow.ts'

const entriesShown = 10

type Props = { pharmacies: Pharmacy[]; location: Position; language: Language }

export function PharmacyList({ pharmacies, location, language }: Props) {
  const now = toFinnishTime(useNow())
  const entries = sortByDistance(pharmacies, location).slice(0, entriesShown)

  return (
    <>
      <p className="mb-4">{texts[language].holidays}</p>
      <ol>
        {entries.map((entry, index) => (
          <PharmacyEntry
            key={entry.pharmacy.id}
            entry={entry}
            isNearest={index === 0}
            now={now}
            language={language}
          />
        ))}
      </ol>
    </>
  )
}
