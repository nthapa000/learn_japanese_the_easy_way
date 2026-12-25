// all the sound of the course, saved on request
import AxeBuilder from '@axe-core/playwright'
import { expect, test, type Page } from '@playwright/test'

const saved = (page: Page, path: string) =>
  page.evaluate(async (u) => !!(await (await caches.open('sound')).match(u)), path)
const button = (page: Page) => page.getByRole('button', { name: /^Save all sound, about \d+ MB$/ })

test('every unit, scene and listening paper is saved, and the screen says so', async ({ page }) => {
  test.slow()
  await page.goto('/settings')
  await button(page).click()
  await expect(page.getByRole('status').filter({ hasText: 'All the sound is saved' })).toBeVisible({ timeout: 150_000 })
  // the last unit with words, the last scene set and a mock listening paper
  for (const path of ['/a/ja/v0744.mp3', '/a/ja/c_s01-q.mp3', '/a/ja/x2_44-s.mp3', '/a/fx/right.mp3'])
    expect(await saved(page, path), path).toBe(true)
  expect((await new AxeBuilder({ page }).analyze()).violations).toEqual([])
  await page.screenshot({ path: '../docs/progress/img/download.png' })
})

test('an old recording that could not be replaced is not called saved', async ({ page }) => {
  test.slow()
  await page.goto('/settings')
  await page.evaluate(async () => {
    const old = new Response(new Blob(['x']), { headers: { 'content-type': 'audio/mpeg', 'x-v': 'old' } })
    await (await caches.open('sound')).put('/a/ja/v0744.mp3', old)
  })
  await page.route('**/a/ja/v0744.mp3*', (r) => r.fulfill({ status: 503 }))
  await button(page).click()
  await expect(page.getByRole('status').filter({ hasText: 'did not save' })).toBeVisible({ timeout: 150_000 })
})

test('a lost network is said, and it can be tried again', async ({ page }) => {
  await page.route('**/a/**', (r) => r.abort())
  await page.goto('/settings')
  await button(page).click()
  await expect(page.getByRole('status').filter({ hasText: 'did not save' })).toBeVisible()
  await expect(button(page)).toBeEnabled()
  await page.emulateMedia({ colorScheme: 'dark' })
  await page.evaluate(() => (document.documentElement.style.fontSize = '200%'))
  expect(await page.evaluate(() => document.documentElement.scrollWidth)).toBeLessThanOrEqual(360)
})
