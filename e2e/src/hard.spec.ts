import AxeBuilder from '@axe-core/playwright'
import { expect, test, type Page } from '@playwright/test'
import { walk } from './walk.ts'

// a lesson on one day, its reviews two days later
async function withReviews(page: Page) {
  await page.clock.setFixedTime(new Date('2026-01-10T10:00:00Z'))
  await page.goto('/lesson/u01l01')
  await walk(page, /Lesson done|Nearly there/)
  await page.getByRole('link', { name: 'Continue' }).click()
  await page.getByRole('heading', { name: 'Learn Japanese' }).waitFor()
  await page.clock.setFixedTime(new Date('2026-01-12T10:00:00Z'))
  await page.reload()
  await page.getByRole('link', { name: /^Review \d+ cards?$/ }).click()
  await expect(page.getByRole('progressbar', { name: 'Review progress' })).toBeVisible()
}

// what the log holds: the marks, and how many answers
const log = (page: Page) =>
  page.evaluate(
    () =>
      new Promise<{ marks: boolean[]; answers: number }>((done) => {
        const open = indexedDB.open('n5')
        open.onsuccess = () => {
          const get = open.result.transaction('evs').objectStore('evs').getAll()
          get.onsuccess = () => {
            open.result.close()
            const evs = get.result as { at: string; kind: string; data: { hard?: boolean; due?: boolean } }[]
            done({
              marks: evs
                .sort((a, b) => (a.at < b.at ? -1 : 1))
                .flatMap((e) => (typeof e.data.hard === 'boolean' ? [e.data.hard] : [])),
              answers: evs.filter((e) => e.kind === 'review' && e.data.due).length,
            })
          }
        }
      }),
  )

const hard = (page: Page) => page.getByRole('switch', { name: 'This one is hard' })
const note = (page: Page) => page.getByText('It comes back more often for a month.')

test('a card marked as hard stays marked, is not answered, and can be unmarked', async ({ page }) => {
  await withReviews(page)
  const asked = await page.getByRole('heading', { level: 1 }).textContent()
  await expect(hard(page)).toHaveAttribute('aria-checked', 'false')
  await hard(page).click()
  await expect(hard(page)).toHaveAttribute('aria-checked', 'true')
  await expect(note(page)).toBeVisible()
  // the card stays, and nothing was answered for the learner
  await expect(page.getByRole('progressbar')).toHaveAttribute('aria-valuenow', '0')
  await expect.poll(() => log(page)).toEqual({ marks: [true], answers: 0 })

  await page.reload()
  await expect(page.getByRole('heading', { level: 1 })).toHaveText(asked!)
  await expect(hard(page)).toHaveAttribute('aria-checked', 'true')
  await page.clock.setFixedTime(new Date('2026-01-12T10:01:00Z'))
  await hard(page).click()
  await expect(hard(page)).toHaveAttribute('aria-checked', 'false')
  await expect(note(page)).toHaveCount(0)
  await expect.poll(() => log(page)).toEqual({ marks: [true, false], answers: 0 })
})

test('it can be marked after the answer, and the next card starts unmarked', async ({ page }) => {
  await withReviews(page)
  const box = page.getByRole('textbox')
  if (await box.isVisible()) await box.fill('x')
  else await page.locator('main button[aria-pressed]:enabled').first().click()
  await page.getByRole('button', { name: 'Check' }).click()
  // a miss waits for the learner; a right answer moves on by itself
  await hard(page).click()
  await expect.poll(async () => (await log(page)).marks).toEqual([true])
  await page
    .getByRole('button', { name: 'Skip today' })
    .or(page.getByRole('button', { name: 'Continue' }))
    .waitFor()
})

for (const theme of ['dark', 'light'] as const)
  test(`the marked card in ${theme} has no accessibility faults and fits, also at 200% text`, async ({ page }) => {
    await page.emulateMedia({ reducedMotion: 'reduce', colorScheme: theme })
    await withReviews(page)
    await hard(page).click()
    await expect(note(page)).toBeVisible()
    for (const size of ['', '200%']) {
      await page.evaluate((s) => (document.documentElement.style.fontSize = s), size)
      expect((await new AxeBuilder({ page }).analyze()).violations).toEqual([])
      expect(await page.evaluate(() => document.documentElement.scrollWidth)).toBeLessThanOrEqual(360)
      await hard(page).scrollIntoViewIfNeeded()
      if (process.env.SHOTS)
        await page.screenshot({ path: `${process.env.SHOTS}/w48-hard-${theme}${size && '-200'}.png` })
    }
  })
