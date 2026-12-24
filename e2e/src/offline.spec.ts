import { expect, test, type Page } from '@playwright/test'

test.use({ serviceWorkers: 'allow' })

const controlled = (page: Page) => page.waitForFunction(() => !!navigator.serviceWorker.controller)
// how many sounds are saved on the device
const saved = (page: Page) =>
  page.evaluate(async () => {
    const full = (await caches.keys()).find((k) => k.startsWith('sound'))
    return full ? (await (await caches.open(full)).keys()).length : 0
  })

test('the unit and the next one work with the network off', async ({ page, context }) => {
  await page.goto('/')
  await controlled(page)
  await page.goto('/lesson/u01l01')
  await expect(page.getByRole('progressbar')).toBeVisible()
  // unit 1 and unit 2 hold this many clips or more
  await expect.poll(() => saved(page), { timeout: 30_000 }).toBeGreaterThan(30)
  let last = 0
  await expect.poll(async () => last === (last = await saved(page)), { intervals: [700] }).toBe(true)

  await context.setOffline(true)
  await page.reload()
  await expect(page.getByRole('progressbar')).toBeVisible()
  await page.goto('/lesson/u02l01')
  await expect(page.getByRole('progressbar')).toBeVisible()
  // an audio element asks for a part of the file, so that has to work too
  const clip = await page.evaluate(async () => {
    const full = (await caches.keys()).find((k) => k.startsWith('sound'))!
    const keys = await (await caches.open(full)).keys()
    const r = await fetch(keys.find((k) => k.url.includes('/ja/'))!.url, { headers: { range: 'bytes=0-99' } })
    return [r.status, r.headers.get('content-type')]
  })
  expect(clip).toEqual([206, 'audio/mpeg'])
  await page.goto('/review')
  await expect(page.getByRole('heading', { name: 'Nothing to review yet' })).toBeVisible()
})

test('the app can be installed', async ({ page }) => {
  await page.goto('/')
  const href = await page.locator('link[rel="manifest"]').getAttribute('href')
  const m = (await (await page.request.get(href!)).json()) as { display: string; icons: unknown[] }
  expect([m.display, m.icons.length]).toEqual(['standalone', 3])
})

test('every unit file is saved at install, so an update can never leave one missing', async ({ page, context }) => {
  await page.goto('/')
  await controlled(page)
  await context.setOffline(true)
  await page.goto('/lesson/u10l01')
  await expect(page.getByRole('progressbar')).toBeVisible()
})

test('the home screen saves sound without a lesson being opened', async ({ page }) => {
  await page.goto('/')
  await controlled(page)
  await expect.poll(() => saved(page), { timeout: 30_000 }).toBeGreaterThan(30)
})

test('the app page is never saved as a unit', async ({ page }) => {
  await page.goto('/')
  await controlled(page)
  // an old name after a new version answers with the app page
  expect(await page.evaluate(async () => (await fetch('/c/unit-1.gone.json')).status)).toBe(200)
  await page.waitForTimeout(500)
  expect(await page.evaluate(async () => !!(await caches.match('/c/unit-1.gone.json')))).toBe(false)
})

// the recordings a saved clip came from
const version = (page: Page, url: string) =>
  page.evaluate(async (url) => (await caches.match(url))?.headers.get('x-v') ?? null, url)

test('old sound stays until a new recording has arrived', async ({ page, context }) => {
  await page.goto('/')
  await controlled(page)
  const url = '/a/ja/v0001.mp3'
  await expect.poll(() => version(page, url), { timeout: 30_000 }).toMatch(/^[0-9a-f]{8}$/)
  const now = await version(page, url)
  // as if saved by an earlier version
  await page.evaluate(async (url) => {
    const c = await caches.open('sound')
    const body = await (await c.match(url))!.blob()
    await c.put(url, new Response(body, { headers: { 'content-type': 'audio/mpeg', 'x-v': 'old' } }))
  }, url)
  await context.setOffline(true)
  await page.reload()
  await expect(page.getByRole('link', { name: 'Start' })).toBeVisible()
  await page.waitForTimeout(500)
  expect(await version(page, url)).toBe('old')
  await context.setOffline(false)
  await page.reload()
  await expect.poll(() => version(page, url), { timeout: 30_000 }).toBe(now)
})

test('effects play in parts too', async ({ page, context }) => {
  await page.goto('/')
  await controlled(page)
  await expect
    .poll(() => page.evaluate(async () => !!(await caches.match('/a/fx/right.mp3'))), { timeout: 30_000 })
    .toBe(true)
  await context.setOffline(true)
  const got = await page.evaluate(
    async () => (await fetch('/a/fx/right.mp3', { headers: { range: 'bytes=0-99' } })).status,
  )
  expect(got).toBe(206)
})

test('opening an early lesson never removes sound saved for a later one', async ({ page }) => {
  await page.goto('/')
  await controlled(page)
  await page.evaluate(async () => {
    const c = await caches.open('sound')
    // a clip no unit up to 2 asks for, saved by an earlier version
    await c.put('/a/ja/later.mp3', new Response('x', { headers: { 'content-type': 'audio/mpeg', 'x-v': 'old' } }))
  })
  await page.goto('/lesson/u01l01')
  await expect(page.getByRole('progressbar')).toBeVisible()
  // wait until the save has finished: the count stops growing
  let last = 0
  const still = async () => {
    const was = last
    last = await saved(page)
    return last > 30 && last === was
  }
  await expect.poll(still, { intervals: [1000], timeout: 30_000 }).toBe(true)
  await page.waitForTimeout(1000)
  expect(await version(page, '/a/ja/later.mp3')).toBe('old')
})
