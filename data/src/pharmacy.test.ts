import { expect, test } from 'vitest'
import { toPharmacy, type OsmElement } from './pharmacy.ts'

const bare: OsmElement = {
  type: 'node',
  id: 123,
  lat: 60.17,
  lon: 24.94,
  tags: { amenity: 'pharmacy' },
}
const bareResult = { id: 'node/123', lat: 60.17, lon: 24.94, hours: null }

test('converts a node with every field', () => {
  const tags = {
    name: 'Esimerkkiapteekki',
    'addr:street': 'Esimerkkikatu',
    'addr:housenumber': '1',
    'addr:postcode': '00100',
    'addr:city': 'Helsinki',
    phone: '+358 9 123456',
    website: 'https://example.fi',
    opening_hours: 'Mo 09:00-18:00',
  }

  expect(toPharmacy({ ...bare, tags })).toEqual({
    ...bareResult,
    name: 'Esimerkkiapteekki',
    address: { street: 'Esimerkkikatu 1', postcode: '00100', city: 'Helsinki' },
    phone: '+358 9 123456',
    website: 'https://example.fi',
    hours: {
      mon: [{ opens: '09:00', closes: '18:00' }],
      tue: [],
      wed: [],
      thu: [],
      fri: [],
      sat: [],
      sun: [],
    },
  })
})

test('uses the center of a way', () => {
  const way: OsmElement = { type: 'way', id: 5, center: { lat: 61.5, lon: 23.8 }, tags: {} }

  expect(toPharmacy(way)).toEqual({ id: 'way/5', lat: 61.5, lon: 23.8, hours: null })
})

test('uses the contact tags when the main ones are missing', () => {
  const tags = { 'contact:phone': '+358 9 123456', 'contact:website': 'http://example.fi' }

  expect(toPharmacy({ ...bare, tags })).toEqual({
    ...bareResult,
    phone: '+358 9 123456',
    website: 'http://example.fi',
  })
})

test('leaves out what is missing', () => {
  expect(JSON.parse(JSON.stringify(toPharmacy(bare)))).toStrictEqual(bareResult)
})

test('leaves out the missing parts of an address', () => {
  const street = { ...bare, tags: { 'addr:street': 'Esimerkkikatu' } }
  const noStreet = { ...bare, tags: { 'addr:housenumber': '1', 'addr:city': 'Helsinki' } }

  expect(toPharmacy(street)).toEqual({ ...bareResult, address: { street: 'Esimerkkikatu' } })
  expect(toPharmacy(noStreet)).toEqual({ ...bareResult, address: { city: 'Helsinki' } })
})

test.each([
  'www.example.fi',
  'javascript:alert(1)',
  'https://',
  'https://example.fi;https://example.com',
])('leaves out a website that is not a web address: %s', (website) => {
  expect(toPharmacy({ ...bare, tags: { website } })).toEqual(bareResult)
})

test.each([
  '+46 8 123456',
  '+358 600 12345',
  '+358600 12345',
  '+358 700 12345',
  '+358 0207 928 481',
  '+358 (0)9 123456',
  '09 123456',
  '+358 9 123456, +358 600 12345',
])('leaves out a phone number that is not safe to call: %s', (phone) => {
  expect(toPharmacy({ ...bare, tags: { phone } })).toEqual(bareResult)
})

test.each(['+358 20 1234567', '+358 300 12345', '+358-9-123456'])(
  'keeps other Finnish phone numbers: %s',
  (phone) => {
    expect(toPharmacy({ ...bare, tags: { phone } })).toEqual({ ...bareResult, phone })
  },
)

test('uses the first phone number that is safe to call', () => {
  const several = { phone: '+358 600 12345; +358 9 123456;+358 9 654321' }
  const twoTags = { phone: '+358 600 12345', 'contact:phone': '+358 9 123456' }
  const result = { ...bareResult, phone: '+358 9 123456' }

  expect(toPharmacy({ ...bare, tags: several })).toEqual(result)
  expect(toPharmacy({ ...bare, tags: twoTags })).toEqual(result)
})

test('gives null hours when they are missing', () => {
  expect(toPharmacy({ ...bare, tags: { name: 'Esimerkkiapteekki' } })).toEqual({
    ...bareResult,
    name: 'Esimerkkiapteekki',
  })
})
