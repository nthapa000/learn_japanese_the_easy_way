import { expect, test, type Page } from '@playwright/test'

// goes past the new items to the first question with choices
async function firstPick(page: Page) {
  await page.goto('/lesson/u01l01')
  const go = page.getByRole('button', { name: 'Continue' })
  const opts = page.locator('main button[aria-pressed]')
  await expect(page.getByRole('progressbar')).toBeVisible()
  while (!(await opts.count())) await go.click()
  return opts
}

test('number keys pick an option, and Enter checks it', async ({ page }) => {
  const opts = await firstPick(page)
  const order = await opts.allTextContents()
  await page.keyboard.press('2')
  await expect(opts.nth(1)).toHaveAttribute('aria-pressed', 'true')
  // a number past the last choice does nothing
  await page.keyboard.press('9')
  await expect(opts.nth(1)).toHaveAttribute('aria-pressed', 'true')
  await page.keyboard.press('Enter')
  await expect(page.getByRole('button', { name: /^(Check|Continue|Skip writing)$/ })).toBeVisible()
  await expect(page.locator('footer [aria-live]')).not.toBeEmpty()
  // the choices stay where they were
  expect(await opts.allTextContents()).toEqual(order.map((t) => expect.stringContaining(t.trim())))
})

test('a number with Control or Alt is left to the browser', async ({ page }) => {
  const opts = await firstPick(page)
  await page.keyboard.press('Control+2')
  await page.keyboard.press('Alt+2')
  await expect(opts.nth(1)).toHaveAttribute('aria-pressed', 'false')
})

test('pressing the number of the choice already picked still lets Enter check', async ({ page }) => {
  const opts = await firstPick(page)
  await opts.nth(1).click()
  await page.keyboard.press('2')
  await page.keyboard.press('Enter')
  await expect(page.locator('footer [aria-live]')).not.toBeEmpty()
})
