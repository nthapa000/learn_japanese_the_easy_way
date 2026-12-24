// change the form, and find the star
import { expect, test } from '@playwright/test'
import AxeBuilder from '@axe-core/playwright'
import { walk } from './walk.ts'

test('find the star: four blanks, one starred, and the lesson can be finished', async ({ page }) => {
  test.slow()
  await page.setViewportSize({ width: 360, height: 640 })
  await page.goto('/lesson/u34l02')
  await expect(page.locator('[data-blank]')).toHaveCount(4)
  await expect(page.getByLabel('star', { exact: true })).toBeVisible()
  expect((await new AxeBuilder({ page }).analyze()).violations).toEqual([])
  // a number key puts that piece on the star
  await page.keyboard.press('1')
  await expect(page.getByLabel('star', { exact: true })).toHaveCount(0)
  await page.evaluate(() => (document.documentElement.style.fontSize = '200%'))
  expect(await page.evaluate(() => document.documentElement.scrollWidth)).toBeLessThanOrEqual(360)
  await page.evaluate(() => (document.documentElement.style.fontSize = ''))
  await walk(page, /Lesson done|Nearly there/)
  await expect(page.getByText(/of 4 right/)).toBeVisible()
})

test('a grammar lesson asks to change the form, and shows the answer after two misses', async ({ page }) => {
  test.slow()
  await page.goto('/lesson/u21l01')
  const form = page.getByRole('heading', { name: /^Change to the/ })
  const seen = new Error('seen')
  await walk(page, /Lesson done|Nearly there/, async () => {
    if (await form.isVisible()) throw seen
  }).catch((e: unknown) => {
    if (e !== seen) throw e
  })
  await expect(form).toBeVisible()
  const box = page.getByRole('textbox')
  const check = page.getByRole('button', { name: 'Check' })
  await box.fill('x')
  await check.click()
  await box.fill('xx')
  await check.click()
  await expect(page.locator('footer [aria-live]')).toContainText(/て|で/)
})
