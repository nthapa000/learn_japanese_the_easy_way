// "Why?" after a wrong answer, and the list of doubts
import AxeBuilder from '@axe-core/playwright'
import { expect, test, type Page } from '@playwright/test'
import { walk } from './walk.ts'

// the doubt marks in the log, in order
const lines = (page: Page) =>
  page.evaluate(
    () =>
      new Promise<boolean[]>((done) => {
        const open = indexedDB.open('n5')
        open.onsuccess = () => {
          const get = open.result.transaction('evs').objectStore('evs').getAll()
          get.onsuccess = () => {
            open.result.close()
            const evs = get.result as { at: string; data: { doubt?: boolean } }[]
            evs.sort((a, b) => a.at.localeCompare(b.at))
            done(evs.flatMap((e) => (typeof e.data.doubt === 'boolean' ? [e.data.doubt] : [])))
          }
        }
      }),
  )

async function fits(page: Page, name: string) {
  for (const theme of ['dark', 'light'] as const)
    for (const size of ['', '200%']) {
      await page.emulateMedia({ reducedMotion: 'reduce', colorScheme: theme })
      await page.evaluate((s) => (document.documentElement.style.fontSize = s), size)
      expect((await new AxeBuilder({ page }).analyze()).violations).toEqual([])
      expect(await page.evaluate(() => document.documentElement.scrollWidth)).toBeLessThanOrEqual(360)
      if (process.env.SHOTS)
        await page.screenshot({ path: `${process.env.SHOTS}/${name}-${theme}${size && '-200'}.png` })
    }
  await page.evaluate(() => (document.documentElement.style.fontSize = ''))
}

test('a wrong answer offers why, and a doubt is kept over a restart until cleared', async ({ page }) => {
  test.slow()
  await page.goto('/lesson/u01l01')
  const why = page.getByRole('button', { name: 'Why?' })
  const seen = new Error('seen')
  await walk(page, /Lesson done|Nearly there/, async () => {
    if (await why.isVisible()) throw seen
  }).catch((e: unknown) => {
    if (e !== seen) throw e
  })
  await fits(page, 'w47-offer')
  await why.click()
  const box = page.getByRole('dialog', { name: 'Why?' })
  await expect(box.locator('.card')).toBeVisible()
  await fits(page, 'w47-why')
  await box.getByRole('button', { name: 'Close' }).click()
  await expect(box).toBeHidden()

  const keep = page.getByRole('button', { name: 'Keep as a doubt' })
  await keep.click()
  await expect(page.getByRole('button', { name: 'Kept in My doubts' })).toBeFocused()
  await expect.poll(() => lines(page)).toEqual([true])

  await page.goto('/')
  await page.getByRole('link', { name: 'My doubts' }).click()
  const rows = page.locator('[data-doubt]')
  await expect(rows).toHaveCount(1)
  await page.reload()
  await expect(rows).toHaveCount(1)
  await page.getByRole('button', { name: /^Show the note/ }).click()
  await expect(rows.locator('.card')).toHaveCount(2)
  await fits(page, 'w47-doubts')

  await page.getByRole('button', { name: /^Clear/ }).click()
  await expect(rows).toHaveCount(0)
  await expect(page.getByText('Cleared.')).toBeFocused()
  await expect.poll(() => lines(page)).toEqual([true, false])
  await page.reload()
  await expect(page.getByText('No doubts kept.')).toBeVisible()
})

test('a miss in reviews offers the same two, and waits after a right second try', async ({ page }) => {
  // one word put in reviews a few days ago, so no lesson has to be played first
  await page.goto('/scenes')
  await page.getByRole('searchbox').waitFor()
  await page.evaluate(async () => {
    const { v } = await (await fetch('/c/index.json')).json()
    const at = new Date(Date.now() - 3 * 864e5).toISOString()
    await new Promise<void>((done) => {
      const open = indexedDB.open('n5')
      open.onsuccess = () => {
        const tx = open.result.transaction('evs', 'readwrite')
        const line = { id: 'seed', dev: 'e2e', kind: 'setting', item: 'v0001', data: { add: true, u: 1 } }
        tx.objectStore('evs').put({ ...line, at, day: at.slice(0, 10), cv: v })
        tx.oncomplete = () => {
          open.result.close()
          done()
        }
      }
    })
  })
  await page.goto('/review')
  const why = page.getByRole('button', { name: 'Why?' })
  const check = page.getByRole('button', { name: 'Check' })
  const opts = page.locator('main button[aria-pressed]:enabled')
  const right = { hasText: /good morning/ }
  await opts
    .filter({ hasNotText: /good morning/ })
    .first()
    .click()
  await check.click()
  // the note would give the answer away while there is a try left
  await expect(page.getByText('Try once more')).toBeVisible()
  await expect(why).toHaveCount(0)
  await opts.filter(right).click()
  await check.click()
  // longer than the wait before a right answer moves on
  await page.waitForTimeout(1500)
  await why.click()
  await expect(page.getByRole('dialog', { name: 'Why?' }).locator('.card')).toBeVisible()
  await page.keyboard.press('Escape')
  await page.getByRole('button', { name: 'Keep as a doubt' }).click()
  await expect.poll(() => lines(page)).toEqual([true])
})
