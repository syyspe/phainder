import { spawnSync } from 'node:child_process'
import { mkdirSync, mkdtempSync, readFileSync, rmSync, writeFileSync } from 'node:fs'
import { tmpdir } from 'node:os'
import { join } from 'node:path'
import { afterEach, beforeEach, expect, test } from 'vitest'

const main = join(import.meta.dirname, 'main.ts')
const deadProxy = { NODE_USE_ENV_PROXY: '1', HTTPS_PROXY: 'http://127.0.0.1:1', NO_PROXY: '' }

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

  const { status, stdout, stderr } = spawnSync(process.execPath, [main], {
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
  expect(errors[0].err.aggregateErrors).toEqual([
    expect.objectContaining({ message: expect.stringContaining('Could not reach Private.coffee') }),
    expect.objectContaining({ message: expect.stringContaining('Could not reach VK Maps') }),
  ])
  expect(errors[0].err.stack).toContain('overpass.ts')
  expect(readFileSync(outputPath, 'utf8')).toBe('old')
})
