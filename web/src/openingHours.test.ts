import { expect, test } from 'vitest'
import { statusAt, toFinnishTime, type Week } from './openingHours.ts'

const closedWeek: Week = { mon: [], tue: [], wed: [], thu: [], fri: [], sat: [], sun: [] }

test('uses Finnish time in winter and summer', () => {
  expect(toFinnishTime(new Date('2026-01-14T22:05:00Z'))).toEqual({ day: 'thu', time: '00:05' })
  expect(toFinnishTime(new Date('2026-07-15T06:30:00Z'))).toEqual({ day: 'wed', time: '09:30' })
})

test('is open until the closing time', () => {
  const hours = { ...closedWeek, wed: [{ opens: '09:00', closes: '18:00' }] }

  expect(statusAt(hours, { day: 'wed', time: '08:59' })).toBe('closed')
  expect(statusAt(hours, { day: 'wed', time: '09:00' })).toBe('open')
  expect(statusAt(hours, { day: 'wed', time: '17:59' })).toBe('open')
  expect(statusAt(hours, { day: 'wed', time: '18:00' })).toBe('closed')
  expect(statusAt(hours, { day: 'thu', time: '12:00' })).toBe('closed')
})

test('is closed during a lunch break', () => {
  const wed = [
    { opens: '09:00', closes: '12:00' },
    { opens: '13:00', closes: '17:00' },
  ]
  const hours = { ...closedWeek, wed }

  expect(statusAt(hours, { day: 'wed', time: '12:30' })).toBe('closed')
  expect(statusAt(hours, { day: 'wed', time: '13:00' })).toBe('open')
})

test('is open until 24:00', () => {
  const hours = { ...closedWeek, wed: [{ opens: '00:00', closes: '24:00' }] }

  expect(statusAt(hours, { day: 'wed', time: '00:00' })).toBe('open')
  expect(statusAt(hours, { day: 'wed', time: '23:59' })).toBe('open')
})

test('keeps unknown hours apart from closed', () => {
  expect(statusAt(null, { day: 'wed', time: '12:00' })).toBe('unknown')
  expect(statusAt(closedWeek, { day: 'wed', time: '12:00' })).toBe('closed')
})
