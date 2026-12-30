import { afterEach, expect, test, vi } from 'vitest'
import { fetchElements } from './overpass.ts'

afterEach(() => {
  vi.unstubAllGlobals()
})

function stubResponse(body: string, status = 200) {
  const fetchStub = vi.fn<typeof fetch>(async () => new Response(body, { status }))
  vi.stubGlobal('fetch', fetchStub)
  return fetchStub
}

test('returns the elements', async () => {
  const elements = [{ type: 'node', id: 1, lat: 60.17, lon: 24.94, tags: { amenity: 'pharmacy' } }]
  const fetchStub = stubResponse(JSON.stringify({ elements }))

  await expect(fetchElements()).resolves.toEqual(elements)
  expect(fetchStub).toHaveBeenCalledOnce()
})

test('rejects an error status', async () => {
  stubResponse('Too many requests', 429)

  await expect(fetchElements()).rejects.toThrow('Overpass answered with status 429')
})

test('rejects a body that is not JSON', async () => {
  stubResponse('<html>The server is busy</html>')

  await expect(fetchElements()).rejects.toThrow('Overpass answered with a body that is not JSON')
})

test('rejects a response with a remark', async () => {
  stubResponse(JSON.stringify({ elements: [], remark: 'runtime error: Query timed out' }))

  await expect(fetchElements()).rejects.toThrow(
    'Overpass did not finish the query: runtime error: Query timed out',
  )
})

test.each(['{}', '{"elements":"none"}', 'null'])(
  'rejects a response without elements: %s',
  async (body) => {
    stubResponse(body)

    await expect(fetchElements()).rejects.toThrow('Overpass answered without a list of elements')
  },
)
