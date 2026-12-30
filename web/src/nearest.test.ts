import { expect, test } from 'vitest'
import { countUnknownHours, sortByDistance } from './nearest.ts'
import type { Pharmacy } from './pharmacyFile.ts'

const user = { lat: 60, lon: 25 }

function pharmacyAt(lat: number): Pharmacy {
  return { id: `node/${lat}`, lat, lon: 25, hours: null }
}

test('sorts by distance', () => {
  const sorted = sortByDistance([pharmacyAt(60.02), pharmacyAt(59.99), pharmacyAt(60.03)], user)

  expect(sorted.map(({ pharmacy }) => pharmacy.lat)).toEqual([59.99, 60.02, 60.03])
  expect(Math.round(sorted[0].meters)).toBe(1112)
})

test('counts unknown hours among the ten nearest', () => {
  const closedWeek = { mon: [], tue: [], wed: [], thu: [], fri: [], sat: [], sun: [] }
  const known = { ...pharmacyAt(60.01), hours: closedWeek }
  const unknown = pharmacyAt(60.02)
  const farther = [60.03, 60.04, 60.05, 60.06, 60.07, 60.08, 60.09, 60.1, 60.11, 60.12].map(pharmacyAt)

  expect(countUnknownHours(sortByDistance([known, unknown, ...farther], user))).toBe(9)
})
