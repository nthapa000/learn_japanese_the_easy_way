// the task that ends a unit
import AxeBuilder from '@axe-core/playwright'
import { expect, test, type Page } from '@playwright/test'

const narrow = () => document.documentElement.scrollWidth

// taps lines from the top until one is right, then goes on
async function solve(page: Page) {
  const done = page.getByRole('heading', { name: 'Task done' })
  const on = page.getByRole('button', { name: /^(Next|Finish)$/ })
  for (let n = 0; n < 60; n++) {
    await done.or(on).or(page.locator('[data-line]:enabled').first()).first().waitFor()
    if (await done.isVisible()) return
    if (await on.isVisible()) await on.click()
    else await page.locator('[data-line]:enabled').first().click()
  }
  throw new Error('the task never ended')
}

test('a wrong line says what it says and can be tried again', async ({ page }) => {
  await page.goto('/use/u01l06')
  await page.locator('[data-line="1"]').click()
  await expect(page.locator('[data-line="1"]')).toContainText('Not this one. It says:')
  await expect(page.locator('[data-line="1"]')).toBeDisabled()
  await expect(page.getByRole('button', { name: 'Next' })).toHaveCount(0)
  await page.locator('[data-line="0"]').click()
  await expect(page.getByRole('button', { name: 'Next' })).toBeFocused()
})

for (const [id, after, row] of [
  ['u01l06', 'u02l01', '1. First sounds'],
  ['u12l10', 'u13l01', '12. A normal day'],
] as const)
  test(`${id}: done, marked on Home, and fits a small screen`, async ({ page }) => {
    await page.goto(`/lesson/${id}`)
    await expect(page).toHaveURL(`/use/${id}`)
    await page.locator('[data-line]').first().waitFor()
    expect((await new AxeBuilder({ page }).analyze()).violations).toEqual([])
    if (id === 'u12l10') await page.screenshot({ path: '../docs/progress/img/use-it.png' })
    await page.emulateMedia({ colorScheme: 'dark' })
    await page.evaluate(() => (document.documentElement.style.fontSize = '200%'))
    expect(await page.evaluate(narrow)).toBeLessThanOrEqual(360)
    await solve(page)
    expect((await new AxeBuilder({ page }).analyze()).violations).toEqual([])
    expect(await page.evaluate(narrow)).toBeLessThanOrEqual(360)
    await expect(page.getByRole('link', { name: 'Continue' })).toHaveAttribute('href', `/lesson/${after}`)
    await page.getByRole('link', { name: 'Back to the course' }).click()
    const unit = page.locator('details', { has: page.locator('summary', { hasText: row }) })
    if (!(await unit.getAttribute('open').then((x) => x !== null))) await unit.locator('summary').click()
    await expect(unit.getByRole('link', { name: /Use it/ })).toContainText('Done')
  })
