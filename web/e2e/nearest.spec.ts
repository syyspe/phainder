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
