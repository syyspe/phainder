import {
  attachScreen,
  closedWeek,
  expect,
  openOnWednesday,
  openPage,
  pharmacyAt,
  test,
} from './fixture.ts'

const open = { hours: openOnWednesday('09:00', '18:00') }
const closed = { hours: closedWeek }
const leftOut = 'Left out of the 10 nearest because their hours are unknown'

test('shows only open pharmacies', async ({ page }) => {
  const closedOnes = [4, 5, 6, 7, 8, 9, 10].map((step) => pharmacyAt(step, closed))
  const unknownOnes = [2, 3, 11].map((step) => pharmacyAt(step))
  await openPage(page, {
    pharmacies: [pharmacyAt(1, open), ...unknownOnes, ...closedOnes, pharmacyAt(12, open)],
  })
  await attachScreen(page, 'filter-off')

  const filter = page.getByRole('checkbox', { name: 'Open now only' })
  await expect(filter).not.toBeChecked()
  await expect(page.getByText(leftOut)).toBeHidden()

  await filter.check()
  await attachScreen(page, 'filter-on')

  await expect(page.getByRole('listitem').getByRole('heading')).toHaveText([
    'Apteekki 1',
    'Apteekki 12',
  ])
  await expect(page.getByText(`${leftOut}: 2`)).toBeVisible()
})

test('says when none is open', async ({ page }) => {
  await openPage(page, { pharmacies: [pharmacyAt(1, closed), pharmacyAt(2, closed)] })
  await attachScreen(page, 'none-open-filter-off')

  const filter = page.getByRole('checkbox', { name: 'Open now only' })
  await expect(filter).not.toBeChecked()

  await filter.check()
  await attachScreen(page, 'none-open')

  await expect(page.getByText('No pharmacy with known hours is open now.')).toBeVisible()
  await expect(page.getByRole('listitem')).toHaveCount(0)
  await expect(page.getByText(leftOut)).toBeHidden()
})
