import { attachScreen, closedWeek, expect, openOnWednesday, openPage, pharmacyAt, test } from './fixture.ts'

test('shows whether each pharmacy is open', async ({ page }) => {
  const lunchBreak = [
    { opens: '09:00', closes: '11:30' },
    { opens: '12:30', closes: '17:00' },
  ]
  await openPage(page, {
    pharmacies: [
      pharmacyAt(1, { hours: openOnWednesday('09:00', '18:00') }),
      pharmacyAt(2, { hours: { ...closedWeek, wed: lunchBreak } }),
      pharmacyAt(3, { hours: closedWeek }),
      pharmacyAt(4, { hours: null }),
    ],
  })
  await attachScreen(page, 'open-closed-unknown')

  const entries = page.getByRole('listitem')
  await expect(entries.nth(0)).toContainText('Open now')
  await expect(entries.nth(0)).toContainText('Today 09:00–18:00')
  await expect(entries.nth(1)).toContainText('Closed now')
  await expect(entries.nth(1)).toContainText('Today 09:00–11:30, 12:30–17:00')
  await expect(entries.nth(2)).toContainText('Closed all day today')
  await expect(entries.nth(3)).toContainText('Hours unknown')
  await expect(entries.nth(3)).not.toContainText('Closed')
})

test('closes a pharmacy when its time comes', async ({ page }) => {
  await openPage(page, {
    now: '2026-12-30T13:59:00Z',
    pharmacies: [pharmacyAt(1, { hours: openOnWednesday('09:00', '16:00') })],
  })
  const entry = page.getByRole('listitem')
  await attachScreen(page, 'before-closing')
  const before = await entry.innerText()
  await page.clock.fastForward('01:00')
  await attachScreen(page, 'after-closing')

  expect(before).toContain('Open now')
  await expect(entry).toContainText('Closed now')
})

test('says that holiday hours may differ', async ({ page }) => {
  await openPage(page, { pharmacies: [pharmacyAt(1)] })
  await attachScreen(page, 'holiday-notice')

  await expect(page.getByText('Hours on public holidays may differ.')).toBeVisible()
})

test.describe('in New York', () => {
  test.use({ timezoneId: 'America/New_York' })

  test('uses Finnish time on a device in New York', async ({ page }) => {
    // Still Wednesday 17:30 in New York, but already Thursday 00:30 in Finland.
    await openPage(page, {
      now: '2026-12-30T22:30:00Z',
      pharmacies: [pharmacyAt(1, { hours: openOnWednesday('09:00', '18:00') })],
    })
    await attachScreen(page, 'finnish-time-in-new-york')

    await expect(page.getByRole('listitem')).toContainText('Closed all day today')
  })
})
