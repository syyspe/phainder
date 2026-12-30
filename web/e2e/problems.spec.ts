import type { Route } from '@playwright/test'
import { answerWithFile, attachScreen, expect, openPage, pharmacyAt, test } from './fixture.ts'

const pharmacies = [pharmacyAt(1)]
const locationMessage = 'Phainder needs your location to find the nearest pharmacies.'
const fileMessage = "The list of pharmacies couldn't be loaded."

test.describe('without permission for the location', () => {
  test.use({ permissions: [] })

  test('asks for the location again', async ({ context, page }) => {
    await openPage(page, { pharmacies })
    await attachScreen(page, 'location-refused')

    await expect(page.getByText(locationMessage)).toBeVisible()

    await context.grantPermissions(['geolocation'])
    await page.getByRole('button', { name: 'Try again' }).click()
    await attachScreen(page, 'location-allowed')

    await expect(page.getByRole('listitem')).toHaveCount(1)
    await expect(page.getByText(locationMessage)).toBeHidden()
  })

  test('shows the location message first when both fail', async ({ page }) => {
    await openPage(page, { pharmacies, answer: (route) => route.abort() })
    await attachScreen(page, 'both-failed')

    await expect(page.getByText(locationMessage)).toBeVisible()
    await expect(page.getByText(fileMessage)).toBeHidden()
  })
})

const badAnswers: Record<string, (route: Route) => Promise<void>> = {
  'network failure': (route) => route.abort(),
  'error status': (route) => route.fulfill({ status: 404, body: 'Not found' }),
  'body that is not JSON': (route) => route.fulfill({ body: '<html></html>' }),
  'no list of pharmacies': (route) => route.fulfill({ body: '{}' }),
}

for (const [problem, answer] of Object.entries(badAnswers)) {
  test(`loads the file again after a failure: ${problem}`, async ({ page }) => {
    const loggedFailures: string[] = []
    page.on('console', (message) => {
      if (message.text().startsWith('Loading failed')) loggedFailures.push(message.text())
    })
    await openPage(page, { pharmacies, answer })
    await attachScreen(page, 'file-failed')

    await expect(page.getByText(fileMessage)).toBeVisible()
    // In development, React's StrictMode loads twice, and each load logs one line.
    expect(loggedFailures).toHaveLength(2)

    await page.route('**/pharmacies.json', answerWithFile({ pharmacies }))
    await page.getByRole('button', { name: 'Try again' }).click()
    await attachScreen(page, 'file-loaded')

    await expect(page.getByRole('listitem')).toHaveCount(1)
  })
}
