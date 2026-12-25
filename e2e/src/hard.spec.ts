import AxeBuilder from '@axe-core/playwright'
import { expect, test, type Page } from '@playwright/test'

// two words put in reviews a few days ago, so no lesson has to be played first
async function withCards(page: Page) {
  await page.goto('/scenes')
  await page.getByRole('searchbox').waitFor()
  await page.evaluate(async () => {
    const { v } = await (await fetch('/c/index.json')).json()
    const at = new Date(Date.now() - 3 * 864e5).toISOString()
    await new Promise<void>((done) => {
      const open = indexedDB.open('n5')
      open.onsuccess = () => {
        const tx = open.result.transaction('evs', 'readwrite')
        for (const item of ['v0001', 'v0002'])
          tx.objectStore('evs').put({
            id: item,
            dev: 'e2e',
            kind: 'setting',
            item,
            data: { add: true, u: 1 },
            at,
            day: at.slice(0, 10),
            cv: v,
          })
        tx.oncomplete = () => {
          open.result.close()
          done()
        }
      }
    })
  })
  await page.goto('/review')
  await expect(page.getByRole('progressbar', { name: 'Review progress' })).toBeVisible()
}

// the marks in the log, in order
const marks = (page: Page) =>
  page.evaluate(
    () =>
      new Promise<boolean[]>((done) => {
        const open = indexedDB.open('n5')
        open.onsuccess = () => {
          const get = open.result.transaction('evs').objectStore('evs').getAll()
          get.onsuccess = () => {
            open.result.close()
            const evs = get.result as { at: string; data: { hard?: boolean } }[]
            evs.sort((a, b) => a.at.localeCompare(b.at))
            done(evs.flatMap((e) => (typeof e.data.hard === 'boolean' ? [e.data.hard] : [])))
          }
        }
      }),
  )

const hard = (page: Page) => page.getByRole('switch', { name: 'This one is hard' })
const note = (page: Page) => page.getByText('It comes back more often for a month.')

test('a card marked as hard stays marked, is not answered, and can be unmarked', async ({ page }) => {
  await withCards(page)
  const bar = page.getByRole('progressbar')
  await expect(hard(page)).not.toBeChecked()
  await hard(page).click()
  await expect(hard(page)).toBeChecked()
  await expect(note(page)).toBeVisible()
  await expect(bar).toHaveAttribute('aria-valuenow', '0')
  await expect.poll(() => marks(page)).toEqual([true])

  await page.reload()
  await expect(hard(page)).toBeChecked()
  await hard(page).click()
  await expect(note(page)).toHaveCount(0)
  await expect.poll(() => marks(page)).toEqual([true, false])

  // it can also be marked after a miss
  await page
    .locator('main button[aria-pressed]')
    .filter({ hasNotText: /good morning|hello/ })
    .first()
    .click()
  await page.getByRole('button', { name: 'Check' }).click()
  await hard(page).click()
  await expect(hard(page)).toBeChecked()
  await expect.poll(() => marks(page)).toEqual([true, false, true])
})

test('the next card starts unmarked', async ({ page }) => {
  await withCards(page)
  await hard(page).click()
  await page.getByRole('button', { name: 'Skip today' }).click()
  await expect(page.getByRole('progressbar')).toHaveAttribute('aria-valuenow', '1')
  await expect(hard(page)).not.toBeChecked()
  await expect(note(page)).toHaveCount(0)
})

test('undo from the end screen keeps the mark on the switch', async ({ page }) => {
  await withCards(page)
  await hard(page).click()
  await page.getByRole('button', { name: 'Skip today' }).click()
  await expect(page.getByRole('progressbar')).toHaveAttribute('aria-valuenow', '1')
  await hard(page).click()
  await page.locator('main button[aria-pressed]:enabled').first().click()
  await page.getByRole('button', { name: 'Check' }).click()
  // a miss comes back, so answer on until the end screen
  const undo = page.getByRole('button', { name: 'Undo last answer' })
  const go = page.getByRole('button', { name: 'Continue' })
  const end = page.getByRole('link', { name: 'Go home' })
  for (let i = 0; i < 12 && !(await end.isVisible()); i++) {
    if (await go.isVisible()) await go.click({ timeout: 700 }).catch(() => {})
    else if (await page.getByRole('button', { name: 'Check' }).isVisible()) {
      await page.locator('main button[aria-pressed]:enabled').first().click()
      await page.getByRole('button', { name: 'Check' }).click()
    }
    await page.waitForTimeout(300)
  }
  await expect(end).toBeVisible()
  await undo.click()
  await expect(hard(page)).toBeChecked()
})

test('the marked card has no accessibility faults and fits, in dark, light and at 200% text', async ({ page }) => {
  await withCards(page)
  await hard(page).click()
  await expect(note(page)).toBeVisible()
  for (const theme of ['dark', 'light'] as const)
    for (const size of ['', '200%']) {
      await page.emulateMedia({ reducedMotion: 'reduce', colorScheme: theme })
      await page.evaluate((s) => (document.documentElement.style.fontSize = s), size)
      await hard(page).scrollIntoViewIfNeeded()
      expect((await new AxeBuilder({ page }).analyze()).violations).toEqual([])
      expect(await page.evaluate(() => document.documentElement.scrollWidth)).toBeLessThanOrEqual(360)
      if (process.env.SHOTS)
        await page.screenshot({ path: `${process.env.SHOTS}/w48-hard-${theme}${size && '-200'}.png` })
    }
})
