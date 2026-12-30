import { spawnSync } from 'node:child_process'
import { mkdirSync, mkdtempSync, rmSync, writeFileSync } from 'node:fs'
import { tmpdir } from 'node:os'
import { join } from 'node:path'
import { afterEach, beforeEach, expect, test } from 'vitest'

const script = join(import.meta.dirname, 'checkAge.ts')
const hourInMs = 60 * 60 * 1000

let folder: string

beforeEach(() => {
  folder = mkdtempSync(join(tmpdir(), 'pharmacy-age-'))
})

afterEach(() => {
  rmSync(folder, { recursive: true })
})

function checkFile(file: { fetchedAt?: string }) {
  mkdirSync(join(folder, 'dist'))
  writeFileSync(join(folder, 'dist', 'pharmacies.json'), JSON.stringify(file))
  return spawnSync(process.execPath, [script], { cwd: folder, encoding: 'utf8' })
}

function hoursAgo(hours: number) {
  return new Date(Date.now() - hours * hourInMs).toISOString()
}

test('passes and gives the age when the file is recent enough', () => {
  const { status, stdout } = checkFile({ fetchedAt: hoursAgo(5 * 24 + 21) })

  expect(stdout).toBe(
    '::warning::No Overpass server gave a usable answer, so the app was published with ' +
      'the earlier pharmacy file. Its data is 5.9 days old.\n',
  )
  expect(status).toBe(0)
})

test('fails when the file will be too old before the next run is done', () => {
  const { status, stdout } = checkFile({ fetchedAt: hoursAgo(5 * 24 + 23) })

  expect(stdout).toBe(
    '::error::No Overpass server gave a usable answer, so the app was published with ' +
      'the earlier pharmacy file. Its data is 6.0 days old, which is too old.\n',
  )
  expect(status).toBe(1)
})

test.each([{}, { fetchedAt: 'yesterday' }])(
  'fails when the file has no valid date: %o',
  (file) => {
    const { status, stdout, stderr } = checkFile(file)

    expect(stderr).toContain('dist/pharmacies.json has no valid fetchedAt')
    expect(stdout).toBe('')
    expect(status).toBe(1)
  },
)
