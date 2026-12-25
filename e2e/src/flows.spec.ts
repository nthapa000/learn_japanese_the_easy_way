// the six ways through the app that must never break, on a phone and on a laptop
import { expect, test, type Page } from '@playwright/test'
import { atUnit } from './seed.ts'
import { walk } from './walk.ts'

const SIZES = { phone: { width: 360, height: 760 }, laptop: { width: 1280, height: 800 } }
const END = /Lesson done|Nearly there/

const home = (page: Page) => page.getByRole('heading', { name: 'Learn Japanese' })
const bar = (page: Page) => page.getByRole('progressbar')
const wide = (page: Page) => page.evaluate(() => document.documentElement.scrollWidth - innerWidth)

for (const [size, viewport] of Object.entries(SIZES))
  test.describe(size, () => {
    test.use({ viewport })
    // a whole lesson or scene takes a while on a small machine
    test.slow()

    test.describe('somebody new', () => {
      test.use({ storageState: { cookies: [], origins: [] } })
      test('from the first visit through the first lesson', async ({ page }) => {
        const bad: string[] = []
        page.on('pageerror', (e) => bad.push(e.message))
        await page.goto('/')
        for (const name of [
          'あ',
          'Continue',
          'Hindi and English',
          '10 minutes',
          'Software team',
          'No, start at the beginning',
        ])
          await page.getByRole('button', { name, exact: true }).click()
        await expect(bar(page)).toBeVisible()
        expect(await wide(page)).toBeLessThanOrEqual(0)
        await walk(page, END)
        await page.getByRole('link', { name: 'Continue' }).click()
        await expect(home(page)).toBeVisible()
        expect(bad).toEqual([])
      })
    })

    test('wrong answers show the answer and the lesson still ends', async ({ page }) => {
      let shown = 0
      await page.goto('/lesson/u01l01')
      await walk(page, END, async () => void (shown += await page.getByText('Here is the answer').count()))
      expect(shown).toBeGreaterThan(0)
      await expect(page.getByText(/right on the first try/)).toBeVisible()
    })

    test.describe('no network', () => {
      test.use({ serviceWorkers: 'allow' })
      test('a lesson is done from start to end offline', async ({ page, context }) => {
        await page.goto('/')
        await page.waitForFunction(() => !!navigator.serviceWorker.controller)
        await page.goto('/lesson/u01l01')
        await expect(bar(page)).toBeVisible()
        await context.setOffline(true)
        await page.reload()
        await walk(page, END)
        await page.getByRole('link', { name: 'Continue' }).click()
        await expect(home(page)).toBeVisible()
      })
    })

    test('a lesson left in the middle goes on where it was', async ({ page }) => {
      await page.goto('/lesson/u01l01')
      await page.getByRole('button', { name: 'Continue' }).click()
      await expect(bar(page)).toHaveAttribute('aria-valuenow', '1')
      const at = await bar(page).getAttribute('aria-valuenow')
      const ask = await page.getByRole('heading', { level: 1 }).textContent()
      await page.getByRole('link', { name: 'Leave the lesson' }).click()
      await page.getByRole('link', { name: 'Continue' }).click()
      await expect(bar(page)).toHaveAttribute('aria-valuenow', at!)
      await expect(page.getByRole('heading', { level: 1 })).toHaveText(ask!)
    })

    test('a conversation is played from the home page to the curtain', async ({ page }) => {
      await page.addInitScript(() =>
        Object.assign(window, { SpeechRecognition: undefined, webkitSpeechRecognition: undefined }),
      )
      await atUnit(page, 10)
      await page.goto('/')
      await page.getByRole('link', { name: 'Conversations' }).click()
      await page.getByRole('button', { name: 'Software team' }).click()
      await page.getByRole('link', { name: /First day on the team/ }).click()
      await expect(page.locator('footer .btn-main')).toBeVisible()
      expect(await wide(page)).toBeLessThanOrEqual(0)
      const done = page.getByRole('heading', { name: /You got there|A clean run/ })
      const main = page.locator('footer .btn-main')
      const opt = page.locator('main [data-opt]:enabled:not([aria-pressed="true"])').first()
      const tile = page.locator('[data-row="bank"] button:enabled').first()
      for (let i = 0; i < 400 && !(await done.isVisible()); i++) {
        await done.or(main.first()).or(page.locator('main [data-opt]')).first().waitFor()
        if (await done.isVisible()) break
        if (await opt.isVisible()) await opt.click()
        else if (await tile.isVisible()) await tile.click()
        else await main.click()
      }
      await expect(page.getByText(/Play it again on/)).toBeVisible()
    })

    test('yesterday’s lesson is reviewed until the day is done', async ({ page }) => {
      await page.clock.setFixedTime(new Date('2026-01-10T10:00:00Z'))
      await page.goto('/lesson/u01l01')
      await walk(page, END)
      // home by the link, so the lesson is saved before anything reloads
      await page.getByRole('link', { name: 'Continue' }).click()
      await home(page).waitFor()
      await page.clock.setFixedTime(new Date('2026-01-12T10:00:00Z'))
      await page.reload()
      await page.getByRole('link', { name: /^Review \d+ cards?$/ }).click()
      await expect(bar(page)).toBeVisible()
      expect(await wide(page)).toBeLessThanOrEqual(0)
      await walk(page, /You are done for today/)
      await page.getByRole('link', { name: 'Go home' }).click()
      await expect(page.getByRole('link', { name: 'Conversations' })).toBeVisible()
      await expect(page.getByRole('link', { name: /^Review \d/ })).toHaveCount(0)
    })
  })
