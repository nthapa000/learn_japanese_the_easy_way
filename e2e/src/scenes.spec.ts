import AxeBuilder from '@axe-core/playwright'
import { expect, test, type Page } from '@playwright/test'
import { atUnit } from './seed.ts'

// no test depends on whether a machine can recognise speech
test.beforeEach(async ({ page }) => {
  await page.addInitScript(() =>
    Object.assign(window, { SpeechRecognition: undefined, webkitSpeechRecognition: undefined }),
  )
})

// the robot player, run inside the page: a round trip for every touch would take CI minutes.
// It takes the first answer it may, so it is sometimes wrong
const robot = (page: Page) =>
  page.evaluate(async () => {
    const takes = new Set<string>()
    const end = Date.now() + 30_000
    while (Date.now() < end) {
      // let React draw
      await new Promise((r) => setTimeout(r))
      const h = document.querySelector('h1')?.textContent ?? ''
      if (/You got there|A clean run/.test(h)) return { takes: [...takes], end: document.body.innerText }
      if (/Take|Encore/.test(h)) takes.add(h.split('.')[0]!)
      const next = ['main [data-opt]:enabled:not([aria-pressed="true"])', '[data-row="bank"] button:enabled']
        .map((s) => document.querySelector<HTMLButtonElement>(s))
        .find(Boolean)
      ;(next ?? document.querySelector<HTMLButtonElement>('footer .btn-main:enabled'))?.click()
    }
    throw new Error(`the scene never ended: ${document.querySelector('h1')?.textContent}`)
  })

const PARTS = 4
for (let part = 0; part < PARTS; part++)
  test(`the robot player finishes the 43 scenes, part ${part + 1}`, async ({ page }) => {
    test.setTimeout(120_000)
    const bad: string[] = []
    page.on('pageerror', (e) => bad.push(e.message))
    await atUnit(page, 31)
    const ids = await page.evaluate(async () =>
      (await (await fetch('/c/index.json')).json()).scenes.map((s: { id: string }) => s.id),
    )
    expect(ids).toHaveLength(43)
    for (let i = part; i < ids.length; i += PARTS) {
      await page.goto(`/scene/${ids[i]}`)
      await page.locator('footer .btn-main').waitFor()
      const got = await robot(page)
      expect(got.takes, ids[i]).toEqual(['Take 1', 'Take 2', 'Take 3', 'Take 4', 'Encore'])
      expect(got.end, ids[i]).toContain('Play it again on')
    }
    expect(bad).toEqual([])
  })

test('a log that cannot be read is not shown as a shut scene', async ({ page }) => {
  await page.addInitScript(() => {
    for (const k of ['getAll', 'openCursor'] as const) {
      const real = IDBObjectStore.prototype[k] as (...a: unknown[]) => IDBRequest
      IDBObjectStore.prototype[k] = function (this: IDBObjectStore, ...a: unknown[]) {
        if (this.name === 'evs') throw new DOMException('broken', 'UnknownError')
        return real.apply(this, a)
      } as never
    }
  })
  await page.goto('/scene/c_s01')
  await expect(page.getByRole('heading', { name: 'The scene did not load' })).toBeVisible()
})

const wide = (page: Page) => page.evaluate(() => document.documentElement.scrollWidth - innerWidth)
const big = (page: Page) => page.evaluate(() => (document.documentElement.style.fontSize = '200%'))
const axe = async (page: Page) => (await new AxeBuilder({ page }).analyze()).violations
const item = (page: Page, title: string) => page.getByRole('listitem').filter({ hasText: title })

test('the list is in three sets, shows what is shut, and can be searched', async ({ page }) => {
  await page.goto('/scenes')
  await expect(page.getByRole('listitem')).toHaveCount(16)
  await expect(page.getByRole('listitem').getByRole('link')).toHaveCount(6)
  await expect(item(page, 'Meeting a new neighbour')).toContainText('Opens at unit 9')
  await page.getByRole('button', { name: 'Software team' }).click()
  await expect(page.getByRole('listitem')).toHaveCount(15)
  await page.getByRole('button', { name: 'Other jobs' }).click()
  await expect(page.getByRole('listitem')).toHaveCount(12)
  // search looks in every set
  await page.getByRole('searchbox').fill('konbini')
  await expect(page.getByRole('listitem')).toHaveCount(1)
  await expect(item(page, 'At the convenience store')).toContainText('Daily life')
  await expect(page.getByRole('status')).toHaveText('1 scene found')
  await page.getByRole('searchbox').fill('zzzz')
  await expect(page.getByRole('status')).toHaveText('No scene matches that.')
  await page.getByRole('searchbox').fill('')
  await expect(page.getByRole('listitem')).toHaveCount(12)
})

