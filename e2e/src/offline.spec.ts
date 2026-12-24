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

// the addresses held in one of the saved stores, by the first part of its name
const held = (page: Page, name: string) =>
  page.evaluate(async (name) => {
    const full = (await caches.keys()).find((k) => k.startsWith(name))
    return full ? (await (await caches.open(full)).keys()).map((r) => new URL(r.url).pathname) : []
  }, name)

test('the home screen saves units without a lesson being opened', async ({ page }) => {
  await page.goto('/')
  await controlled(page)
  await expect.poll(async () => (await held(page, 'course')).filter((p) => p.includes('unit-')).length).toBe(2)
})

test('the app page is never saved as a unit', async ({ page }) => {
  await page.goto('/')
  await controlled(page)
  // an old name after a new version answers with the app page
  expect(await page.evaluate(async () => (await fetch('/c/unit-1.gone.json')).status)).toBe(200)
  await page.waitForTimeout(500)
  expect(await held(page, 'course')).not.toContain('/c/unit-1.gone.json')
})

test('saved sound is named after the recordings, and effects play in parts too', async ({ page, context }) => {
  await page.goto('/')
  await controlled(page)
  await page.evaluate(() => caches.open('sound-old'))
  await page.reload()
  await expect
    .poll(async () => (await held(page, 'sound-')).includes('/a/fx/wrong.mp3'), { timeout: 30_000 })
    .toBe(true)
  // the reload saves again, which is when the old store goes
  await expect
    .poll(async () => (await page.evaluate(() => caches.keys())).filter((n) => n.startsWith('sound')))
    .toEqual([expect.stringMatching(/^sound-[0-9a-f]{8}$/)])
  await context.setOffline(true)
  const got = await page.evaluate(
    async () => (await fetch('/a/fx/right.mp3', { headers: { range: 'bytes=0-99' } })).status,
  )
  expect(got).toBe(206)
})
