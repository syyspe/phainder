import { expect, test } from 'vitest'
import { parseOpeningHours, type Week } from './openingHours.ts'

const closedWeek: Week = { mon: [], tue: [], wed: [], thu: [], fri: [], sat: [], sun: [] }
const nineToFive = [{ opens: '09:00', closes: '17:00' }]
const allDay = [{ opens: '00:00', closes: '24:00' }]

test('reads a day range', () => {
  expect(parseOpeningHours('Mo-We 09:00-17:00')).toEqual({
    ...closedWeek,
    mon: nineToFive,
    tue: nineToFive,
    wed: nineToFive,
  })
})

test('reads a list of days with extra spaces', () => {
  expect(parseOpeningHours(' Mo-Tu, Th  09:00-17:00 ')).toEqual({
    ...closedWeek,
    mon: nineToFive,
    tue: nineToFive,
    thu: nineToFive,
  })
})

test('reads a range that wraps past Sunday', () => {
  expect(parseOpeningHours('Sa-Mo 09:00-17:00')).toEqual({
    ...closedWeek,
    sat: nineToFive,
    sun: nineToFive,
    mon: nineToFive,
  })
})

test('reads several times in a day', () => {
  expect(parseOpeningHours('Mo 09:00-12:00,12:30-16:00')).toEqual({
    ...closedWeek,
    mon: [
      { opens: '09:00', closes: '12:00' },
      { opens: '12:30', closes: '16:00' },
    ],
  })
})

test('reads times without days as every day', () => {
  expect(parseOpeningHours('09:00-17:00')).toEqual({
    mon: nineToFive,
    tue: nineToFive,
    wed: nineToFive,
    thu: nineToFive,
    fri: nineToFive,
    sat: nineToFive,
    sun: nineToFive,
  })
})

test('reads 24/7', () => {
  expect(parseOpeningHours('24/7')).toEqual({
    mon: allDay,
    tue: allDay,
    wed: allDay,
    thu: allDay,
    fri: allDay,
    sat: allDay,
    sun: allDay,
  })
})

test.each([
  'week 1-53/2 Sa 09:00-14:00',
  'Jun-Aug 09:00-17:00',
  'Dec 24 09:00-12:00',
  'Mo-Fr 09:00-17:00 "by appointment"',
  'Mo-Fr 08:30-17:00 || Sa 10:00-16:00',
  'Mo-Fr 25:00-26:00',
  'Mo-Fr',
  '',
])('returns null for week, month, date, comment and || rules: %s', (text) => {
  expect(parseOpeningHours(text)).toBeNull()
})

test.each(['Mo 17:00-09:00', 'Mo 09:00-09:00'])(
  'returns null when closing is not after opening: %s',
  (text) => {
    expect(parseOpeningHours(text)).toBeNull()
  },
)
