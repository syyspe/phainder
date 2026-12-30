import type { OsmElement } from './pharmacy.ts'

const url = 'https://overpass-api.de/api/interpreter'

const query = `
[out:json][timeout:120];
area["ISO3166-1"="FI"]->.finland;
nwr["amenity"="pharmacy"](area.finland);
out center tags;
`

type OverpassBody = { elements?: unknown; remark?: string } | null

export async function fetchElements(): Promise<OsmElement[]> {
  const response = await sendQuery()
  if (!response.ok) throw new Error(`Overpass answered with status ${response.status}`)

  const body = parseBody(await response.text())
  // This is how Overpass reports a query that timed out, with status 200.
  if (body?.remark) throw new Error(`Overpass did not finish the query: ${body.remark}`)
  if (!Array.isArray(body?.elements)) throw new Error('Overpass answered without a list of elements')
  return body.elements
}

async function sendQuery(): Promise<Response> {
  try {
    return await fetch(url, {
      method: 'POST',
      headers: { 'User-Agent': 'phainder (+https://github.com/syyspe/phainder)' },
      body: new URLSearchParams({ data: query }),
    })
  } catch (cause) {
    throw new Error('Could not reach Overpass', { cause })
  }
}

function parseBody(text: string): OverpassBody {
  try {
    return JSON.parse(text)
  } catch (cause) {
    throw new Error('Overpass answered with a body that is not JSON', { cause })
  }
}
