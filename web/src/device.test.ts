import { expect, test } from 'vitest'
import { isIphoneOrIpad, isMac } from './device.ts'

const iphone =
  'Mozilla/5.0 (iPhone; CPU iPhone OS 18_5 like Mac OS X) AppleWebKit/605.1.15 (KHTML, like Gecko) Version/18.5 Mobile/15E148 Safari/604.1'
const ipad =
  'Mozilla/5.0 (iPad; CPU OS 18_5 like Mac OS X) AppleWebKit/605.1.15 (KHTML, like Gecko) Version/18.5 Mobile/15E148 Safari/604.1'
const mac =
  'Mozilla/5.0 (Macintosh; Intel Mac OS X 10_15_7) AppleWebKit/605.1.15 (KHTML, like Gecko) Version/18.5 Safari/605.1.15'
const android =
  'Mozilla/5.0 (Linux; Android 10; K) AppleWebKit/537.36 (KHTML, like Gecko) Chrome/143.0.0.0 Mobile Safari/537.36'
const windows =
  'Mozilla/5.0 (Windows NT 10.0; Win64; x64) AppleWebKit/537.36 (KHTML, like Gecko) Chrome/143.0.0.0 Safari/537.36'

test('recognises an iPhone and an iPad', () => {
  expect(isIphoneOrIpad({ userAgent: iphone, maxTouchPoints: 5 })).toBe(true)
  expect(isIphoneOrIpad({ userAgent: ipad, maxTouchPoints: 5 })).toBe(true)
})

test('recognises an iPad that presents itself as a Mac', () => {
  expect(isIphoneOrIpad({ userAgent: mac, maxTouchPoints: 5 })).toBe(true)
})

test('does not take a Mac, Android or Windows device for one', () => {
  expect(isIphoneOrIpad({ userAgent: mac, maxTouchPoints: 0 })).toBe(false)
  expect(isIphoneOrIpad({ userAgent: mac, maxTouchPoints: 1 })).toBe(false)
  expect(isIphoneOrIpad({ userAgent: android, maxTouchPoints: 5 })).toBe(false)
  expect(isIphoneOrIpad({ userAgent: windows, maxTouchPoints: 10 })).toBe(false)
})

test('recognises a Mac', () => {
  expect(isMac({ userAgent: mac, maxTouchPoints: 0 })).toBe(true)
  expect(isMac({ userAgent: mac, maxTouchPoints: 1 })).toBe(true)
})

test('does not take an iPhone, iPad, Android or Windows device for a Mac', () => {
  expect(isMac({ userAgent: iphone, maxTouchPoints: 5 })).toBe(false)
  expect(isMac({ userAgent: ipad, maxTouchPoints: 5 })).toBe(false)
  expect(isMac({ userAgent: mac, maxTouchPoints: 5 })).toBe(false)
  expect(isMac({ userAgent: android, maxTouchPoints: 5 })).toBe(false)
  expect(isMac({ userAgent: windows, maxTouchPoints: 10 })).toBe(false)
})
