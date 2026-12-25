// every screen: nothing serious for axe, and nothing wider than the phone.
// Each is looked at light and dark at normal text, and again at 200%
import { readFileSync } from 'node:fs'
import AxeBuilder from '@axe-core/playwright'
import { expect, test, type Page } from '@playwright/test'
import { atUnit } from './seed.ts'
import { walk } from './walk.ts'

test.use({ viewport: { width: 360, height: 760 } })
// nothing moves on by itself in the middle of a scan
test.beforeEach(({ page }) =>
  page.addInitScript(() => {
    localStorage.setItem('prefs', '{"calm":true}')
    Object.assign(window, { SpeechRecognition: undefined, webkitSpeechRecognition: undefined })
  }),
)

// what is looked at. Large text only loosens the contrast rule, so it is not checked twice:
// at 200% only the width and the boxes that now scroll can go wrong
const LOOKS = [
  { size: '', scheme: 'light' }, // every rule
  { size: '', scheme: 'dark', rules: ['color-contrast', 'link-in-text-block'] },
  { size: '200%', scheme: 'light', rules: ['scrollable-region-focusable'] },
] as const

async function scan(page: Page, what: string) {
  for (const l of LOOKS) {
    await page.evaluate((s) => (document.documentElement.style.fontSize = s), l.size)
    await page.emulateMedia({ colorScheme: l.scheme })
    const axe = new AxeBuilder({ page })
    if ('rules' in l) axe.withRules([...l.rules])
    const { violations } = await axe.analyze()
    const bad = violations
      .filter((v) => v.impact === 'serious' || v.impact === 'critical')
      .map((v) => `${v.id}: ${v.nodes.map((n) => n.target.join(' ') + ' ' + (n.any[0]?.message ?? '')).join(', ')}`)
    expect.soft(bad, `${what}, ${l.scheme} ${l.size}`).toEqual([])
    const over = await page.evaluate(() => document.documentElement.scrollWidth - innerWidth)
    expect.soft(over, `${what}, wider than the screen ${l.size}`).toBeLessThanOrEqual(0)
  }
  await page.evaluate(() => (document.documentElement.style.fontSize = ''))
}

const loaded = async (page: Page) => {
  await expect(page.getByRole('heading').first()).toBeVisible()
  await expect(page.getByText('Loading', { exact: true })).toHaveCount(0)
}

// plain screens: an address each
const PAGES = [
  '/review',
  '/scenes',
  '/search?q=ta',
  '/look/word/v0001',
  '/look/grammar/desu',
  '/forge',
  '/switchyard',
  '/konbini',
  '/doubts',
  '/me',
  '/settings',
  '/exam/1',
  '/about',
  '/parts',
  '/nowhere',
  '/lesson/nothing',
  '/scene/nothing',
  '/scene/c_s07',
  '/story/nothing',
  '/story/u12l08',
  '/use/u01l06',
  '/use/nothing',
]
// these have states to get to, and a test each below
const WALKED = ['/', '/start', '/lesson/u01l01', '/scene/c_s01', '/look/kanji/']

test('every route is looked at', () => {
  const routes = [...readFileSync('../app/src/router.tsx', 'utf8').matchAll(/path: '([^']+)'/g)].map((m) => m[1]!)
  const seen = [...PAGES, ...WALKED]
  for (const r of routes.filter((r) => r !== '*')) {
    const like = new RegExp(`^${r.replace(/:\w+/g, '[^/?]*')}(\\?|$)`)
    expect(
      seen.some((u) => like.test(u)),
      r,
    ).toBe(true)
  }
})

for (const url of PAGES)
  test(`axe: ${url}`, async ({ page }) => {
    await page.goto(url)
    await loaded(page)
    // folds hide their rows from the check until they are open
    for (const s of await page.locator('main > section > details > summary, main > details > summary').all())
      await s.click()
    await scan(page, url)
  })

test('axe: a screen that broke', async ({ page }) => {
  await page.route('**/assets/About-*.js', (r) => r.abort())
  await page.goto('/about')
  await expect(page.getByRole('alert')).toBeVisible()
  await scan(page, 'error')
})

