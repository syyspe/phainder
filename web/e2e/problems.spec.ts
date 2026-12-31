import { devices, type Page, type Route } from '@playwright/test'
import { answerWithFile, attachScreen, expect, openPage, pharmacyAt, test } from './fixture.ts'

const pharmacies = [pharmacyAt(1)]
const fileMessage = "The list of pharmacies couldn't be loaded."

type Messages = { fi: string; sv: string; en: string }

const notFoundMessages: Messages = {
  fi: 'Sijaintiasi ei löytynyt. Tarkista, että sijainti on käytössä laitteen asetuksissa, ja yritä uudelleen.',
  sv: 'Din plats kunde inte hittas. Kontrollera att platstjänster är på i enhetens inställningar och försök igen.',
  en: "Your location couldn't be found. Check that location is on in your device's settings, and try again.",
}

const refusedMessages: Messages = {
  fi: 'Phainder ei saa käyttää sijaintiasi, jota se tarvitsee lähimpien apteekkien löytämiseen. Salli sijainti sekä selaimen että laitteen asetuksista.',
  sv: 'Phainder får inte använda din plats, som behövs för att hitta de närmaste apoteken. Tillåt platsen i både webbläsarens och enhetens inställningar.',
  en: "Phainder isn't allowed to use your location, which it needs to find the nearest pharmacies. Allow it in both your browser's and your device's settings.",
}

const refusedOnIosMessages: Messages = {
  fi: 'Phainder ei saa käyttää sijaintiasi, jota se tarvitsee lähimpien apteekkien löytämiseen. Salli sijainti kohdassa Asetukset → Tietosuoja ja suojaus → Sijaintipalvelut. Tarkista, että Sijaintipalvelut on käytössä ja että kohdan Safarin sivustot tai käyttämäsi selaimen asetuksena ei ole Ei koskaan.',
  sv: 'Phainder får inte använda din plats, som behövs för att hitta de närmaste apoteken. Tillåt platsen i Inställningar → Integritet och säkerhet → Platstjänster. Kontrollera att Platstjänster är på och att Safari-webbplatser, eller webbläsaren du använder, inte är inställd på Aldrig.',
  en: "Phainder isn't allowed to use your location, which it needs to find the nearest pharmacies. Allow it in Settings → Privacy & Security → Location Services. Check that Location Services is on, and that Safari Websites, or the browser you use, isn't set to Never.",
}

const refusedOnMacMessages: Messages = {
  fi: 'Phainder ei saa käyttää sijaintiasi, jota se tarvitsee lähimpien apteekkien löytämiseen. Salli sijainti kohdassa Järjestelmäasetukset → Tietosuoja ja suojaus → Sijaintipalvelut. Tarkista, että Sijaintipalvelut on käytössä ja että käyttämäsi selain on luettelossa päällä. Salli sijainti myös selaimen asetuksista.',
  sv: 'Phainder får inte använda din plats, som behövs för att hitta de närmaste apoteken. Tillåt platsen i Systeminställningar → Integritet och säkerhet → Platstjänster. Kontrollera att Platstjänster är på och att webbläsaren du använder är på i listan. Tillåt platsen även i webbläsarens inställningar.',
  en: "Phainder isn't allowed to use your location, which it needs to find the nearest pharmacies. Allow it in System Settings → Privacy & Security → Location Services. Check that Location Services is on, and that the browser you use is on in the list. Allow it in your browser's settings too.",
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

/** Acts like WebKit, which keeps a refusal until the page is reloaded. */
async function keepRefusalUntilReload(page: Page) {
  await page.addInitScript(() => {
    const { geolocation } = navigator
    const askBrowser = geolocation.getCurrentPosition.bind(geolocation)
    let refusal: GeolocationPositionError | undefined

    geolocation.getCurrentPosition = (onSuccess, onError, options) => {
      if (refusal) {
        onError?.(refusal)
        return
      }
      const onFailure = (error: GeolocationPositionError) => {
        if (error.code === error.PERMISSION_DENIED) refusal = error
        onError?.(error)
      }
      askBrowser(onSuccess, onFailure, options)
    }
  })
}

test.describe('without permission for the location', () => {
  test.use({ permissions: [] })

  test('asks for the location again', async ({ context, page }) => {
    await keepRefusalUntilReload(page)
    await openPage(page, { pharmacies })

    await expectLocationMessages(page, 'location-refused', refusedMessages)

    await page.getByRole('button', { name: 'Svenska' }).click()
    await context.grantPermissions(['geolocation'])
    await page.getByRole('button', { name: 'Försök igen' }).click()

    await expect(page.getByRole('listitem')).toHaveCount(1)
    await attachScreen(page, 'location-allowed')
    await expect(page.getByRole('alert')).toBeHidden()
    await expect(page.getByRole('heading', { level: 1 })).toHaveText('Närmaste apotek')
  })

  test('shows the location message first when both fail', async ({ page }) => {
    await openPage(page, { pharmacies, answer: (route) => route.abort() })
    await attachScreen(page, 'both-failed')

    await expect(page.getByText(refusedMessages.en)).toBeVisible()
    await expect(page.getByText(fileMessage)).toBeHidden()
  })
})

test.describe('on an iPhone without permission for the location', () => {
  const { userAgent, viewport } = devices['iPhone 15']
  test.use({ permissions: [], userAgent, viewport })

  test("names the phone's settings on an iPhone", async ({ page }) => {
    await openPage(page, { pharmacies })

    await expectLocationMessages(page, 'location-refused-iphone', refusedOnIosMessages)
    await expect(page.getByRole('button', { name: 'Try again' })).toBeVisible()
  })
})

test.describe('on an iPad without permission for the location', () => {
  const { viewport } = devices['iPad Pro 11']
  test.use({ permissions: [], userAgent: devices['Desktop Safari'].userAgent, viewport })

  test("names the phone's settings on an iPad that presents itself as a Mac", async ({ page }) => {
    await page.addInitScript(() => {
      Object.defineProperty(navigator, 'maxTouchPoints', { value: 5 })
    })
    await openPage(page, { pharmacies })

    await expectLocationMessages(page, 'location-refused-ipad', refusedOnIosMessages)
  })
})

test.describe('on a Mac without permission for the location', () => {
  const { userAgent, viewport } = devices['Desktop Safari']
  test.use({ permissions: [], userAgent, viewport })

  test("names the Mac's settings on a Mac", async ({ page }) => {
    await openPage(page, { pharmacies })

    await expectLocationMessages(page, 'location-refused-mac', refusedOnMacMessages)
    await expect(page.getByRole('button', { name: 'Try again' })).toBeVisible()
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

test('says that the location is not found in a browser without geolocation', async ({ page }) => {
  await page.addInitScript(() => {
    Object.defineProperty(navigator, 'geolocation', { value: undefined })
  })
  await openPage(page, { pharmacies })

  await expectLocationMessages(page, 'location-missing', notFoundMessages)
  await expect(page.getByRole('button', { name: 'Try again' })).toBeVisible()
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
    await page.evaluate(() => {
      // A reload would clear this mark.
      document.documentElement.dataset.sameDocument = 'true'
    })
    await page.getByRole('button', { name: 'Try again' }).click()
    await attachScreen(page, 'file-loaded')

    await expect(page.getByRole('listitem')).toHaveCount(1)
    await expect(page.locator('html')).toHaveAttribute('data-same-document', 'true')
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
