// the exam's written lessons
import { expect, test } from '@playwright/test'
import AxeBuilder from '@axe-core/playwright'
import { walk } from './walk.ts'

const narrow = () => document.documentElement.scrollWidth

// one lesson for each way a question is drawn: underlined word, blank, long choices, text
for (const [id, drawn] of [
  ['u33l01', 'main .card u'],
  ['u33l03', 'main [lang=ja] span.border-b-4'],
  ['u33l04', 'main button[aria-pressed]'],
  ['u34l03', 'main .card p[lang=ja]'],
  ['u34l04', 'main .card p[lang=ja]'],
  ['u34l05', 'main table[lang=ja]'],
  ['u35l02', 'main button:has-text("Play")'],
  ['u35l03', 'main button:has-text("Play")'],
  ['u35l04', 'main button:has-text("Play")'],
  ['u35l05', 'main button:has-text("Play")'],
] as const)
  test(`exam lesson ${id}: fits, reads in the dark and at large text, and ends`, async ({ page }) => {
    test.slow()
    await page.setViewportSize({ width: 360, height: 640 })
    await page.emulateMedia({ colorScheme: 'dark' })
    await page.goto(`/lesson/${id}`)
    await expect(page.locator(drawn).first()).toBeVisible()
    expect((await new AxeBuilder({ page }).analyze()).violations).toEqual([])
    await page.evaluate(() => (document.documentElement.style.fontSize = '200%'))
    expect(await page.evaluate(narrow)).toBeLessThanOrEqual(360)
    await page.evaluate(() => (document.documentElement.style.fontSize = ''))
    await walk(page, /Lesson done|Nearly there/)
    await expect(page.getByText(/of \d+ right/)).toBeVisible()
  })

test('the reason shows only after the answer', async ({ page }) => {
  await page.goto('/lesson/u34l01')
  const why = page.getByText('marks how you travel')
  const choice = page.locator('main button[aria-pressed]:enabled')
  const check = page.getByRole('button', { name: 'Check' })
  await expect(choice.first()).toBeVisible()
  const bus = page.getByText('バス')
  // go through until the bus question is on screen
  for (let i = 0; i < 40 && !(await bus.first().isVisible()); i++) {
    await choice.first().click()
    await check.click()
    if (await check.isVisible()) {
      await choice.first().click()
      await check.click()
    }
    await page.getByRole('button', { name: 'Continue' }).click()
  }
  await expect(why).toHaveCount(0)
  await page.getByRole('button', { name: 'で', exact: true }).click()
  await check.click()
  await expect(why).toBeVisible()
})

// the lessons use the first paper, so the other two are put in its place
test.describe('every notice', () => {
  test.use({ serviceWorkers: 'block' })
  for (const set of ['x1', 'x2'])
    test(`the ${set} notice fits a narrow phone`, async ({ page, request }) => {
      const ix = await (await request.get('/c/index.json')).json()
      const other = await (await request.get(`/c/${ix.files[set]}`)).body()
      await page.route(`**/c/${ix.files['x0']}`, (r) => r.fulfill({ contentType: 'application/json', body: other }))
      await page.setViewportSize({ width: 360, height: 640 })
      await page.goto('/lesson/u34l05')
      const t = page.locator('main table')
      await expect(t).toBeVisible()
      expect(await t.evaluate((e) => e.scrollWidth <= e.parentElement!.clientWidth)).toBe(true)
      expect(await page.evaluate(narrow)).toBeLessThanOrEqual(360)
      // the question stays as it was once it is answered
      const q = page.locator('main [data-question]')
      const look = () => q.evaluate((e) => `${getComputedStyle(e).fontSize} ${getComputedStyle(e).textAlign}`)
      const before = await look()
      await page.locator('main button[aria-pressed]').first().click()
      await page.getByRole('button', { name: 'Check' }).click()
      const again = page.getByRole('button', { name: 'Check' })
      if (await again.isVisible()) {
        await page.locator('main button[aria-pressed]:enabled').first().click()
        await again.click()
      }
      await expect(page.getByRole('button', { name: 'Continue' })).toBeVisible()
      expect(await look()).toBe(before)
      // large text: the title wraps in the card, and words are not stacked letter by letter
      await page.evaluate(() => (document.documentElement.style.fontSize = '200%'))
      const box = page.getByRole('region', { name: 'Notice' })
      const room = await box.evaluate((e) => e.clientWidth)
      expect((await page.locator('#notice-title').boundingBox())!.width).toBeLessThanOrEqual(room)
      expect((await t.boundingBox())!.height).toBeLessThan(1100)
    })
})

test('a talk is played line by line, and written out only after the answer', async ({ page }) => {
  const played: string[] = []
  page.on('request', (r) => {
    const id = /\/a\/ja\/(x0_[\w-]+)\.mp3/.exec(r.url())?.[1]
    if (id) played.push(id)
  })
  await page.goto('/lesson/u35l02')
  await page.getByRole('button', { name: 'Play' }).click()
  await expect.poll(() => new Set(played).size, { timeout: 20_000 }).toBeGreaterThan(2)
  await expect(page.locator('[data-script]')).toHaveCount(0)
  await page.locator('main button[aria-pressed]').first().click()
  await page.getByRole('button', { name: 'Check' }).click()
  const again = page.getByRole('button', { name: 'Check' })
  if (await again.isVisible()) {
    await page.locator('main button[aria-pressed]:enabled').first().click()
    await again.click()
  }
  await expect(page.locator('[data-script] li').first()).toBeVisible()
})

for (const fx of [true, false])
  test(`a wrong answer ends the talk, effects ${fx ? 'on' : 'off'}`, async ({ page }) => {
    await page.addInitScript((fx) => {
      localStorage.setItem('prefs', JSON.stringify({ fx }))
      const w = window as unknown as { played: number }
      w.played = 0
      const play = HTMLMediaElement.prototype.play
      HTMLMediaElement.prototype.play = function () {
        if (!this.src.includes('/fx/')) w.played++
        return play.call(this)
      }
    }, fx)
    const played = () => page.evaluate(() => (window as unknown as { played: number }).played)
    await page.goto('/lesson/u35l02')
    await page.getByRole('button', { name: 'Play' }).click()
    await expect.poll(played).toBe(1)
    await page.locator('main button[aria-pressed]').filter({ hasNotText: 'しめます' }).first().click()
    await page.getByRole('button', { name: 'Check' }).click()
    await expect(page.getByText('Not quite')).toBeVisible()
    const n = await played()
    await page.waitForTimeout(9000)
    expect(await played()).toBe(n)
  })

// the right choice of a spelling question would be the one that reads like the prompt
for (const id of ['u33l02', 'u34l02'])
  test(`with romaji on, ${id} writes none before the answer`, async ({ page }) => {
    await page.addInitScript(() => localStorage.setItem('prefs', '{"romaji":true}'))
    await page.goto(`/lesson/${id}`)
    await expect(page.locator('main button[aria-pressed]').first()).toBeVisible()
    await expect(page.locator('main [lang="ja-Latn"]')).toHaveCount(0)
  })
