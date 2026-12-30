import { mkdir, writeFile } from 'node:fs/promises'
import { dirname } from 'node:path'
import { fetchElements } from './overpass.ts'
import { toPharmacy } from './pharmacy.ts'

const source = {
  attribution: '© OpenStreetMap contributors',
  attributionUrl: 'https://www.openstreetmap.org/copyright',
  license: 'ODbL-1.0',
  licenseUrl: 'https://opendatacommons.org/licenses/odbl/1-0/',
}

export type JobResult = {
  server: string
  pharmacies: number
  unknownHours: number
  failures: unknown[]
}

/** Writes the file only after every check has passed, so a failure keeps the old one. */
export async function runJob(outputPath: string): Promise<JobResult> {
  const { server, elements, failures } = await fetchElements()
  const pharmacies = elements.map(toPharmacy)
  const file = { fetchedAt: new Date().toISOString(), ...source, pharmacies }
  await mkdir(dirname(outputPath), { recursive: true })
  await writeFile(outputPath, JSON.stringify(file))

  const unknownHours = pharmacies.filter((pharmacy) => pharmacy.hours === null).length
  return { server, pharmacies: pharmacies.length, unknownHours, failures }
}
