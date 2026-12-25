// the public pages: plain files that read without the app, as a search preview reads them
import { readFileSync } from 'node:fs'
import AxeBuilder from '@axe-core/playwright'
import { expect, test } from '@playwright/test'

const PAGES = ['/welcome', '/privacy', '/credits', '/sources', '/delete-account', '/kana', '/sample']
const meta = (html: string, name: string) =>
  new RegExp(`<meta (?:name|property)="${name}" content="([^"]*)"`).exec(html)?.[1]

test('each page has its own search preview, with no script', async ({ request }) => {
  const seen = new Set<string>()
  for (const url of PAGES) {
    const html = await (await request.get(url)).text()
    const title = /<title>([^<]+)<\/title>/.exec(html)?.[1]
    const about = meta(html, 'description')
    expect(html, url).not.toContain('<script')
    expect(html, url).toContain('<html lang="en">')
    expect(html.match(/<h1/g), url).toHaveLength(1)
    expect(about?.length, url).toBeGreaterThan(40)
    expect(about?.length, url).toBeLessThanOrEqual(160)
    expect(meta(html, 'og:title'), url).toBe(title)
    expect(meta(html, 'og:description'), url).toBe(about)
    for (const x of [title!, about!]) {
      expect(seen.has(x), `${url}: ${x}`).toBe(false)
      seen.add(x)
    }
  }
  const home = await (await request.get('/')).text()
  expect(meta(home, 'og:title')).toBeTruthy()
  expect(meta(home, 'og:description')).toBe(meta(home, 'description'))
})

test('every font, source and licence version is credited', async ({ page, request }) => {
  await page.goto('/credits')
  const main = page.locator('main')
  for (const name of ['yomitan-jlpt-vocab', 'kanji-data']) await expect(main).toContainText(name)
  await expect(main.locator('a[href="https://creativecommons.org/licenses/by-sa/3.0/"]')).toHaveCount(1)
  await expect(main.locator('a[href="https://creativecommons.org/licenses/by-sa/4.0/"]')).toHaveCount(1)
  await expect(main.getByRole('link', { name: 'Baloo 2 licence' })).toBeVisible()
  expect(await (await request.get('/fonts/OFL-Baloo2.txt')).text()).toContain('Baloo 2 Project Authors')
})

test('the credits are the ones the pack asks for', async ({ page }) => {
  await page.goto('/credits')
  const text = (await page.locator('main').innerText()).replace(/\s+/g, ' ')
  const bullets = (file: string, head: string) =>
    readFileSync(file, 'utf8')
      .split(head)[1]!
      .split('\n')
      .filter((l) => l.startsWith('- '))
      .map((l) => l.slice(2))
  const all = [
    ...bullets('../content/pack/CREDITS.md', '## Text for your About screen'),
    ...bullets('../CREDITS.md', 'Text for the About screen:'),
  ]
  expect(all.length).toBeGreaterThan(5)
  for (const l of all) expect(text).toContain(l)
})

test('the chart has the kana, and the scene its readings', async ({ page }) => {
  await page.goto('/kana')
  for (const k of ['あ', 'ん', 'ア', 'ぱ', 'きゃ'])
    await expect(page.getByRole('cell', { name: new RegExp(`^${k} `) })).toBeVisible()
  // を is in the last column, under お
  await expect(
    page
      .getByRole('row', { name: /^わ wa/ })
      .first()
      .locator('td')
      .nth(4),
  ).toContainText('を')
  await page.goto('/sample')
  await expect(page.locator('ruby').first()).toContainText('みな')
})

for (const url of PAGES)
  test(`fits and passes axe: ${url}`, async ({ page }) => {
    await page.goto(url)
    for (const [scheme, size] of [
      ['light', ''],
      ['dark', ''],
      ['light', '200%'],
      ['dark', '200%'],
    ] as const) {
      await page.emulateMedia({ colorScheme: scheme })
      await page.evaluate((s) => (document.documentElement.style.fontSize = s), size)
      const bad = (await new AxeBuilder({ page }).analyze()).violations.map((v) => v.id)
      expect.soft(bad, `${scheme} ${size}`).toEqual([])
      const over = await page.evaluate(() => document.documentElement.scrollWidth - innerWidth)
      expect.soft(over, `wider than the screen ${size}`).toBeLessThanOrEqual(0)
    }
  })

test('the app leads to them', async ({ page }) => {
  await page.goto('/settings')
  await page.getByRole('link', { name: 'Privacy' }).click()
  await expect(page.getByRole('heading', { level: 1, name: 'Privacy' })).toBeVisible()
})

test.describe('once the app is saved on the device', () => {
  test.use({ serviceWorkers: 'allow' })
  test('the pages are themselves, also offline', async ({ page, context }) => {
    await page.goto('/')
    await page.waitForFunction(() => !!navigator.serviceWorker.controller)
    await context.setOffline(true)
    await page.goto('/privacy')
    await expect(page.getByRole('heading', { level: 1, name: 'Privacy' })).toBeVisible()
    await page.goto('/fonts/OFL-KleeOne.txt').catch(() => {})
    await expect(page.locator('#root')).toHaveCount(0)
  })
})
