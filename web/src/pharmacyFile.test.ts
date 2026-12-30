import { afterEach, expect, test, vi } from 'vitest'
import { fetchPharmacyFile } from './pharmacyFile.ts'

afterEach(() => {
  vi.unstubAllGlobals()
})

function stubFetch(answer: typeof fetch) {
  const fetchStub = vi.fn<typeof fetch>(answer)
  vi.stubGlobal('fetch', fetchStub)
  return fetchStub
}

test('returns the file', async () => {
  const file = {
    fetchedAt: '2026-12-30T03:23:41.000Z',
    pharmacies: [{ id: 'node/1', lat: 60.17, lon: 24.94, hours: null }],
  }
  const fetchStub = stubFetch(async () => Response.json(file))

  await expect(fetchPharmacyFile()).resolves.toEqual(file)
  expect(fetchStub).toHaveBeenCalledExactlyOnceWith(`${import.meta.env.BASE_URL}pharmacies.json`)
})

test('rejects an error status', async () => {
  stubFetch(async () => new Response('Not found', { status: 404 }))

  await expect(fetchPharmacyFile()).rejects.toThrow('The pharmacy file answered with status 404')
})

test('rejects a body that is not JSON', async () => {
  stubFetch(async () => new Response('<html></html>'))

  await expect(fetchPharmacyFile()).rejects.toThrow('The pharmacy file is not JSON')
})

test.each(['{}', '{"pharmacies":"none"}', 'null'])(
  'rejects a file without a list of pharmacies: %s',
  async (body) => {
    stubFetch(async () => new Response(body))

    await expect(fetchPharmacyFile()).rejects.toThrow('The pharmacy file has no list of pharmacies')
  },
)

test('keeps the cause when the network fails', async () => {
  const cause = new TypeError('Failed to fetch')
  stubFetch(async () => {
    throw cause
  })

  await expect(fetchPharmacyFile()).rejects.toMatchObject({
    message: 'Could not reach the pharmacy file',
    cause,
  })
})
