import AxeBuilder from '@axe-core/playwright'
import { expect, test, type Page } from '@playwright/test'

// answers by trying each choice, so the test does not need to know the lesson
async function walk(page: Page, key: boolean) {
  for (let i = 0; i < 200; i++) {
    if (await page.getByRole('heading', { name: /Lesson done|Nearly there/ }).isVisible()) return
    const go = page.getByRole('button', { name: /^(Check|Continue)$/ })
    if ((await go.textContent()) === 'Continue') {
      if (key) await go.press('Enter')
      else await go.click()
      continue
    }
    const box = page.getByRole('textbox')
    if (await box.isVisible()) {
      // the answer is the clip that the screen would play, typed in latin letters
      const ja = page.locator('main [lang="ja"]')
      const word = (await ja.count()) ? await ja.first().textContent() : null
      // a different wrong answer each time, as the same one cannot be checked twice
      await box.fill(word ?? `x${i}`)
    } else await page.locator('main button[aria-pressed]:enabled').first().click()
    if (key) await go.press('Enter')
    else await go.click()
  }
  throw new Error('the lesson did not end')
}

for (const key of [false, true])
  test(`a whole lesson ${key ? 'with the Enter key' : 'by touch'}`, async ({ page }) => {
    const bad: string[] = []
    page.on('pageerror', (e) => bad.push(e.message))
    await page.goto('/lesson/u01l01')
    await expect(page.getByRole('progressbar')).toBeVisible()
    await walk(page, key)
    expect(bad).toEqual([])
  })

test('leaving and coming back opens the same question', async ({ page }) => {
  await page.goto('/lesson/u01l01')
  const go = page.getByRole('button', { name: 'Continue' })
  await go.click()
  const bar = page.getByRole('progressbar')
  await expect(bar).toHaveAttribute('aria-valuenow', '1')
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
  await walk(page, false)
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
