import { attachScreen, expect, openOnWednesday, openPage, pharmacyAt, test } from './fixture.ts'

const pharmacies = [pharmacyAt(4, { hours: openOnWednesday('09:00', '18:00') }), pharmacyAt(5)]

test.describe('in a Finnish browser', () => {
  test.use({ locale: 'fi-FI' })

  test("starts in the browser's language", async ({ page }) => {
    await openPage(page, { pharmacies })
    await attachScreen(page, 'finnish-browser')

    await expect(page.getByRole('heading', { level: 1 })).toHaveText('Lähimmät apteekit')
    await expect(page.getByRole('listitem').first()).toContainText('1,3 km')
    await expect(page.locator('html')).toHaveAttribute('lang', 'fi')
    await expect(page).toHaveTitle('Lähimmät apteekit')
  })
})

test('switches language', async ({ page }) => {
  await openPage(page, { pharmacies })
  await attachScreen(page, 'english')

  const nearest = page.getByRole('listitem').first()
  const finnish = page.getByRole('button', { name: 'Suomi' })
  await expect(finnish).toBeVisible()
  await expect(nearest).toContainText('Open now Today 09:00–18:00')

  await finnish.click()
  await attachScreen(page, 'finnish')

  await expect(nearest).toContainText('Avoinna nyt Tänään 09:00–18:00')
  await expect(finnish).toHaveAttribute('aria-pressed', 'true')

  await page.getByRole('button', { name: 'Svenska' }).click()
  await attachScreen(page, 'swedish')

  await expect(nearest).toContainText('Öppet nu I dag 09:00–18:00')
  await expect(finnish).toHaveAttribute('aria-pressed', 'false')
  await expect(page.locator('html')).toHaveAttribute('lang', 'sv')
  await expect(page).toHaveTitle('Närmaste apotek')
})

test('keeps the chosen language over a reload', async ({ page }) => {
  await openPage(page, { pharmacies })
  await page.getByRole('button', { name: 'Suomi' }).click()

  await page.reload()
  await page.waitForLoadState('networkidle')
  await attachScreen(page, 'language-after-reload')

  await expect(page.getByRole('heading', { level: 1 })).toHaveText('Lähimmät apteekit')
  await expect(page.getByRole('button', { name: 'Suomi' })).toHaveAttribute('aria-pressed', 'true')
})
