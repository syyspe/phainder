import { pino } from 'pino'
import { runJob } from './job.ts'

const outputPath = 'dist/pharmacies.json'
const stderr = 2

const log = pino({ level: process.env.LOG_LEVEL ?? 'info' }, pino.destination(stderr))

log.info({ outputPath }, 'pharmacy data job started')
try {
  const { failures, ...result } = await runJob(outputPath)
  for (const err of failures) log.warn({ err }, 'Overpass server failed, so the next one was asked')
  log.info(result, 'pharmacy data job finished')
} catch (err) {
  log.error({ err }, 'pharmacy data job failed')
  process.exitCode = 1
}
