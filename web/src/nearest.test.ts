import { expect, test } from 'vitest'
import { sortByDistance } from './nearest.ts'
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
