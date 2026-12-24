// meaning in Hindi, English or both
import { expect, test } from '@playwright/test'

const HINDI = /[ऀ-ॿ]/

test.describe('somebody new', () => {
  test.use({ storageState: { cookies: [], origins: [] } })
  test('is asked once which language to use', async ({ page }) => {
    await page.goto('/')
    for (const name of ['あ', 'Continue', 'Hindi', '10 minutes', 'Software team', 'No, start at the beginning'])
      await page.getByRole('button', { name, exact: true }).click()
    await page.goto('/settings')
    await expect(page.getByRole('radio', { name: 'Hindi', exact: true })).toBeChecked()
  })
})

test('the choice made in settings is used in a conversation, with sound', async ({ page }) => {
  await page.goto('/')
  await page.getByRole('link', { name: 'Settings' }).click()
  await page.getByRole('radio', { name: 'Hindi', exact: true }).check()
  await page.goto('/scene/c_s01')
  const line = page.locator('[lang="hi"]').first()
  await expect(line).toHaveText(HINDI)
  await expect(page.getByText(/Good morning/)).toHaveCount(0)
  const asked = page.waitForRequest(/\/a\/hi\/c_s01-\d+\.mp3/)
  await page.getByRole('button', { name: 'Play in Hindi' }).click()
  await asked
})

test('English alone shows no Hindi', async ({ page }) => {
  await page.goto('/settings')
  await page.getByRole('radio', { name: 'English', exact: true }).check()
  await page.goto('/scene/c_s01')
  await expect(page.locator('footer .btn-main')).toBeVisible()
  await expect(page.locator('[lang="hi"]')).toHaveCount(0)
})

test.describe('no network', () => {
  test.use({ serviceWorkers: 'allow' })
  test('a scene line shows and speaks Hindi offline', async ({ page, context }) => {
    test.slow()
    await page.goto('/')
    await page.waitForFunction(() => !!navigator.serviceWorker.controller)
    // the home page saves the sound of what is in reach
    await page.waitForFunction(async () => !!(await (await caches.open('sound')).match('/a/hi/c_s01-1.mp3')), null, {
      timeout: 60_000,
    })
    await context.setOffline(true)
    await page.goto('/scene/c_s01')
    await expect(page.locator('[lang="hi"]').first()).toHaveText(HINDI)
    const got = page.waitForResponse(/\/a\/hi\/c_s01-\d+\.mp3/)
    await page.getByRole('button', { name: 'Play in Hindi' }).click()
    expect((await got).ok()).toBe(true)
  })
})

test.describe('large text on a small phone', () => {
  test.use({ viewport: { width: 360, height: 740 } })
  for (const path of ['/settings', '/lesson/u09l01'])
    test(`${path} fits the width`, async ({ page }) => {
      await page.goto(path)
      await expect(page.getByRole('heading', { level: 1 })).toBeVisible()
      await page.evaluate(() => (document.documentElement.style.fontSize = '200%'))
      await expect
        .poll(() => page.evaluate(() => document.documentElement.scrollWidth - innerWidth))
        .toBeLessThanOrEqual(0)
    })
})
