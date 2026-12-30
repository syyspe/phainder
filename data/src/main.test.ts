import { spawnSync } from 'node:child_process'
import { mkdirSync, mkdtempSync, readFileSync, rmSync, writeFileSync } from 'node:fs'
import { tmpdir } from 'node:os'
import { join } from 'node:path'
import { afterEach, beforeEach, expect, test } from 'vitest'

const main = join(import.meta.dirname, 'main.ts')
const deadProxy = { NODE_USE_ENV_PROXY: '1', HTTPS_PROXY: 'http://127.0.0.1:1', NO_PROXY: '' }

// The process waits 30 seconds between the rounds. Here that takes no time.
const noWaits = `--import=data:text/javascript,${encodeURIComponent(`
  const real = globalThis.setTimeout
  globalThis.setTimeout = (callback, ms) => real(callback, ms === 30_000 ? 0 : ms)
`)}`

let folder: string

beforeEach(() => {
  folder = mkdtempSync(join(tmpdir(), 'pharmacy-data-'))
})

afterEach(() => {
  rmSync(folder, { recursive: true })
})

test('a failed fetch exits 1, logs one error with a stack and keeps the old file', () => {
  const outputPath = join(folder, 'dist', 'pharmacies.json')
  mkdirSync(join(folder, 'dist'))
  writeFileSync(outputPath, 'old')

  const { status, stdout, stderr } = spawnSync(process.execPath, [noWaits, main], {
    cwd: folder,
    env: { ...process.env, ...deadProxy, LOG_LEVEL: 'info' },
    encoding: 'utf8',
  })

  expect(status).toBe(1)
  expect(stdout).toBe('')
  const lines = stderr.trim().split('\n').map((line) => JSON.parse(line))
  const errors = lines.filter((line) => line.level === 50)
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
  expect(readFileSync(outputPath, 'utf8')).toBe('old')
})