test('axe: the map, a kanji and the word sheet', async ({ page }) => {
  test.slow()
  await atUnit(page, 31)
  await page.goto('/')
  await loaded(page)
  await scan(page, 'map')
  await page.goto('/scenes')
  await page.getByRole('searchbox').fill('zzzz')
  await scan(page, 'no scene found')
  const kanji = await page.evaluate(async () => {
    const ix = await (await fetch('/c/index.json')).json()
    for (const u of ix.units) {
      const f = await (await fetch(`/c/${ix.files[`unit-${u.n}`]}`)).json()
      if (f.kanji?.length) return f.kanji[0].id as string
    }
    return ''
  })
  await page.goto(`/look/kanji/${kanji}`)
  await loaded(page)
  await scan(page, 'kanji')
  await page.goto('/look/grammar/desu')
  await page.locator('main button.word').first().click()
  await expect(page.getByRole('dialog')).toBeVisible()
  await scan(page, 'word sheet')
})

test('axe: the first ten minutes', async ({ page }) => {
  await page.goto('/start')
  await page.getByRole('button', { name: 'い' }).click()
  await scan(page, 'wrong sign')
  await page.getByRole('button', { name: 'あ' }).click()
  await scan(page, 'right sign')
  await page.getByRole('button', { name: 'Continue' }).click()
  await page.getByRole('button', { name: 'English', exact: true }).click()
  await page.getByRole('button', { name: '10 minutes' }).click()
  await page.getByRole('button', { name: 'Daily life' }).click()
  await scan(page, 'kana question')
  await page.getByRole('button', { name: 'Yes, check me' }).click()
  await page.locator('[data-sign]').waitFor()
  await scan(page, 'kana check')
})

// one look for each kind of question and each thing said about an answer
for (const id of ['u01l01', 'u09l01'])
  test(`axe: lesson ${id}, every kind of step`, async ({ page }) => {
    test.slow()
    const seen = new Set<string>()
    await page.goto(`/lesson/${id}`)
    await walk(page, /Lesson done|Nearly there/, async () => {
      const kind = await page.evaluate(() => {
        const has = (q: string) => (document.querySelector(q) ? q : '')
        const said = document.querySelector('[data-waits] p')?.textContent
        const parts = ['[data-note]', 'svg[data-ch]', '[data-row]', 'main input', '[role="group"]', 'main ol']
        return [said, ...parts.map(has), !!document.querySelector('main button[aria-pressed]')].join()
      })
      if (seen.has(kind)) return
      seen.add(kind)
      await scan(page, kind)
    })
    await scan(page, 'summary')
  })

test('axe: a review with cards', async ({ page }) => {
  await atUnit(page, 9)
  await page.evaluate(
    () =>
      new Promise<void>((done) => {
        indexedDB.open('n5').onsuccess = (e) => {
          const t = (e.target as IDBOpenDBRequest).result.transaction('evs', 'readwrite')
          const at = '2026-01-01T10:00:00.000Z'
          const one = { dev: 'd', cv: '1', kind: 'review', item: 'v0001', skill: 'read', grade: 3, data: {} }
          t.objectStore('evs').add({ ...one, id: 'r', at, day: '2026-01-01' })
          t.oncomplete = () => done()
        }
      }),
  )
  await page.goto('/review')
  const opt = page.locator('main button[aria-pressed]').first()
  await opt.or(page.getByRole('textbox')).waitFor()
  await scan(page, 'review card')
  if (await opt.isVisible()) await opt.click()
  else await page.getByRole('textbox').fill('x')
  await page.getByRole('button', { name: 'Check' }).click()
  await scan(page, 'review answered')
})

test('axe: a scene, each kind of turn and the curtain', async ({ page }) => {
  test.slow()
  await atUnit(page, 31)
  await page.goto('/scene/c_s01')
  const done = page.getByRole('heading', { name: /You got there|A clean run/ })
  const main = page.locator('footer .btn-main')
  const seen = new Set<string>()
  for (let n = 0; n < 200; n++) {
    await done.or(main).or(page.locator('main [data-opt]')).first().waitFor()
    if (await done.isVisible()) break
    const opt = page.locator('main [data-opt]:enabled:not([aria-pressed="true"])').first()
    const tile = page.locator('[data-row="bank"] button:enabled').first()
    const kind = await page.evaluate(() =>
      [
        document.querySelector('h1')!.textContent,
        document.querySelector('[data-answers] [role="group"]')?.getAttribute('aria-label'),
        // whether something has been said about an answer, not what
        !!document.querySelector('main > p[role="status"]')?.textContent,
      ].join(),
    )
    if (!seen.has(kind)) {
      seen.add(kind)
      await scan(page, kind)
    }
    if (await opt.isVisible()) await opt.click()
    else if (await tile.isVisible()) await tile.click()
    else await main.click()
  }
  await page.getByText('What this scene rests on').click()
  await scan(page, 'curtain')
})
