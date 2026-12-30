import { mkdir, writeFile } from 'node:fs/promises'
import { dirname } from 'node:path'
import { fetchElements } from './overpass.ts'
import { toPharmacy } from './pharmacy.ts'

// OpenStreetMap had 786 on 2026-12-30. Far fewer means that the answer is incomplete.
const minimumPharmacies = 700

const source = {
  attribution: '© OpenStreetMap contributors',
  attributionUrl: 'https://www.openstreetmap.org/copyright',
  license: 'ODbL-1.0',
  licenseUrl: 'https://opendatacommons.org/licenses/odbl/1-0/',
}

export type JobResult = { pharmacies: number; unknownHours: number }

/** Writes the file only after every check has passed, so a failure keeps the old one. */
export async function runJob(outputPath: string): Promise<JobResult> {
  const elements = await fetchElements()
  if (elements.length < minimumPharmacies) {
    throw new Error(
      `Overpass returned ${elements.length} pharmacies, fewer than the minimum of ${minimumPharmacies}`,
    )
  }

  const pharmacies = elements.map(toPharmacy)
  const file = { fetchedAt: new Date().toISOString(), ...source, pharmacies }
  await mkdir(dirname(outputPath), { recursive: true })
  await writeFile(outputPath, JSON.stringify(file))

  const unknownHours = pharmacies.filter((pharmacy) => pharmacy.hours === null).length
  return { pharmacies: pharmacies.length, unknownHours }
}
