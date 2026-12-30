import { test as base, type Page, type Route } from '@playwright/test'
import type { Week } from '../src/openingHours.ts'
import type { Pharmacy } from '../src/pharmacyFile.ts'

export { expect } from '@playwright/test'

const user = { latitude: 60.17, longitude: 24.94 }

export const test = base.extend({
  geolocation: user,
  permissions: ['geolocation'],
  locale: 'en-GB',
  timezoneId: 'Europe/Helsinki',
})

/** A Wednesday at noon in Finland. */
export const wednesdayNoon = '2026-12-30T10:00:00Z'

export const closedWeek: Week = { mon: [], tue: [], wed: [], thu: [], fri: [], sat: [], sun: [] }

export function openOnWednesday(opens: string, closes: string): Week {
  return { ...closedWeek, wed: [{ opens, closes }] }
}

/** Each step is about 330 m further north from the user. */
export function pharmacyAt(step: number, details: Partial<Pharmacy> = {}): Pharmacy {
  return {
    id: `node/${step}`,
    lat: user.latitude + step * 0.003,
    lon: user.longitude,
    name: `Apteekki ${step}`,
    hours: null,
    ...details,
  }
}

type FileContents = { pharmacies: Pharmacy[]; fetchedAt?: string }

export function answerWithFile({ pharmacies, fetchedAt = '2026-12-30T03:23:41.000Z' }: FileContents) {
  return (route: Route) => route.fulfill({ json: { fetchedAt, pharmacies } })
}

type Setup = FileContents & { now?: string; answer?: (route: Route) => Promise<void> }

/** `answer` replaces the normal answer to the file request. */
export async function openPage(page: Page, setup: Setup) {
  const { now = wednesdayNoon, answer = answerWithFile(setup) } = setup
  await page.clock.install({ time: now })
  await page.route('**/pharmacies.json', answer)
  await page.goto('./')
  await page.waitForLoadState('networkidle')
}

export async function attachScreen(page: Page, name: string) {
  const body = await page.screenshot({ fullPage: true })
  await base.info().attach(name, { body, contentType: 'image/png' })
}
