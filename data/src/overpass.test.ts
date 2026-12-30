import { afterEach, expect, test, vi } from 'vitest'
import { fetchElements } from './overpass.ts'

type Answer = typeof fetch

afterEach(() => {
  vi.useRealTimers()
  vi.unstubAllGlobals()
  vi.restoreAllMocks()
})

function stubServers(first: Answer, second: Answer) {
  const fetchStub = vi
    .fn<typeof fetch>()
    .mockImplementationOnce(first)
    .mockImplementationOnce(second)
  vi.stubGlobal('fetch', fetchStub)
  return fetchStub
}

function answer(body: string, status = 200): Answer {
  return async () => new Response(body, { status })
}

function pharmacies(count: number) {
  return Array.from({ length: count }, (_, id) => ({ type: 'node', id, lat: 60, lon: 24 }))
}

const goodBody = JSON.stringify({ elements: pharmacies(700) })
const goodAnswer = answer(goodBody)

test('returns the elements from the first server without asking the second', async () => {
  const fetchStub = stubServers(goodAnswer, goodAnswer)

  await expect(fetchElements()).resolves.toEqual({
    server: 'Private.coffee',
    elements: pharmacies(700),
    failures: [],
  })
  expect(fetchStub).toHaveBeenCalledOnce()
  expect(fetchStub.mock.calls[0][0]).toBe('https://overpass.private.coffee/api/interpreter')
})

test('names the project and its address in the User-Agent', async () => {
  const fetchStub = stubServers(goodAnswer, goodAnswer)

  await fetchElements()

  expect(fetchStub.mock.calls[0][1]?.headers).toEqual({
    'User-Agent': 'phainder (+https://github.com/syyspe/phainder)',
  })
})

test('asks the second server when the first cannot be reached', async () => {
  const cause = new TypeError('fetch failed')
  const fetchStub = stubServers(() => Promise.reject(cause), goodAnswer)

  await expect(fetchElements()).resolves.toEqual({
    server: 'VK Maps',
    elements: pharmacies(700),
    failures: [new Error('Could not reach Private.coffee', { cause })],
  })
  expect(fetchStub.mock.calls[1][0]).toBe(
    'https://maps.vk.com/osm/tools/overpass/api/interpreter',
  )
})

const noList = 'Private.coffee answered without a list of elements'

test.each([
  ['Private.coffee answered with status 504', 'Too busy', 504],
  ['Private.coffee answered with a body that is not JSON', '<html>Busy</html>', 200],
  [
    'Private.coffee did not finish the query: runtime error: Query timed out',
    JSON.stringify({ elements: pharmacies(700), remark: 'runtime error: Query timed out' }),
    200,
  ],
  [noList, '{}', 200],
  [noList, '{"elements":"none"}', 200],
  [noList, 'null', 200],
  [
    'Private.coffee returned 699 pharmacies, fewer than the minimum of 700',
    JSON.stringify({ elements: pharmacies(699) }),
    200,
  ],
])(
  'asks the second server when the first gives an unusable answer: %s',
  async (message, body, status) => {
    stubServers(answer(body, status), goodAnswer)

    await expect(fetchElements()).resolves.toEqual({
      server: 'VK Maps',
      elements: pharmacies(700),
      failures: [expect.objectContaining({ message })],
    })
  },
)

test('asks the second server when the first does not start to answer in 10 seconds', async () => {
  vi.useFakeTimers({ toFake: ['setTimeout', 'clearTimeout'] })
  const noAnswer: Answer = (_url, init) =>
    new Promise((_resolve, reject) => {
      init?.signal?.addEventListener('abort', () => reject(init.signal?.reason))
    })
  const fetchStub = stubServers(noAnswer, goodAnswer)

  const result = fetchElements()
  await vi.advanceTimersByTimeAsync(9_999)
  expect(fetchStub).toHaveBeenCalledTimes(1)
  await vi.advanceTimersByTimeAsync(1)
  expect(fetchStub).toHaveBeenCalledTimes(2)

  const cause = new Error('No answer started within 10 seconds')
  await expect(result).resolves.toMatchObject({
    server: 'VK Maps',
    failures: [new Error('Could not reach Private.coffee', { cause })],
  })
})

test('does not cut off an answer that started in time', async () => {
  vi.useFakeTimers({ toFake: ['setTimeout', 'clearTimeout'] })
  const slowAnswer: Answer = async (_url, init) => {
    const body = new ReadableStream({
      start(controller) {
        init?.signal?.addEventListener('abort', () => controller.error(init.signal?.reason))
        setTimeout(() => {
          controller.enqueue(new TextEncoder().encode(goodBody))
          controller.close()
        }, 45_000)
      },
    })
    return new Response(body)
  }
  stubServers(slowAnswer, goodAnswer)

  const result = fetchElements()
  await vi.advanceTimersByTimeAsync(45_000)

  await expect(result).resolves.toMatchObject({ server: 'Private.coffee', failures: [] })
})

test('gives each server 60 seconds for the whole answer', async () => {
  const limits = [new AbortController(), new AbortController()]
  const timeout = vi
    .spyOn(AbortSignal, 'timeout')
    .mockReturnValueOnce(limits[0].signal)
    .mockReturnValueOnce(limits[1].signal)
  const fetchStub = stubServers(answer('Too busy', 504), goodAnswer)

  await fetchElements()

  expect(timeout.mock.calls).toEqual([[60_000], [60_000]])
  limits.forEach((limit, index) => {
    limit.abort()
    expect(fetchStub.mock.calls[index][1]?.signal?.aborted).toBe(true)
  })
})

test('asks the second server when the first breaks off its answer', async () => {
  const cause = new TypeError('terminated')
  const brokenBody = new ReadableStream({ start: (controller) => controller.error(cause) })
  stubServers(async () => new Response(brokenBody), goodAnswer)

  await expect(fetchElements()).resolves.toEqual({
    server: 'VK Maps',
    elements: pharmacies(700),
    failures: [new Error('Could not reach Private.coffee', { cause })],
  })
})

test('rejects with both errors when both servers fail', async () => {
  stubServers(answer('Too busy', 504), answer('Too many requests', 429))

  const error = await fetchElements().catch((err: unknown) => err)

  expect(error).toBeInstanceOf(AggregateError)
  expect(error).toMatchObject({
    message: 'No Overpass server gave a usable answer',
    errors: [
      expect.objectContaining({ message: 'Private.coffee answered with status 504' }),
      expect.objectContaining({ message: 'VK Maps answered with status 429' }),
    ],
  })
})

test('rejects at once when a server says that the query is invalid', async () => {
  const fetchStub = stubServers(answer('parse error', 400), goodAnswer)

  await expect(fetchElements()).rejects.toThrow(
    'Private.coffee says that the query is invalid (status 400)',
  )
  expect(fetchStub).toHaveBeenCalledOnce()
})