test('a shut scene says which unit opens it', async ({ page }) => {
  await page.goto('/scene/c_s01')
  await expect(page.getByRole('heading', { name: 'Opens at unit 9' })).toBeVisible()
  await page.getByRole('link', { name: 'All scenes' }).click()
  await expect(page.getByRole('searchbox')).toBeVisible()
})

test('a newcomer plays takes 1 and 2 of a survival scene, with romaji', async ({ page }) => {
  await page.goto('/scene/c_d02')
  await expect(page.getByText('sumimasen, ekiwa dokodesuka.')).toBeVisible()
  await page.getByRole('button', { name: 'Romaji' }).click()
  await expect(page.locator('[lang="ja-Latn"]')).toHaveCount(0)
  await page.getByRole('button', { name: 'Romaji' }).click()
  const got = await robot(page)
  expect(got.takes).toEqual(['Take 1', 'Take 2'])
  expect(got.end).toContain('Takes 3 and 4 open at unit 21.')
  expect(got.end).not.toContain('Play it again on')
  await page.getByRole('link', { name: 'All scenes' }).click()
  await expect(item(page, 'Which way to the station?')).toContainText('Played takes 1 and 2')
})

test('with romaji on in settings, a scene writes each line in latin letters once', async ({ page }) => {
  await page.addInitScript(() => localStorage.setItem('prefs', '{"romaji":true}'))
  await page.goto('/scene/c_d02')
  await expect(page.getByText('sumimasen, ekiwa dokodesuka.')).toHaveCount(1)
  await expect(page.getByRole('button', { name: 'Romaji' })).toHaveCount(0)
})

test('with romaji on, the hint after a wrong line is in latin letters too', async ({ page }) => {
  await page.addInitScript(() => localStorage.setItem('prefs', '{"romaji":true}'))
  await page.goto('/scene/c_d02')
  const main = page.locator('footer .btn-main')
  const hint = page.getByText('They look puzzled.')
  const ask = page.getByRole('group', { name: 'Answers' })
  const line = page.getByRole('group', { name: 'Your line' })
  const left = '[data-opt]:enabled:not([aria-pressed="true"])'
  for (let i = 0; i < 60 && !(await hint.isVisible()); i++) {
    await main.or(ask).or(line).first().waitFor()
    const opt = line.locator(left).or(ask.locator(left)).first()
    if (await opt.isVisible()) await opt.click()
    else await main.click()
  }
  await expect(hint).toHaveText(/starts with [^(]+ \([a-z', ]+\)/)
})

test('a scene at its unit has all four takes and no romaji', async ({ page }) => {
  await atUnit(page, 21)
  await page.goto('/scene/c_d02')
  await expect(page.locator('footer .btn-main')).toBeVisible()
  await expect(page.getByRole('button', { name: 'Romaji' })).toHaveCount(0)
  await expect(page.locator('[lang="ja-Latn"]')).toHaveCount(0)
})

test.describe('large text in the dark', () => {
  test.use({ viewport: { width: 360, height: 640 }, colorScheme: 'dark' })

  test('the list and a short scene fit and pass axe', async ({ page }) => {
    await page.goto('/scenes')
    await page.getByRole('searchbox').waitFor()
    await big(page)
    expect(await wide(page)).toBeLessThanOrEqual(0)
    expect(await axe(page)).toEqual([])
    await page.getByRole('link', { name: /Which way/ }).click()
    await page.locator('footer .btn-main').waitFor()
    expect(await wide(page)).toBeLessThanOrEqual(0)
    expect(await axe(page)).toEqual([])
    // on to the learner's first choice in take 2
    const opt = page.locator('main [data-opt]:enabled:not([aria-pressed="true"])').first()
    for (let i = 0; i < 40; i++) {
      await page.locator('footer .btn-main').or(opt).first().waitFor()
      const take = await page.getByRole('heading', { level: 1 }).innerText()
      if (take.includes('Take 2') && (await opt.isVisible())) break
      if (await opt.isVisible()) await opt.click()
      else await page.locator('footer .btn-main').click()
    }
    await expect(page.getByRole('group', { name: 'Your line' })).toBeVisible()
    expect(await wide(page)).toBeLessThanOrEqual(0)
    expect(await axe(page)).toEqual([])
  })

  test('a shut scene fits and passes axe', async ({ page }) => {
    await page.goto('/scene/c_s01')
    await page.getByRole('heading', { name: 'Opens at unit 9' }).waitFor()
    await big(page)
    expect(await wide(page)).toBeLessThanOrEqual(0)
    expect(await axe(page)).toEqual([])
  })
})
