export type Position = { lat: number; lon: number }

const earthRadiusInMeters = 6_371_000

/** Straight-line distance over the earth's surface, by the haversine formula. */
export function distanceInMeters(from: Position, to: Position): number {
  const halfLat = toRadians(to.lat - from.lat) / 2
  const halfLon = toRadians(to.lon - from.lon) / 2
  const latFactor = Math.cos(toRadians(from.lat)) * Math.cos(toRadians(to.lat))
  const haversine = Math.sin(halfLat) ** 2 + latFactor * Math.sin(halfLon) ** 2
  return 2 * earthRadiusInMeters * Math.asin(Math.sqrt(haversine))
}

export function distanceText(meters: number, language: string): string {
  // From 995 m, rounding to 10 m would give "1000 m".
  if (meters < 995) return formatUnit(Math.round(meters / 10) * 10, 'meter', language)

  const kilometers = meters / 1000
  const rounded = kilometers < 10 ? Math.round(kilometers * 10) / 10 : Math.round(kilometers)
  return formatUnit(rounded, 'kilometer', language)
}

function formatUnit(value: number, unit: string, language: string): string {
  return new Intl.NumberFormat(language, { style: 'unit', unit }).format(value)
}

function toRadians(degrees: number): number {
  return (degrees * Math.PI) / 180
}
