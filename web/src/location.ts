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

/** Takes an error from `getLocation`. It has no cause in a browser without geolocation. */
export function wasRefused(error: Error): boolean {
  if (!error.cause) return false
  const { code } = error.cause as GeolocationPositionError
  return code === GeolocationPositionError.PERMISSION_DENIED
}
