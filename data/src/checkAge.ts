// pages.yml runs this after it has published the earlier file, because no server gave
// a usable answer. It writes one GitHub annotation, and fails if the file is too old.
import { readFile } from 'node:fs/promises'

const path = 'dist/pharmacies.json'
const hourInMs = 60 * 60 * 1000
const dayInMs = 24 * hourInMs

// The page warns when the data is older than this: web/src/OldDataNotice.tsx.
const weekInMs = 7 * dayInMs
// The next daily run, and 2 hours for a late start and the run itself.
const nextRunInMs = 26 * hourInMs

const { fetchedAt } = JSON.parse(await readFile(path, 'utf8'))
const age = Date.now() - Date.parse(fetchedAt)
if (Number.isNaN(age)) throw new Error(`${path} has no valid fetchedAt`)

const text =
  'No Overpass server gave a usable answer, so the app was published with the earlier ' +
  `pharmacy file. Its data is ${(age / dayInMs).toFixed(1)} days old`

if (age + nextRunInMs <= weekInMs) {
  console.log(`::warning::${text}.`)
} else {
  console.log(`::error::${text}, which is too old.`)
  process.exitCode = 1
}
