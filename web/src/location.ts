import type { Position } from './distance.ts'

const timeoutInMs = 15_000

export function getLocation(): Promise<Position> {
  return new Promise((resolve, reject) => {
    navigator.geolocation.getCurrentPosition(
      ({ coords }) => resolve({ lat: coords.latitude, lon: coords.longitude }),
      (cause) => reject(new Error('Could not get the location', { cause })),
      { timeout: timeoutInMs },
    )
  })
}
