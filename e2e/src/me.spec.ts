import AxeBuilder from '@axe-core/playwright'
import { expect, test } from '@playwright/test'
import { atUnit } from './seed.ts'

test('each number on the progress page opens what it counts, in the dark at 200% text', async ({ page }) => {
  await page.emulateMedia({ colorScheme: 'dark', reducedMotion: 'reduce' })
  await atUnit(page, 2)
  await page.goto('/look/word/v0001')
  await page.getByRole('button', { name: 'Add to my reviews' }).click()
  await page.getByText('Added.').waitFor()
  await page.goto('/')
  await page.getByRole('link', { name: 'Progress' }).click()

  await page.getByText(/^Words: 0 of \d+/).click()
  await page.getByText('Still learning: 1').click()
  await expect(page.locator('a[href="/look/word/v0001"]')).toBeVisible()
  await page.getByText(/^Not started: \d+/).click()
  await page.getByRole('button', { name: /^Show more/ }).waitFor()
  await page.getByText('Words due this week: 1').click()
  await page.getByText('Tomorrow: 1').click()
  await page.getByText(/^Scenes learned by heart: 0 of 43/).click()

  const r = await new AxeBuilder({ page }).analyze()
  expect(r.violations.map((v) => v.id + ': ' + v.nodes.map((n) => n.target).join(' '))).toEqual([])
  await page.evaluate(() => (document.documentElement.style.fontSize = '200%'))
  expect(await page.evaluate(() => document.documentElement.scrollWidth - innerWidth)).toBeLessThanOrEqual(0)
})
