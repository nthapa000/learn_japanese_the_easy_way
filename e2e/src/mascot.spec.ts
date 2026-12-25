import AxeBuilder from '@axe-core/playwright'
import { expect, test, type Page } from '@playwright/test'

// every clip the page tries to play is written down, so nothing has to be heard
test.beforeEach(async ({ page }) => {
  await page.addInitScript(() => {
    const w = window as unknown as { played: string[] }
    w.played = []
    HTMLMediaElement.prototype.play = function () {
      w.played.push(this.src)
      return Promise.resolve()
    }
  })
})

const effects = (page: Page) =>
  page.evaluate(() =>
    (window as unknown as { played: string[] }).played.flatMap((u) => u.match(/\/fx\/(\w+)/)?.[1] ?? []),
  )
const lantern = (page: Page, pose: string) => page.locator(`main img[src="/mascot/${pose}.svg"]`)

test('a new thing is read, and a miss makes the lantern sorry', async ({ page }) => {
  await page.goto('/lesson/u01l01')
  await expect(lantern(page, 'read')).toBeVisible()
  await page.getByRole('button', { name: 'Continue' }).click()
  await expect(lantern(page, 'read')).toBeHidden()
  const opts = page.locator('main button[aria-pressed]')
  const sheet = page.locator('[data-waits]')
  // the right choice moves with each question, so keep going until one misses
  for (let i = 0; i < 20; i++) {
    await page.getByRole('button', { name: /^(Check|Continue)$/ }).waitFor()
    if (!(await opts.first().isVisible())) break
    await opts.first().click()
    await page.getByRole('button', { name: 'Check' }).click()
    if (!(await sheet.filter({ hasText: 'Right' }).isVisible())) break
    await expect(sheet).toBeHidden({ timeout: 3000 })
  }
  await expect(lantern(page, 'oops')).toBeVisible()
  const heard = await effects(page)
  expect(heard).toContain('tap')
  expect(heard).toContain('wrong')
})

// a lesson done yesterday, nothing yet today, and one word from it long overdue
const seed = (page: Page) =>
  page.evaluate(
    () =>
      new Promise<void>((done) => {
        indexedDB.open('n5').onsuccess = (e) => {
          const db = (e.target as IDBOpenDBRequest).result
          const tx = db.transaction('evs', 'readwrite')
          // the app's day starts at 4 am, so a day and four hours back is always yesterday
          const old = new Date(Date.now() - 28 * 36e5)
          const two = (n: number) => String(n).padStart(2, '0')
          const day = `${old.getFullYear()}-${two(old.getMonth() + 1)}-${two(old.getDate())}`
          const line = { dev: 't', cv: 't', data: {} }
          tx.objectStore('evs').add({ ...line, id: 'a', kind: 'lesson', item: 'u01l01', at: old.toISOString(), day })
          tx.objectStore('evs').add({
            ...line,
            id: 'b',
            kind: 'review',
            item: 'v0001',
            skill: 'read',
            grade: 3,
            at: '2026-01-01T10:00:00.000Z',
            day: '2026-01-01',
          })
          tx.oncomplete = () => {
            db.close()
            done()
          }
        }
      }),
  )

test('a review that makes the streak longer has its own moment', async ({ page }) => {
  // the app makes its store first, so only lines are added
  await page.goto('/review')
  await page.getByRole('heading', { name: 'Nothing to review yet' }).waitFor()
  await seed(page)
  await page.reload()
  await page.locator('main button[aria-pressed]').first().click()
  await page.getByRole('button', { name: 'Check' }).click()
  // right or wrong, the card ends on Continue, and a miss comes round once more
  const done = page.getByRole('heading', { name: 'You are done for today' })
  const go = page.getByRole('button', { name: /^(Check|Continue)$/ })
  for (let i = 0; i < 6 && !(await done.isVisible()); i++) {
    const opt = page.locator('main button[aria-pressed]:enabled').first()
    if (await opt.isVisible()) await opt.click({ timeout: 700 }).catch(() => {})
    await go.click({ timeout: 700 }).catch(() => {})
  }
  await expect(page.getByText('2 days in a row')).toBeVisible()
  await expect(lantern(page, 'streak')).toBeVisible()
  await expect.poll(async () => (await effects(page)).filter((e) => e === 'streak').length).toBe(1)
})

test('calm mode has no effects and the lantern holds still', async ({ page }) => {
  await page.emulateMedia({ reducedMotion: 'no-preference' })
  await page.addInitScript(() => localStorage.setItem('prefs', '{"calm":true}'))
  await page.goto('/lesson/u01l01')
  await expect(lantern(page, 'read')).toBeVisible()
  const moves = await lantern(page, 'read').evaluate((e) => getComputedStyle(e).animationDuration)
  expect(parseFloat(moves)).toBeLessThan(0.001)
  await page.getByRole('button', { name: 'Continue' }).click()
  await page.locator('main button[aria-pressed]').first().click()
  await page.getByRole('button', { name: 'Check' }).click()
  await expect(page.locator('[data-waits]')).toBeVisible()
  expect(await effects(page)).toEqual([])
})

test('the lantern fits at 200% text in the dark, with no accessibility faults', async ({ page }) => {
  await page.emulateMedia({ colorScheme: 'dark', reducedMotion: 'reduce' })
  await page.goto('/lesson/u01l01')
  await expect(lantern(page, 'read')).toBeVisible()
  expect((await new AxeBuilder({ page }).analyze()).violations).toEqual([])
  await page.addStyleTag({ content: 'html { font-size: 200% }' })
  const wide = () => page.evaluate(() => document.documentElement.scrollWidth - innerWidth)
  expect(await wide()).toBeLessThanOrEqual(0)
  // the lantern makes room rather than breaking a word of the question
  const broken = await page.locator('main h1').evaluate((h) => {
    const t = h.firstChild!
    return [...t.textContent!.matchAll(/\S+/g)].filter((w) => {
      const r = document.createRange()
      r.setStart(t, w.index)
      r.setEnd(t, w.index + w[0].length)
      return r.getClientRects().length > 1
    }).length
  })
  expect(broken).toBe(0)
  if (process.env.SHOTS) await page.screenshot({ path: '../docs/progress/img/w32-mascot.png' })
})
