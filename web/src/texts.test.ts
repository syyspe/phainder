import { expect, test } from 'vitest'
import { startingLanguage } from './texts.ts'

test('starts in the language of the browser', () => {
  expect(startingLanguage('fi')).toBe('fi')
  expect(startingLanguage('sv-FI')).toBe('sv')
  expect(startingLanguage('en-US')).toBe('en')
})

test('falls back to English', () => {
  expect(startingLanguage('de-DE')).toBe('en')
  // Filipino starts with the same letters as Finnish.
  expect(startingLanguage('fil-PH')).toBe('en')
})
