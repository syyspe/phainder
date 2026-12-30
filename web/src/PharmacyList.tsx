import { useState } from 'react'
import type { Position } from './distance.ts'
import { countUnknownHours, pickNearest, pickNearestOpen, sortByDistance } from './nearest.ts'
import { toFinnishTime } from './openingHours.ts'
import { PharmacyEntry } from './PharmacyEntry.tsx'
import type { Pharmacy } from './pharmacyFile.ts'
import { texts, type Language } from './texts.ts'
import { useNow } from './useNow.ts'

type Props = { pharmacies: Pharmacy[]; location: Position; language: Language }

export function PharmacyList({ pharmacies, location, language }: Props) {
  const [onlyOpen, setOnlyOpen] = useState(false)
  const now = toFinnishTime(useNow())
  const text = texts[language]

  const sorted = sortByDistance(pharmacies, location)
  const entries = onlyOpen ? pickNearestOpen(sorted, now) : pickNearest(sorted)
  const unknownHours = countUnknownHours(sorted)

  return (
    <>
      <p>{text.holidays}</p>
      <label className="flex min-h-11 w-fit items-center gap-3 font-semibold">
        <input
          type="checkbox"
          className="size-5 accent-sign"
          checked={onlyOpen}
          onChange={(event) => setOnlyOpen(event.target.checked)}
        />
        {text.onlyOpen}
      </label>
      {onlyOpen && unknownHours > 0 && <p className="mb-3">{text.leftOut(unknownHours)}</p>}
      {entries.length === 0 && <p className="mb-3">{text.noneOpen}</p>}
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
