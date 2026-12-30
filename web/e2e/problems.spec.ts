import type { Page, Route } from '@playwright/test'
import { answerWithFile, attachScreen, expect, openPage, pharmacyAt, test } from './fixture.ts'

const pharmacies = [pharmacyAt(1)]
const fileMessage = "The list of pharmacies couldn't be loaded."

type Messages = { fi: string; sv: string; en: string }

const notFoundMessages: Messages = {
  fi: 'Sijaintiasi ei löytynyt. Yritä hetken kuluttua uudelleen.',
  sv: 'Din plats kunde inte hittas. Försök igen om en stund.',
  en: "Your location couldn't be found. Try again in a moment.",
}

const refusedMessages: Messages = {
  fi: 'Phainder ei saa käyttää sijaintiasi, jota se tarvitsee lähimpien apteekkien löytämiseen. Salli sijainti sekä selaimen että laitteen asetuksista.',
  sv: 'Phainder får inte använda din plats, som behövs för att hitta de närmaste apoteken. Tillåt platsen i både webbläsarens och enhetens inställningar.',
  en: "Phainder isn't allowed to use your location, which it needs to find the nearest pharmacies. Allow it in both your browser's and your device's settings.",
}

/** Leaves the page in English, whose screen has the plain name. */
async function expectLocationMessages(page: Page, screen: string, messages: Messages) {
  const languages = [
    { button: 'Suomi', screen: `${screen}-fi`, message: messages.fi },
    { button: 'Svenska', screen: `${screen}-sv`, message: messages.sv },
    { button: 'English', screen, message: messages.en },
  ]
  for (const language of languages) {
    await page.getByRole('button', { name: language.button }).click()
    await attachScreen(page, language.screen)
    await expect(page.getByRole('alert').getByRole('paragraph')).toHaveText(language.message)
  }
}

test.describe('without permission for the location', () => {
  test.use({ permissions: [] })

  test('asks for the location again', async ({ context, page }) => {
    await openPage(page, { pharmacies })

    await expectLocationMessages(page, 'location-refused', refusedMessages)

    await context.grantPermissions(['geolocation'])
    await page.getByRole('button', { name: 'Try again' }).click()
    await attachScreen(page, 'location-allowed')

    await expect(page.getByRole('listitem')).toHaveCount(1)
    await expect(page.getByRole('alert')).toBeHidden()
  })

  test('shows the location message first when both fail', async ({ page }) => {
    await openPage(page, { pharmacies, answer: (route) => route.abort() })
    await attachScreen(page, 'both-failed')

    await expect(page.getByText(refusedMessages.en)).toBeVisible()
    await expect(page.getByText(fileMessage)).toBeHidden()
  })
})

const locationFailures = { unavailable: 2, 'timed out': 3 }

for (const [problem, code] of Object.entries(locationFailures)) {
  test(`asks for the location again when it is ${problem}`, async ({ page }) => {
    await page.addInitScript((errorCode) => {
      navigator.geolocation.getCurrentPosition = (_onSuccess, onError, options) => {
        document.documentElement.dataset.locationTimeout = String(options?.timeout)
        onError?.({ code: errorCode } as GeolocationPositionError)
      }
    }, code)
    await openPage(page, { pharmacies })

    await expectLocationMessages(page, 'location-failed', notFoundMessages)
    await expect(page.locator('html')).toHaveAttribute('data-location-timeout', '15000')

    await page.evaluate(() => {
      // Uncovers the browser's own method, which the fixture gives a position.
      Reflect.deleteProperty(navigator.geolocation, 'getCurrentPosition')
    })
    await page.getByRole('button', { name: 'Try again' }).click()

    await expect(page.getByRole('listitem')).toHaveCount(1)
  })
}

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

const oldDataMessage = 'This data is more than a week old'

test('warns about old data', async ({ page }) => {
  await openPage(page, { pharmacies, fetchedAt: '2026-12-23T09:59:00Z' })
  await attachScreen(page, 'old-data')

  await expect(page.getByText(oldDataMessage)).toBeVisible()
  await expect(page.getByRole('listitem')).toHaveCount(1)
})

test('does not warn about data from the past week', async ({ page }) => {
  await openPage(page, { pharmacies, fetchedAt: '2026-12-23T10:30:00Z' })
  await attachScreen(page, 'week-old-data')

  await expect(page.getByRole('listitem')).toHaveCount(1)
  await expect(page.getByText(oldDataMessage)).toBeHidden()
})
