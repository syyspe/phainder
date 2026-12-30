import type { OsmElement } from './pharmacy.ts'

type Server = { name: string; url: string }

// In the order they are asked. Both may be used in any project, unlike overpass-api.de.
const servers: Server[] = [
  { name: 'Private.coffee', url: 'https://overpass.private.coffee/api/interpreter' },
  { name: 'VK Maps', url: 'https://maps.vk.com/osm/tools/overpass/api/interpreter' },
]

// Both servers can be too busy at once, and answer a little later.
const rounds = 3
const waitMs = 30_000

// OpenStreetMap had 786 on 2026-12-30. Far fewer means that the answer is incomplete.
const minimumPharmacies = 700

// A busy server is given up on early, but a good answer can take 45 seconds to arrive.
const startLimitMs = 10_000
const answerLimitMs = 60_000

const query = `
[out:json][timeout:120];
area["ISO3166-1"="FI"]->.finland;
nwr["amenity"="pharmacy"](area.finland);
out center tags;
`

/** A server gave no usable answer, so it is worth asking again or asking another one. */
class ServerError extends Error {}

type OverpassBody = { elements?: unknown; remark?: string } | null

type Found = { server: string; elements: OsmElement[] }

/** `failures` holds the errors of every try before the one that worked. */
type FetchResult = Found & { failures: Error[] }

export async function fetchElements(): Promise<FetchResult> {
  const failures: Error[] = []
  for (let round = 1; round <= rounds; round++) {
    if (round > 1) await wait()
    const found = await askInOrder(round, failures)
    if (found) return { ...found, failures }
  }
  throw new AggregateError(failures, 'No Overpass server gave a usable answer')
}

function wait(): Promise<void> {
  return new Promise((resolve) => {
    setTimeout(resolve, waitMs)
  })
}

/** Returns the first good answer, or null if there is none. Adds each failed try to `failures`. */
async function askInOrder(round: number, failures: Error[]): Promise<Found | null> {
  for (const server of servers) {
    try {
      return { server: server.name, elements: await askServer(server) }
    } catch (err) {
      if (!(err instanceof ServerError)) throw err
      failures.push(new Error(`Round ${round}`, { cause: err }))
    }
  }
  return null
}

async function askServer(server: Server): Promise<OsmElement[]> {
  const { name } = server
  const response = await sendQuery(server)
  if (response.status === 400) {
    throw new Error(`${name} says that the query is invalid (status 400)`)
  }
  if (!response.ok) throw new ServerError(`${name} answered with status ${response.status}`)

  const body = parseBody(name, response.text)
  // This is how Overpass reports a query that timed out, with status 200.
  if (body?.remark) throw new ServerError(`${name} did not finish the query: ${body.remark}`)
  if (!Array.isArray(body?.elements)) {
    throw new ServerError(`${name} answered without a list of elements`)
  }
  if (body.elements.length < minimumPharmacies) {
    throw new ServerError(
      `${name} returned ${body.elements.length} pharmacies, fewer than the minimum of ${minimumPharmacies}`,
    )
  }
  return body.elements
}

type Answer = { ok: boolean; status: number; text: string }

async function sendQuery({ name, url }: Server): Promise<Answer> {
  try {
    const response = await postQuery(url)
    // Read here, because the connection can also break while the body arrives.
    return { ok: response.ok, status: response.status, text: await response.text() }
  } catch (cause) {
    throw new ServerError(`Could not reach ${name}`, { cause })
  }
}

/** Resolves when the server starts to answer. The body can still be on its way. */
async function postQuery(url: string): Promise<Response> {
  const start = new AbortController()
  const startTimer = setTimeout(
    () => start.abort(new Error('No answer started within 10 seconds')),
    startLimitMs,
  )
  try {
    return await fetch(url, {
      method: 'POST',
      headers: { 'User-Agent': 'phainder (+https://github.com/syyspe/phainder)' },
      body: new URLSearchParams({ data: query }),
      signal: AbortSignal.any([start.signal, AbortSignal.timeout(answerLimitMs)]),
    })
  } finally {
    clearTimeout(startTimer)
  }
}

function parseBody(name: string, text: string): OverpassBody {
  try {
    return JSON.parse(text)
  } catch (cause) {
    throw new ServerError(`${name} answered with a body that is not JSON`, { cause })
  }
}
