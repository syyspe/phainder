import { expect, test } from 'vitest'
import { distanceInMeters, distanceText } from './distance.ts'

test('measures the distance between two cities', () => {
  const helsinki = { lat: 60.1699, lon: 24.9384 }
  const tampere = { lat: 61.4978, lon: 23.761 }

  const kilometers = distanceInMeters(helsinki, tampere) / 1000

  expect(kilometers).toBeGreaterThan(159)
  expect(kilometers).toBeLessThan(162)
})

test('rounds the text by distance', () => {
  expect(distanceText(347, 'en')).toBe('350 m')
  expect(distanceText(1234, 'en')).toBe('1.2 km')
  expect(distanceText(12_345, 'en')).toBe('12 km')
})

test('shows 995 m as 1 km', () => {
  expect(distanceText(994, 'en')).toBe('990 m')
  expect(distanceText(995, 'en')).toBe('1 km')
})
