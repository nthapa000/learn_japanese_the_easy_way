// all the sound of the course, saved on request
import AxeBuilder from '@axe-core/playwright'
import { expect, test, type Page } from '@playwright/test'

const saved = (page: Page, path: string) =>
  page.evaluate(async (u) => !!(await (await caches.open('sound')).match(u)), path)
const button = (page: Page) => page.getByRole('button', { name: /^Save all sound, about \d+ MB$/ })

test('every unit, scene and listening paper is saved, and the screen says so', async ({ page }) => {
  test.slow()
  await page.goto('/settings')
  await button(page).click()
  await expect(page.getByRole('status').filter({ hasText: 'All the sound is saved' })).toBeVisible({ timeout: 150_000 })
  // the last unit with words, the last scene set and a mock listening paper
  for (const path of ['/a/ja/v0744.mp3', '/a/ja/c_s01-q.mp3', '/a/ja/x2_44-s.mp3', '/a/fx/right.mp3'])
    expect(await saved(page, path), path).toBe(true)
  expect((await new AxeBuilder({ page }).analyze()).violations).toEqual([])
  await page.screenshot({ path: '../docs/progress/img/download.png' })
})

test('an old recording that could not be replaced is not called saved', async ({ page }) => {
  test.slow()
  await page.goto('/settings')
  await page.evaluate(async () => {
    const old = new Response(new Blob(['x']), { headers: { 'content-type': 'audio/mpeg', 'x-v': 'old' } })
    await (await caches.open('sound')).put('/a/ja/v0744.mp3', old)
  })
  await page.route('**/a/ja/v0744.mp3*', (r) => r.fulfill({ status: 503 }))
  await button(page).click()
  await expect(page.getByRole('status').filter({ hasText: 'did not save' })).toBeVisible({ timeout: 150_000 })
})

test('a lost network is said, and it can be tried again', async ({ page }) => {
  await page.route('**/a/**', (r) => r.abort())
  await page.goto('/settings')
  await button(page).click()
  await expect(page.getByRole('status').filter({ hasText: 'did not save' })).toBeVisible()
  await expect(button(page)).toBeEnabled()
  await page.emulateMedia({ colorScheme: 'dark' })
  await page.evaluate(() => (document.documentElement.style.fontSize = '200%'))
  expect(await page.evaluate(() => document.documentElement.scrollWidth)).toBeLessThanOrEqual(360)
})

test('saving goes on while another screen is open', async ({ page }) => {
  // the first clip is held back, so the run cannot end before we come back
  let open = () => {}
  const gate = new Promise<void>((r) => (open = r))
  await page.route('**/a/fx/**', async (r) => {
    await gate
    await r.abort()
  })
  await page.goto('/settings')
  await button(page).click()
  await page.getByRole('link', { name: 'Home' }).click()
  await page.getByRole('link', { name: 'Settings' }).click()
  await expect(page.getByRole('progressbar', { name: 'Saving sound' })).toBeVisible()
  await expect(button(page)).toBeDisabled()
  open()
  await expect(page.getByRole('status').filter({ hasText: 'did not save' })).toBeVisible()
})

test('near the listening unit, its paper is saved before the old units', async ({ page }) => {
  const asked: string[] = []
  page.on('request', (r) => {
    const m = /\/a\/ja\/(.+)\.mp3/.exec(r.url())
    if (m) asked.push(m[1]!)
  })
  test.slow()
  await page.goto('/about')
  // the first word of an old unit that has words
  const old = await page.evaluate(async () => {
    const ix = await (await fetch('/c/index.json')).json()
    const u = await (await fetch(`/c/${ix.files['unit-30']}`)).json()
    return u.words[0].id as string
  })
  await page.goto('/lesson/u34l01')
  await expect.poll(() => asked.includes(old), { timeout: 150_000 }).toBe(true)
  const paper = asked.findIndex((id) => id.startsWith('x0_'))
  expect(paper).toBeGreaterThan(-1)
  expect(paper).toBeLessThan(asked.indexOf(old))
})

test('the language picked at the tap is the one that is saved', async ({ page }) => {
  test.slow()
  let open = () => {}
  const gate = new Promise<void>((r) => (open = r))
  await page.route('**/c/unit-36.*', async (r) => {
    await gate
    await r.continue()
  })
  await page.goto('/settings')
  await page.getByRole('radio', { name: 'Hindi and English' }).check()
  await button(page).click()
  // the learner changes their mind before the course has arrived
  await page.getByRole('radio', { name: 'English', exact: true }).check()
  open()
  await expect(page.getByRole('progressbar', { name: 'Saving sound' })).toBeHidden({ timeout: 150_000 })
  await page.getByRole('radio', { name: 'Hindi and English' }).check()
  await expect(page.getByRole('status').filter({ hasText: 'All the sound is saved' })).toBeVisible()
  expect(await saved(page, '/a/hi/v0001.mp3'), 'the Hindi of the first word').toBe(true)
})

test('inside the Android app no sound is fetched for saving, and page links name the files', async ({ page }) => {
  await page.addInitScript(() => Object.assign(window, { Capacitor: { isNativePlatform: () => true } }))
  const copied: string[] = []
  page.on('request', (r) => r.url().includes('/a/') && r.url().includes('?v=') && copied.push(r.url()))
  await page.goto('/settings')
  await expect(page.getByRole('heading', { name: 'Study and screen' })).toBeVisible()
  await expect(button(page)).toHaveCount(0)
  // the app's own web server knows files by their full names only
  for (const [name, path] of [
    ['About', '/welcome.html'],
    ['Privacy', '/privacy.html'],
    ['Credits', '/credits.html'],
  ] as const)
    await expect(page.getByRole('link', { name, exact: true })).toHaveAttribute('href', path)
  await page.goto('/lesson/u01l01')
  await expect(page.getByRole('button', { name: 'Continue' })).toBeVisible()
  await page.waitForTimeout(2000)
  expect(copied).toEqual([])
})
