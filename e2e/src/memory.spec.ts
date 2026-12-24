// writing from memory: offered after the guided rounds, one hint, then compared stroke by stroke
import { expect, test, type Page } from '@playwright/test'
import AxeBuilder from '@axe-core/playwright'
import { draw, drawGuide, finish, reach } from './pen.ts'

test.use({ viewport: { width: 360, height: 760 } })

async function memory(page: Page) {
  await reach(page)
  await finish(page, () => draw(page))
  await page.getByRole('button', { name: 'Trace again' }).click()
  await finish(page, () => draw(page))
  await page.getByRole('button', { name: 'Try with a faint guide' }).click()
  await finish(page, () => drawGuide(page))
  await page.getByRole('button', { name: 'Try it from memory' }).click()
}

test('no guide, one hint when asked, then a comparison', async ({ page }) => {
  test.slow()
  await memory(page)
  await expect(page.getByText('From memory')).toBeVisible()
  await expect(page.getByText(/, in (hiragana|katakana)$/)).toBeVisible()
  await expect(page.locator('[data-guide], [data-hint]')).toHaveCount(0)
  await expect(page.getByRole('button', { name: 'Watch how it is drawn' })).toHaveCount(0)
  // the guided rounds were enough to go on
  await expect(page.getByRole('button', { name: 'Continue' })).toBeEnabled()
  const hint = page.getByRole('button', { name: 'Show a hint' })
  await hint.click()
  await expect(page.locator('[data-hint]')).toHaveCount(1)
  await expect(hint).toHaveCount(0)
  await finish(page, () => draw(page, false, true))
  await expect(page.locator('[data-mine]').first()).toBeAttached()
  const which = page.getByText(/^Comparing stroke 1 of \d+/)
  await expect(which).toBeVisible()
  await page.getByRole('button', { name: 'Next stroke' }).click()
  await expect(page.getByText(/^Comparing stroke 2 of \d+/)).toBeVisible()
  expect((await new AxeBuilder({ page }).analyze()).violations).toEqual([])
  expect(await page.evaluate(() => document.documentElement.scrollWidth)).toBeLessThanOrEqual(360)
})
