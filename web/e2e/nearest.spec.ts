import { devices } from '@playwright/test'
import { attachScreen, expect, openPage, pharmacyAt, test } from './fixture.ts'

test('lists the ten nearest pharmacies', async ({ page }) => {
  const steps = [7, 2, 12, 1, 9, 4, 11, 3, 10, 6, 5, 8]
  const address = { street: 'Esimerkkikatu 1', postcode: '00100', city: 'Helsinki' }
  await openPage(page, { pharmacies: steps.map((step) => pharmacyAt(step, { address })) })
  await attachScreen(page, 'nearest-list')

  const entries = page.getByRole('listitem')
  await expect(entries).toHaveCount(10)
  await expect(entries.getByRole('heading')).toHaveText(
    [1, 2, 3, 4, 5, 6, 7, 8, 9, 10].map((step) => `Apteekki ${step}`),
  )
  await expect(entries.nth(0)).toContainText('330 m')
  await expect(entries.nth(0)).toContainText('Esimerkkikatu 1, 00100 Helsinki')
  await expect(entries.nth(9)).toContainText('3.3 km')
})

test('names a pharmacy that has no name', async ({ page }) => {
  await openPage(page, { pharmacies: [pharmacyAt(1, { name: undefined })] })
  await attachScreen(page, 'no-name')

  await expect(page.getByRole('listitem').getByRole('heading')).toHaveText('Pharmacy')
})

test('shows the nearest pharmacy as a road sign', async ({ page }) => {
  await page.setViewportSize({ width: 360, height: 740 })
  const name = 'Keskussairaalan yliopistoapteekki'
  const address = { street: 'Vanhankaupunginkoskenrannantie 123', postcode: '00100', city: 'Helsinki' }
  await openPage(page, { pharmacies: [1, 2, 3].map((step) => pharmacyAt(step, { name, address })) })
  await attachScreen(page, 'road-sign-phone')

  const entries = page.getByRole('listitem')
  await expect(entries.nth(0)).toHaveCSS('background-color', 'rgb(11, 77, 162)')
  await expect(entries.nth(1)).not.toHaveCSS('background-color', 'rgb(11, 77, 162)')

  const loadedFonts = await page.evaluate(() =>
    [...document.fonts].filter((font) => font.status === 'loaded').map((font) => font.family),
  )
  expect(loadedFonts.join()).toContain('Overpass Variable')

  const pageWidth = await page.evaluate(() => document.documentElement.scrollWidth)
  expect(pageWidth).toBe(360)
})

test('links to directions and the phone', async ({ page }) => {
  await openPage(page, {
    pharmacies: [pharmacyAt(1, { phone: '+358 9 123-456;+358 9 654321' }), pharmacyAt(2)],
  })
  await attachScreen(page, 'directions-and-call')

  const entries = page.getByRole('listitem')
  const directions = entries.nth(0).getByRole('link', { name: 'Directions' })
  await expect(directions).toHaveAttribute(
    'href',
    'https://www.google.com/maps/dir/?api=1&destination=60.173,24.94',
  )
  const call = entries.nth(0).getByRole('link', { name: 'Call' })
  await expect(call).toHaveAttribute('href', 'tel:+3589123456')
  await expect(entries.nth(1).getByRole('link')).toHaveText(['Directions'])
})

test.describe('on an iPhone', () => {
  const { userAgent, viewport } = devices['iPhone 15']
  test.use({ userAgent, viewport })

  test('links to directions in Apple Maps', async ({ page }) => {
    await openPage(page, { pharmacies: [pharmacyAt(1)] })
    await attachScreen(page, 'directions-iphone')

    await expect(page.getByRole('link', { name: 'Directions' })).toHaveAttribute(
      'href',
      'https://maps.apple.com/?daddr=60.173,24.94',
    )
  })
})

test('credits OpenStreetMap', async ({ page }) => {
  await openPage(page, { pharmacies: [pharmacyAt(1)] })
  await attachScreen(page, 'credits')

  const footer = page.getByRole('contentinfo')
  await expect(footer.getByRole('link', { name: '© OpenStreetMap contributors' })).toHaveAttribute(
    'href',
    'https://www.openstreetmap.org/copyright',
  )
  await expect(footer).toContainText('Data fetched December 30, 2026')
  await expect(footer).toContainText('Distances are in a straight line.')
})
