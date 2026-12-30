import { pino } from 'pino'
import { runJob } from './job.ts'

const outputPath = 'dist/pharmacies.json'
const stderr = 2

const log = pino({ level: process.env.LOG_LEVEL ?? 'info' }, pino.destination(stderr))

log.info({ outputPath }, 'pharmacy data job started')
try {
  const result = await runJob(outputPath)
  log.info(result, 'pharmacy data job finished')
} catch (err) {
  log.error({ err }, 'pharmacy data job failed')
  process.exitCode = 1
}
