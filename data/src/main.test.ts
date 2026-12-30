import { spawnSync } from 'node:child_process'
import { mkdirSync, mkdtempSync, readFileSync, rmSync, writeFileSync } from 'node:fs'
import { tmpdir } from 'node:os'
import { join } from 'node:path'
import { afterEach, beforeEach, expect, test } from 'vitest'

const main = join(import.meta.dirname, 'main.ts')
const deadProxy = { NODE_USE_ENV_PROXY: '1', HTTPS_PROXY: 'http://127.0.0.1:1', NO_PROXY: '' }

// The process waits 30 seconds between the rounds. Here that takes no time.
const noWaits = runFirst(`
  const real = globalThis.setTimeout
  globalThis.setTimeout = (callback, ms) => real(callback, ms === 30_000 ? 0 : ms)
`)
const invalidQuery = runFirst(`
  globalThis.fetch = async () => new Response('parse error', { status: 400 })
`)

/** The option that makes Node run this code before main.ts. */
function runFirst(code: string) {
  return `--import=data:text/javascript,${encodeURIComponent(code)}`
}

let folder: string

beforeEach(() => {
  folder = mkdtempSync(join(tmpdir(), 'pharmacy-data-'))
})

afterEach(() => {
  rmSync(folder, { recursive: true })
})

function runMain(...options: string[]) {
  const outputPath = join(folder, 'dist', 'pharmacies.json')
  mkdirSync(join(folder, 'dist'))
  writeFileSync(outputPath, 'old')

  const { status, stdout, stderr } = spawnSync(process.execPath, [...options, main], {
    cwd: folder,
    env: { ...process.env, ...deadProxy, LOG_LEVEL: 'info' },
    encoding: 'utf8',
  })

  const lines = stderr.trim().split('\n').map((line) => JSON.parse(line))
  const errors = lines.filter((line) => line.level === 50)
  return { status, stdout, errors, file: readFileSync(outputPath, 'utf8') }
}

test('exits 75 when no server gives a usable answer', () => {
  const { status, stdout, errors, file } = runMain(noWaits)

  expect(status).toBe(75)
  expect(stdout).toBe('')
  expect(errors).toHaveLength(1)
  expect(errors[0].err.message).toBe('No Overpass server gave a usable answer')
  const messages = errors[0].err.aggregateErrors.map((err: Error) => err.message)
  expect(messages).toEqual(
    [1, 2, 3].flatMap((round) => [
      expect.stringContaining(`Round ${round}: Could not reach Private.coffee`),
      expect.stringContaining(`Round ${round}: Could not reach VK Maps`),
    ]),
  )
  expect(errors[0].err.stack).toContain('overpass.ts')
  expect(file).toBe('old')
})

test('exits 1 when the query is invalid', () => {
  const { status, errors, file } = runMain(invalidQuery)

  expect(status).toBe(1)
  expect(errors).toHaveLength(1)
  expect(errors[0].err.message).toBe(
    'Private.coffee says that the query is invalid (status 400)',
  )
  expect(file).toBe('old')
})
