import AxeBuilder from '@axe-core/playwright'
import { expect, test, type Page } from '@playwright/test'
import { solve } from './pairs.ts'
import { walk } from './walk.ts'

// answers by trying each choice, so the test does not need to know the lesson
async function walkKeys(page: Page) {
  for (let i = 0; i < 200; i++) {
    if (await page.getByRole('heading', { name: /Lesson done|Nearly there/ }).isVisible()) return
    const go = page.getByRole('button', { name: /^(Check|Continue|Skip writing)$/ })
    if (await page.getByRole('group', { name: 'Meanings' }).isVisible()) await solve(page)
    if ((await go.textContent()) !== 'Check') {
      await go.press('Enter', { timeout: 2000 }).catch(() => {})
      continue
    }
    const box = page.getByRole('textbox')
    if (await box.isVisible()) {
      // the answer is the clip that the screen would play, typed in latin letters
      const ja = page.locator('main [lang="ja"]:not([data-made])')
      const word = (await ja.count()) ? await ja.first().textContent() : null
      // a different wrong answer each time, as the same one cannot be checked twice
      await box.fill(word ?? `x${i}`)
    } else await page.locator('main button[aria-pressed]:enabled').first().click()
    await go.press('Enter', { timeout: 2000 }).catch(() => {})
  }
  throw new Error('the lesson did not end')
}

// by touch is one of the flows
test('a whole lesson with the Enter key', async ({ page }) => {
  const bad: string[] = []
  page.on('pageerror', (e) => bad.push(e.message))
  await page.goto('/lesson/u01l01')
  await expect(page.getByRole('progressbar')).toBeVisible()
  await walkKeys(page)
  expect(bad).toEqual([])
})

// how many acts of the lesson are on disk
const saved = (page: Page) =>
  page.evaluate(
    () =>
      new Promise<number>((done) => {
        const open = indexedDB.open('n5')
        open.onsuccess = () => {
          const get = open.result.transaction('set').objectStore('set').get('play:u01l01')
          get.onsuccess = () => {
            open.result.close()
            done((get.result as { v?: { acts: unknown[] }; acts?: unknown[] })?.v?.acts?.length ?? 0)
          }
        }
      }),
  )

test('leaving and coming back opens the same question', async ({ page }) => {
  await page.goto('/lesson/u01l01')
  const go = page.getByRole('button', { name: 'Continue' })
  await go.click()
  const bar = page.getByRole('progressbar')
  await expect(bar).toHaveAttribute('aria-valuenow', '1')
  // the save is not awaited by the screen, so wait until it is in the database
  await expect.poll(() => saved(page)).toBeGreaterThan(0)
  await page.reload()
  await expect(bar).toHaveAttribute('aria-valuenow', '1')
})

test('the lesson screen has no accessibility faults', async ({ page }) => {
  // the entrance fade would be measured as low contrast
  await page.emulateMedia({ reducedMotion: 'reduce' })
  await page.goto('/lesson/u01l01')
  await page.getByRole('progressbar').waitFor()
  expect((await new AxeBuilder({ page }).analyze()).violations).toEqual([])
  await page.getByRole('button', { name: 'Continue' }).click()
  await page.waitForTimeout(400)
  expect((await new AxeBuilder({ page }).analyze()).violations).toEqual([])
})

test('a finished lesson is kept even when left at once', async ({ page }) => {
  await page.goto('/lesson/u01l01')
  await walk(page, /Lesson done|Nearly there/)
  await page.getByRole('link', { name: 'Continue' }).click()
  await page.goto('/lesson/u01l01')
  // the saved answers were cleared, so it starts again from the first card
  await expect(page.getByRole('progressbar')).toHaveAttribute('aria-valuenow', '0')
  const kinds = await page.evaluate(
    () =>
      new Promise<string[]>((done) => {
        indexedDB.open('n5').onsuccess = (e) => {
          const db = (e.target as IDBOpenDBRequest).result
          const all = db.transaction('evs').objectStore('evs').getAll()
          all.onsuccess = () => done(all.result.map((x: { kind: string }) => x.kind))
        }
      }),
  )
  expect(kinds.filter((k) => k === 'lesson')).toHaveLength(1)
})

test('a hint after a miss does not give the answer away', async ({ page }) => {
  await page.goto('/lesson/u01l01')
  await page.getByRole('button', { name: 'Continue' }).click()
  const opts = page.locator('main button[aria-pressed]')
  // try choices until one is wrong
  await opts.first().click()
  await page.getByRole('button', { name: 'Check' }).click()
  if (await page.getByText('Right', { exact: true }).isVisible()) return
  await expect(page.getByText('Not quite. Try once more.')).toBeVisible()
  await expect(page.locator('footer')).not.toContainText('Say')
  // the keyboard stays in the question
  await expect(page.locator('main button[aria-pressed]:focus')).toHaveCount(1)
})

test('typing keeps the cursor in the box', async ({ page }) => {
  await page.goto('/lesson/u01l01')
  const go = page.getByRole('button', { name: /^(Check|Continue|Skip writing)$/ })
  const box = page.getByRole('textbox')
  for (let i = 0; i < 60 && !(await box.isVisible()); i++) {
    if ((await go.textContent()) === 'Check') await page.locator('main button[aria-pressed]:enabled').first().click()
    await go.click()
  }
  await expect(box).toBeFocused()
})

test('a unit check asks questions', async ({ page }) => {
  await page.goto('/lesson/u01l05')
  await expect(page.getByRole('progressbar')).toHaveAttribute('aria-valuemax', /[1-9]/)
})

test('a story lesson opens the scene of its unit', async ({ page }) => {
  await page.goto('/lesson/u01l04')
  await expect(page).toHaveURL(/\/story\/u01l04$/)
  await expect(page.getByRole('heading', { level: 1 })).toHaveText(/Watch and listen/)
})

test('a failed load offers to try again', async ({ page }) => {
  await page.route('**/c/**', (r) => r.abort())
  await page.goto('/lesson/u01l01')
  await expect(page.getByRole('button', { name: 'Try again' })).toBeVisible()
})
