import AxeBuilder from '@axe-core/playwright'
import { expect, test, type Page } from '@playwright/test'
import { solve } from './pairs.ts'
import { walk } from './walk.ts'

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
const END = /Lesson done|Nearly there/

// one piece of finished work, some days ago
const worked = (page: Page, ago: number) =>
  page.evaluate(
    (ago) =>
      new Promise<void>((done) => {
        indexedDB.open('n5').onsuccess = (e) => {
          const db = (e.target as IDBOpenDBRequest).result
          const d = new Date(Date.now() - ago * 864e5)
          const two = (n: number) => String(n).padStart(2, '0')
          const day = `${d.getFullYear()}-${two(d.getMonth() + 1)}-${two(d.getDate())}`
          const tx = db.transaction('evs', 'readwrite')
          tx.objectStore('evs').add({
            id: `t${ago}`,
            dev: 't',
            cv: 't',
            at: d.toISOString(),
            day,
            kind: 'scene',
            data: {},
          })
          tx.oncomplete = () => {
            db.close()
            done()
          }
        }
      }),
    ago,
  )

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

// does the lesson, and keeps each answer the sheet gives away, so a second go can pass
async function play(page: Page, known: Map<string, string>) {
  const go = page.getByRole('button', { name: /^(Check|Continue|Skip writing)$/ })
  const done = page.getByRole('heading', { name: END })
  const sheet = page.locator('[data-waits]')
  const opts = page.locator('main button[aria-pressed]:enabled')
  const box = page.getByRole('textbox')
  for (let i = 0; i < 300; i++) {
    await done.or(go).first().waitFor()
    if (await done.isVisible()) return
    if (await page.getByRole('group', { name: 'Meanings' }).isVisible()) await solve(page)
    const soon = { timeout: 700 }
    if ((await go.textContent(soon).catch(() => null)) === 'Check') {
      // the question and its choices, which stay the same however late it comes round
      const key = (await page.locator('main').textContent())!.replace(/Not this one|Right answer/g, '')
      const want = known.get(key)
      // the screen may move on by itself between a look and a touch, so nothing waits long
      if (await box.isVisible()) await box.fill(want || `x${i}`, soon).catch(() => {})
      else
        await (want ? opts.filter({ hasText: want }) : opts)
          .first()
          .click(soon)
          .catch(() => {})
      if (!(await go.isEnabled(soon).catch(() => false))) continue
      await go.click(soon).catch(() => {})
      const text = await sheet.innerText(soon).catch(() => 'Not quite')
      if (!text.startsWith('Not quite')) {
        const right = page.locator('main button[aria-pressed]', { hasText: 'Right answer' })
        const said = (await right.count())
          ? await right.locator(':scope > span:not([aria-hidden]):not(.sr-only)').textContent()
          : await sheet.locator(':scope > div').textContent()
        if (said?.trim()) known.set(key, said.trim())
      }
    }
    if (await go.isEnabled(soon).catch(() => false)) await go.click(soon).catch(() => {})
  }
  throw new Error('it did not end')
}

test('a finished lesson sounds once, and a longer streak has its own moment', async ({ page }) => {
  test.setTimeout(240_000)
  const known = new Map<string, string>()
  await page.goto('/lesson/u01l01')
  await play(page, known)

  const again = async (ago?: number) => {
    await page.evaluate(() => indexedDB.deleteDatabase('n5'))
    await page.goto('/lesson/u01l01')
    await page.getByRole('progressbar').waitFor()
    if (ago) await worked(page, ago)
    await play(page, known)
    await expect(page.getByRole('heading', { name: 'Lesson done' })).toBeVisible()
  }
  await again()
  await expect(lantern(page, 'cheer')).toBeVisible()
  await expect.poll(async () => (await effects(page)).filter((e) => e === 'lesson').length).toBe(1)
  expect(await effects(page)).not.toContain('streak')

  // yesterday was counted and today is not, so this lesson adds a day
  await again(1)
  await expect(page.getByText('2 days in a row')).toBeVisible()
  await expect(lantern(page, 'streak')).toBeVisible()
  await expect.poll(async () => (await effects(page)).filter((e) => e === 'streak').length).toBe(1)
  expect(await effects(page)).not.toContain('lesson')
  if (process.env.SHOTS) await page.screenshot({ path: '../docs/progress/img/w32-streak.png' })
})

test('calm mode has no effects and nothing moves', async ({ page }) => {
  // a whole lesson by trial takes a while on a busy machine
  test.setTimeout(240_000)
  await page.emulateMedia({ reducedMotion: 'no-preference' })
  // what the calm switch in settings puts on the page
  await page.addInitScript(() =>
    document.addEventListener('DOMContentLoaded', () => document.documentElement.setAttribute('data-calm', '')),
  )
  await page.goto('/lesson/u01l01')
  await walk(page, END)
  expect(await effects(page)).toEqual([])
  const moves = await page
    .locator('main img.chochi')
    .evaluate((e) => getComputedStyle(e).animationDuration.replace(/[^\d.e-]/g, ''))
  expect(Number(moves)).toBeLessThan(0.001)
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
  if (process.env.SHOTS) await page.screenshot({ path: '../docs/progress/img/w32-read-200.png' })
})
