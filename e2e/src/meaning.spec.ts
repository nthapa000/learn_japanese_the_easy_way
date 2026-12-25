// meaning in Hindi, English or both
import { expect, test } from '@playwright/test'
import { atUnit } from './seed.ts'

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
  await atUnit(page, 9)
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
  await atUnit(page, 9)
  await page.goto('/scene/c_s01')
  await expect(page.locator('footer .btn-main')).toBeVisible()
  await expect(page.locator('[lang="hi"]')).toHaveCount(0)
})

test.describe('no network', () => {
  test.use({ serviceWorkers: 'allow' })
  test('a scene line shows and speaks Hindi offline', async ({ page, context }) => {
    test.slow()
    // the scene is in reach from unit 9, so its sound is saved there
    await atUnit(page, 9)
    await page.goto('/')
    await page.waitForFunction(() => !!navigator.serviceWorker.controller)
    // the home page saves the sound of what is in reach
    // polled from here: waitForFunction takes the promise of an async check as a yes, and waits for nothing
    const kept = () => page.evaluate(async () => !!(await (await caches.open('sound')).match('/a/hi/c_s01-1.mp3')))
    await expect.poll(kept, { timeout: 60_000 }).toBe(true)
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

test('with Hindi alone, the answer is given in Hindi', async ({ page }) => {
  await page.goto('/settings')
  await page.getByRole('radio', { name: 'Hindi', exact: true }).check()
  await page.goto('/lesson/u01l01')
  const main = page.locator('footer .btn-main')
  const opt = page.locator('main button:has([lang="hi"])').first()
  const any = page.locator('main button[aria-pressed]:enabled').first()
  // questions with Japanese choices come first; they are answered until one is in Hindi
  for (let i = 0; i < 60 && !(await opt.isVisible()); i++) {
    await main.or(any).first().waitFor()
    if (await main.isEnabled()) await main.click({ timeout: 700 }).catch(() => {})
    else await any.click({ timeout: 700 }).catch(() => {})
  }
  await opt.click()
  await main.click()
  const sheet = page.locator('[data-waits]')
  await expect(sheet).toBeVisible()
  if (await sheet.getByText('Not quite').isVisible()) {
    await page.locator('main button:has([lang="hi"]):enabled').first().click()
    await main.click()
  }
  await expect(sheet.locator('[lang="hi"]')).toHaveText(HINDI)
})

test('after the first take, a line that is heard keeps its meaning back', async ({ page }) => {
  test.slow()
  await atUnit(page, 9)
  await page.goto('/scene/c_s01')
  const main = page.locator('footer .btn-main')
  const second = page.getByRole('heading', { name: /Take 2/ })
  const opt = page.locator('main [data-opt]:enabled:not([aria-pressed="true"])').first()
  for (let i = 0; i < 80 && !(await second.isVisible()); i++) {
    await main.or(opt).first().waitFor()
    if (await opt.isVisible()) await opt.click()
    else await main.click()
  }
  await expect(second).toBeVisible()
  await expect(page.locator('main [lang="ja"]').first()).toBeVisible()
  await expect(page.locator('main [lang="hi"]')).toHaveCount(0)
})
