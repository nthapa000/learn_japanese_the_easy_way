import AxeBuilder from '@axe-core/playwright'
import { expect, test, type Page } from '@playwright/test'
import { solve } from './pairs.ts'

// answers by trying until the sheet says Right, and stops there
async function rightSheet(page: Page, lesson: string, waits: boolean) {
  await page.goto(`/lesson/${lesson}`)
  const go = page.getByRole('button', { name: /^(Check|Continue|Skip writing)$/ })
  const sheet = page.locator('[data-waits]')
  for (let i = 0; i < 120; i++) {
    await go.waitFor()
    if (await sheet.filter({ hasText: 'Right' }).isVisible()) {
      // after a miss the sheet stays for "Why?", so it is not one that moves on
      const missed = await page.getByRole('button', { name: 'Why?' }).isVisible()
      if ((await sheet.getAttribute('data-waits')) === String(waits) && (waits || !missed)) return sheet
    }
    if (await page.getByRole('group', { name: 'Meanings' }).isVisible()) await solve(page)
    if ((await go.textContent()) !== 'Check') {
      // the sheet may move on by itself between the look and the tap
      await go.click({ timeout: 2000 }).catch(() => {})
      continue
    }
    const box = page.getByRole('textbox')
    if (await box.isVisible()) {
      const ja = page.locator('main [lang="ja"]:not([data-made])')
      await box.fill(((await ja.count()) && (await ja.first().textContent())) || `x${i}`)
    } else {
      const bank = page.getByRole('group', { name: 'Words to use' }).getByRole('button')
      const opts = (await bank.count()) ? bank : page.locator('main button[aria-pressed]:enabled')
      await opts.first().click()
    }
    await go.click()
  }
  throw new Error('no such sheet in this lesson')
}

test('a right answer with nothing to read moves on by itself', async ({ page }) => {
  test.slow()
  const sheet = await rightSheet(page, 'u09l01', false)
  await expect(sheet).toBeHidden({ timeout: 3000 })
})

test('a right answer with a memory aid waits to be read', async ({ page }) => {
  test.slow()
  const sheet = await rightSheet(page, 'u01l01', true)
  await page.waitForTimeout(2000)
  await expect(sheet).toContainText('Right')
})

// the first question that is typed
async function typed(page: Page) {
  await page.goto('/lesson/u01l01')
  const go = page.getByRole('button', { name: /^(Check|Continue|Skip writing)$/ })
  const box = page.getByRole('textbox')
  for (let i = 0; i < 120; i++) {
    await go.waitFor()
    if (await box.isVisible()) {
      // the area that is read aloud is there before it has anything to say
      await expect(page.locator('footer [aria-live]')).not.toHaveCSS('display', 'none')
      return box
    }
    if (await page.getByRole('group', { name: 'Meanings' }).isVisible()) await solve(page)
    if ((await go.textContent()) !== 'Check') {
      await go.click({ timeout: 2000 }).catch(() => {})
      continue
    }
    await page.locator('main button[aria-pressed]:enabled').first().click()
    await go.click()
  }
  throw new Error('nothing to type')
}

const disputes = (page: Page) =>
  page.evaluate(
    () =>
      new Promise<object[]>((done) => {
        indexedDB.open('n5').onsuccess = (e) => {
          const db = (e.target as IDBOpenDBRequest).result
          const q = db.transaction('evs').objectStore('evs').getAll()
          q.onsuccess = () =>
            done(
              q.result
                .filter((x: { data: { said?: string } }) => x.data.said)
                .map((x: { item?: string; skill?: string; data: { said: string; lesson?: string } }) => ({
                  said: x.data.said,
                  lesson: x.data.lesson,
                  item: !!x.item,
                  skill: !!x.skill,
                })),
            )
        }
      }),
  )

test('a miss stays, and the learner can say their answer should count', async ({ page }) => {
  test.slow()
  const box = await typed(page)
  await box.fill('zzz')
  await page.getByRole('button', { name: 'Check' }).click()
  await page.waitForTimeout(2000)
  await expect(page.getByText('Not quite')).toBeVisible()
  await page.getByRole('button', { name: 'My answer should count' }).click()
  await expect(page.getByText('Noted on this device')).toBeVisible()
  await expect.poll(() => disputes(page)).toEqual([{ said: 'zzz', lesson: 'u01l01', item: true, skill: true }])
  await expect(box).toBeFocused()
  // another try is another answer, and can be noted too
  await box.fill('qqq')
  await page.getByRole('button', { name: 'Check' }).click()
  await page.getByRole('button', { name: 'My answer should count' }).click()
  await expect.poll(async () => (await disputes(page)).length).toBe(2)
})

test.describe('large text, dark', () => {
  test.use({ viewport: { width: 360, height: 640 }, colorScheme: 'dark' })
  test('the sheet after a miss fits and passes axe', async ({ page }) => {
    test.slow()
    await page.emulateMedia({ reducedMotion: 'reduce' })
    const box = await typed(page)
    await box.fill('zzz')
    await page.getByRole('button', { name: 'Check' }).click()
    await page.evaluate(() => (document.documentElement.style.fontSize = '200%'))
    // after the second miss the sheet is at its tallest, and the question must still be seen
    await box.fill('qqq')
    await page.getByRole('button', { name: 'Check' }).click()
    await page.getByText('Here is the answer').waitFor()
    const room = await page.evaluate(() => innerHeight - document.querySelector('footer')!.clientHeight)
    expect(room).toBeGreaterThan(150)
    expect(await page.evaluate(() => document.documentElement.scrollWidth - innerWidth)).toBeLessThanOrEqual(0)
    expect((await new AxeBuilder({ page }).analyze()).violations).toEqual([])
  })
})
