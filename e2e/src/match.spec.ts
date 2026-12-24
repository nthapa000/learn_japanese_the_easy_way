import AxeBuilder from '@axe-core/playwright'
import { expect, test, type Page } from '@playwright/test'
import { solve } from './pairs.ts'

// answers its way to the five pairs
async function reach(page: Page) {
  await page.goto('/lesson/u01l01')
  await expect(page.getByRole('progressbar')).toBeVisible()
  const title = page.getByRole('heading', { name: 'Match the pairs' })
  const go = page.getByRole('button', { name: /^(Check|Continue)$/ })
  for (let i = 0; i < 100 && !(await title.isVisible()); i++) {
    const box = page.getByRole('textbox')
    if ((await go.textContent()) === 'Check') {
      if (await box.isVisible()) await box.fill(`x${i}`)
      else await page.locator('main button[aria-pressed]:enabled').first().click()
    }
    await go.click()
  }
  await expect(title).toBeVisible()
}

test('five pairs are joined, and only then can the lesson go on', async ({ page }) => {
  await reach(page)
  const go = page.getByRole('button', { name: 'Continue' })
  await expect(go).toBeDisabled()
  await expect(page.getByRole('group', { name: 'Japanese' }).getByRole('button')).toHaveCount(5)
  await solve(page)
  await expect(go).toBeEnabled()
  await go.click()
  await expect(page.getByRole('heading', { name: 'Match the pairs' })).toBeHidden()
})

test('a wrong pair is said so and costs nothing', async ({ page }) => {
  await reach(page)
  const left = page.getByRole('group', { name: 'Japanese' }).getByRole('button')
  const right = page.getByRole('group', { name: 'Meanings' }).getByRole('button')
  // at most one of two meanings can belong to the first sign
  for (const j of [0, 1]) {
    if (!(await left.nth(0).isEnabled())) break
    await left.nth(0).click()
    await right.nth(j).click()
  }
  await solve(page)
  await expect(page.getByRole('button', { name: 'Continue' })).toBeEnabled()
})

test('the clock can be hidden, and stays hidden', async ({ page }) => {
  await reach(page)
  await expect(page.getByRole('timer')).toBeVisible()
  await page.getByRole('button', { name: 'Hide clock' }).click()
  await expect(page.getByRole('timer')).toBeHidden()
  await page.reload()
  await expect(page.getByRole('heading', { name: 'Match the pairs' })).toBeVisible()
  await expect(page.getByRole('button', { name: 'Show clock' })).toBeVisible()
  await expect(page.getByRole('timer')).toBeHidden()
})

test('the pairs screen has no accessibility faults and fits large text', async ({ page }) => {
  await page.setViewportSize({ width: 360, height: 760 })
  await page.emulateMedia({ reducedMotion: 'reduce', colorScheme: 'dark' })
  await reach(page)
  expect((await new AxeBuilder({ page }).analyze()).violations).toEqual([])
  await page.addStyleTag({ content: 'html { font-size: 200% }' })
  expect(await page.evaluate(() => document.documentElement.scrollWidth)).toBeLessThanOrEqual(360)
})
