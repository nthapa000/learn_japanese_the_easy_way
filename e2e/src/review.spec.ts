import AxeBuilder from '@axe-core/playwright'
import { expect, test, type Page } from '@playwright/test'
import { solve } from './pairs.ts'

test.use({ viewport: { width: 360, height: 760 } })

// answers by trying, until the heading is seen
async function walk(page: Page, end: RegExp) {
  const go = page.getByRole('button', { name: /^(Check|Continue|Skip writing)$/ })
  const bank = page.getByRole('group', { name: 'Words to use' }).getByRole('button')
  for (let i = 0; i < 300; i++) {
    if (await page.getByRole('heading', { name: end }).isVisible()) return
    if ((await go.textContent()) === 'Check') {
      const box = page.getByRole('textbox')
      if (await box.isVisible()) await box.fill(`x${i}`)
      else if (await bank.count()) await bank.first().click()
      else await page.locator('main button[aria-pressed]:enabled').first().click()
    }
    if (await page.getByRole('group', { name: 'Meanings' }).isVisible()) await solve(page)
    await go.click()
  }
  throw new Error('it did not end')
}

// a lesson on one day, its reviews two days later
async function withReviews(page: Page) {
  await page.clock.setFixedTime(new Date('2026-01-10T10:00:00Z'))
  await page.goto('/lesson/u01l01')
  await walk(page, /Lesson done|Nearly there/)
  // home by the link, so the lesson is saved before anything reloads
  await page.getByRole('link', { name: 'Continue' }).click()
  await page.getByRole('heading', { name: 'Learn Japanese' }).waitFor()
  await page.clock.setFixedTime(new Date('2026-01-12T10:00:00Z'))
  await page.reload()
  await page.getByRole('link', { name: /^Review \d+ cards?$/ }).click()
  await expect(page.getByRole('progressbar', { name: 'Review progress' })).toBeVisible()
}

test('due cards are reviewed until the day is done', async ({ page }) => {
  await withReviews(page)
  await walk(page, /You are done for today/)
  await page.getByRole('link', { name: 'Go home' }).click()
  await expect(page.getByRole('link', { name: /^Review \d/ })).toHaveCount(0)
})

test('an answer can be undone, and a card skipped', async ({ page }) => {
  await withReviews(page)
  const bar = page.getByRole('progressbar')
  await page.getByRole('button', { name: 'Skip today' }).click()
  await expect(bar).toHaveAttribute('aria-valuenow', '1')
  const first = page.locator('main button[aria-pressed]:enabled').first()
  const box = page.getByRole('textbox')
  if (await box.isVisible()) await box.fill('x')
  else await first.click()
  await page.getByRole('button', { name: 'Check' }).click()
  await page.getByRole('button', { name: 'Undo last answer' }).click()
  await expect(page.getByRole('button', { name: 'Undo last answer' })).toHaveCount(0)
  await expect(page.getByRole('button', { name: 'Check' })).toBeDisabled()
})

test('the review screen has no accessibility faults and fits', async ({ page }) => {
  await page.emulateMedia({ reducedMotion: 'reduce', colorScheme: 'dark' })
  await withReviews(page)
  expect((await new AxeBuilder({ page }).analyze()).violations).toEqual([])
  expect(await page.evaluate(() => document.documentElement.scrollWidth)).toBeLessThanOrEqual(360)
})

// the lines written by the learner that are not answers
const marks = (page: Page) =>
  page.evaluate(
    () =>
      new Promise<number>((done) => {
        const open = indexedDB.open('n5')
        open.onsuccess = () => {
          const get = open.result.transaction('evs').objectStore('evs').getAll()
          get.onsuccess = () => {
            open.result.close()
            done((get.result as { data: { known?: boolean } }[]).filter((e) => e.data.known).length)
          }
        }
      }),
  )

test('undo does not reach back past a skip', async ({ page }) => {
  await withReviews(page)
  const box = page.getByRole('textbox')
  if (await box.isVisible()) await box.fill('x')
  else await page.locator('main button[aria-pressed]:enabled').first().click()
  await page.getByRole('button', { name: 'Check' }).click()
  const undo = page.getByRole('button', { name: 'Undo last answer' })
  await expect(undo).toBeVisible()
  // finish this card, then leave the next one for today
  const skip = page.getByRole('button', { name: 'Skip today' })
  for (let i = 0; i < 6 && !(await skip.isVisible()); i++) {
    const go = page.getByRole('button', { name: /^(Check|Continue|Skip writing)$/ })
    if ((await go.textContent()) === 'Check') await page.locator('main button[aria-pressed]:enabled').first().click()
    if (await page.getByRole('group', { name: 'Meanings' }).isVisible()) await solve(page)
    await go.click()
  }
  await skip.click()
  await expect(undo).toHaveCount(0)
})

test('a double tap marks one item as known, and skipping all says the day is done', async ({ page }) => {
  await withReviews(page)
  const skip = page.getByRole('button', { name: 'Skip today' })
  const bar = page.getByRole('progressbar')
  // by the ninth card two cards in a row are the same height, so both taps land on a button
  for (let i = 0; i < 8; i++) await skip.click()
  await expect(bar).toHaveAttribute('aria-valuenow', '8')
  const know = page.getByRole('button', { name: 'I know this' })
  await expect(know).toBeEnabled()
  const b = (await know.boundingBox())!
  const [x, y] = [b.x + b.width / 2, b.y + b.height / 2]
  await page.mouse.click(x, y)
  await page.waitForTimeout(150)
  await page.mouse.click(x, y)
  await page.waitForTimeout(300)
  expect(await marks(page)).toBe(1)
  const end = page.getByRole('heading', { name: /for today|to review/ })
  for (let i = 0; i < 40 && !(await end.isVisible()); i++) await skip.click()
  await expect(page.getByRole('heading', { name: 'Nothing left for today' })).toBeVisible()
})
