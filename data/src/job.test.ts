import { mkdtemp, readFile, rm, writeFile } from 'node:fs/promises'
import { tmpdir } from 'node:os'
import { join } from 'node:path'
import { afterEach, beforeEach, expect, test, vi } from 'vitest'
import { runJob } from './job.ts'

let folder: string

beforeEach(async () => {
  folder = await mkdtemp(join(tmpdir(), 'pharmacy-data-'))
  vi.useFakeTimers({
    now: new Date('2026-12-30T03:23:41.000Z'),
    toFake: ['Date', 'setTimeout', 'clearTimeout'],
  })
})

afterEach(async () => {
  vi.useRealTimers()
  vi.unstubAllGlobals()
  await rm(folder, { recursive: true })
})

function answerWith(count: number) {
  const elements = Array.from({ length: count }, (_, id) => ({
    type: 'node',
    id,
    lat: 60.17,
    lon: 24.94,
    tags: id === 0 ? { opening_hours: '24/7' } : {},
  }))
  return new Response(JSON.stringify({ elements }))
}

function stubPharmacies(count: number) {
  vi.stubGlobal('fetch', async () => answerWith(count))
}

test('writes the file with its date and license', async () => {
  stubPharmacies(700)
  const outputPath = join(folder, 'dist', 'pharmacies.json')

  await expect(runJob(outputPath)).resolves.toEqual({
    server: 'Private.coffee',
    pharmacies: 700,
    unknownHours: 699,
    failures: [],
  })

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

test('reports the server that was used and why the first one failed', async () => {
  const fetchStub = vi
    .fn<typeof fetch>()
    .mockResolvedValueOnce(new Response('Too busy', { status: 504 }))
    .mockResolvedValueOnce(answerWith(700))
  vi.stubGlobal('fetch', fetchStub)

  await expect(runJob(join(folder, 'pharmacies.json'))).resolves.toMatchObject({
    server: 'VK Maps',
    failures: [
      new Error('Round 1', { cause: new Error('Private.coffee answered with status 504') }),
    ],
  })
})

test('keeps the old file when there are too few pharmacies', async () => {
  stubPharmacies(699)
  const outputPath = join(folder, 'pharmacies.json')
  await writeFile(outputPath, 'old')

  const expectation = expect(runJob(outputPath)).rejects.toThrow(
    'No Overpass server gave a usable answer',
  )
  await vi.advanceTimersByTimeAsync(60_000)
  await expectation

  expect(await readFile(outputPath, 'utf8')).toBe('old')
})
