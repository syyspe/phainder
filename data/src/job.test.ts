import { mkdtemp, readFile, rm, writeFile } from 'node:fs/promises'
import { tmpdir } from 'node:os'
import { join } from 'node:path'
import { afterEach, beforeEach, expect, test, vi } from 'vitest'
import { runJob } from './job.ts'

let folder: string

beforeEach(async () => {
  folder = await mkdtemp(join(tmpdir(), 'pharmacy-data-'))
  vi.useFakeTimers({ now: new Date('2026-12-30T03:23:41.000Z'), toFake: ['Date'] })
})

afterEach(async () => {
  vi.useRealTimers()
  vi.unstubAllGlobals()
  await rm(folder, { recursive: true })
})

function stubPharmacies(count: number) {
  const elements = Array.from({ length: count }, (_, id) => ({
    type: 'node',
    id,
    lat: 60.17,
    lon: 24.94,
    tags: id === 0 ? { opening_hours: '24/7' } : {},
  }))
  vi.stubGlobal('fetch', async () => new Response(JSON.stringify({ elements })))
}

test('writes the file with its date and license', async () => {
  stubPharmacies(700)
  const outputPath = join(folder, 'dist', 'pharmacies.json')

  await expect(runJob(outputPath)).resolves.toEqual({ pharmacies: 700, unknownHours: 699 })

  const file = JSON.parse(await readFile(outputPath, 'utf8'))
  expect(file).toEqual({
    fetchedAt: '2026-12-30T03:23:41.000Z',
    attribution: '© OpenStreetMap contributors',
    attributionUrl: 'https://www.openstreetmap.org/copyright',
    license: 'ODbL-1.0',
    licenseUrl: 'https://opendatacommons.org/licenses/odbl/1-0/',
    pharmacies: expect.any(Array),
  })
  expect(file.pharmacies).toHaveLength(700)
  expect(file.pharmacies[1]).toEqual({ id: 'node/1', lat: 60.17, lon: 24.94, hours: null })
})

test('keeps the old file when there are too few pharmacies', async () => {
  stubPharmacies(699)
  const outputPath = join(folder, 'pharmacies.json')
  await writeFile(outputPath, 'old')

  await expect(runJob(outputPath)).rejects.toThrow(
    'Overpass returned 699 pharmacies, fewer than the minimum of 700',
  )

  expect(await readFile(outputPath, 'utf8')).toBe('old')
})
