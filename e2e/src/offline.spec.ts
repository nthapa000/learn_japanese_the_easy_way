import { expect, test, type Page } from '@playwright/test'

test.use({ serviceWorkers: 'allow' })

const controlled = (page: Page) => page.waitForFunction(() => !!navigator.serviceWorker.controller)
// how many sounds are saved on the device
const saved = (page: Page) => page.evaluate(async () => (await (await caches.open('sound')).keys()).length)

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
    const keys = await (await caches.open('sound')).keys()
    const r = await fetch(keys.at(-1)!.url, { headers: { range: 'bytes=0-99' } })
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
