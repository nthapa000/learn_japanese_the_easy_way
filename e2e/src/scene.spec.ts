import { expect, test, type Page } from '@playwright/test'

const FIVE = [
  ['c_s01', 'First day on the team'],
  ['c_s02', 'The morning stand-up'],
  ['c_d03', 'At the convenience store'],
  ['c_s07', 'Can you hear me?'],
  ['c_s08', 'Asking a teammate for help'],
] as const

// plays whatever the screen asks, not always rightly, until the curtain
async function play(page: Page) {
  const done = page.getByRole('heading', { name: /You got there|A clean run/ })
  const main = page.locator('footer .btn-main')
  for (let n = 0; n < 400; n++) {
    // the curtain or the next turn, whichever comes
    await done.or(main.first()).or(page.locator('main [data-opt]')).first().waitFor()
    if (await done.isVisible()) return
    const opt = page.locator('main [data-opt]:enabled:not([aria-pressed="true"])').first()
    if (await opt.isVisible()) {
      await opt.click()
      continue
    }
    const tile = page.locator('[data-row="bank"] button:enabled').first()
    if (await tile.isVisible()) {
      await tile.click()
      continue
    }
    await main.click()
  }
  throw new Error('the scene never ended')
}

for (const [id, title] of FIVE)
  test(`${title}: all the takes, to the curtain`, async ({ page }) => {
    test.slow()
    await page.goto(`/scene/${id}`)
    await expect(page.getByRole('heading', { level: 1 })).toHaveText(/Watch and listen/)
    await play(page)
    await expect(page.getByText(/Play it again on/)).toBeVisible()
  })

test('the list shows the five scenes, and a played one says when to come back', async ({ page }) => {
  test.slow()
  await page.goto('/')
  await page.getByRole('link', { name: 'Conversations' }).click()
  for (const [, title] of FIVE) await expect(page.getByRole('link', { name: title })).toBeVisible()
  await page.getByRole('link', { name: 'First day on the team' }).click()
  await play(page)
  await page.getByText('What this scene rests on').click()
  await expect(page.getByRole('link', { name: /Marugoto/ }).first()).toBeVisible()
  await page.getByRole('link', { name: 'All scenes' }).click()
  await expect(page.getByRole('link', { name: 'First day on the team' })).toContainText('Played once')
})

// a stand-in for the browser's recogniser
const hears = (page: Page, say: string | null) =>
  page.addInitScript((say) => {
    class Rec {
      lang = ''
      maxAlternatives = 1
      onresult: ((e: unknown) => void) | null = null
      onerror: ((e: unknown) => void) | null = null
      onend: (() => void) | null = null
      start() {
        setTimeout(() => {
          if (say === null) this.onerror?.({ error: 'not-allowed' })
          else this.onresult?.({ results: [[{ transcript: say }]] })
          this.onend?.()
        }, 50)
      }
      stop() {}
    }
    Object.assign(window, { SpeechRecognition: Rec, webkitSpeechRecognition: Rec })
  }, say)

async function toMemory(page: Page) {
  const main = page.locator('footer .btn-main')
  const speak = page.getByRole('button', { name: 'Speak' })
  for (let n = 0; n < 300; n++) {
    if (await speak.isVisible()) return
    const opt = page.locator('main [data-opt]:enabled:not([aria-pressed="true"])').first()
    const tile = page.locator('[data-row="bank"] button:enabled').first()
    if (await opt.isVisible()) await opt.click()
    else if (await tile.isVisible()) await tile.click()
    else await main.click()
  }
  throw new Error('take 4 never came')
}

test('take 4 says how close the spoken line was', async ({ page }) => {
  await hears(page, 'こんばんは')
  await page.goto('/scene/c_s02')
  await toMemory(page)
  await expect(page.getByText(/speech service/)).toBeVisible()
  await page.getByRole('button', { name: 'Speak' }).click()
  await expect(page.getByRole('status')).toContainText('I heard something else: こんばんは')
  await expect(page.getByRole('button', { name: 'I had it' })).toBeVisible()
})

test('take 4 carries on when the microphone is refused', async ({ page }) => {
  await hears(page, null)
  await page.goto('/scene/c_s02')
  await toMemory(page)
  await page.getByRole('button', { name: 'Speak' }).click()
  await expect(page.getByRole('status')).toContainText('not allowed')
  await expect(page.getByRole('button', { name: 'Speak' })).toHaveCount(0)
  await page.getByRole('button', { name: 'Show my line' }).click()
  await expect(page.getByRole('button', { name: 'I had it' })).toBeVisible()
})

test('a scene that does not exist says so', async ({ page }) => {
  await page.goto('/scene/nothing')
  await expect(page.getByRole('heading', { name: 'No such scene' })).toBeVisible()
})

test.describe('on a small phone', () => {
  test.use({ viewport: { width: 360, height: 640 } })

  test('the answers of a turn are not left under the buttons', async ({ page }) => {
    test.slow()
    await page.goto('/scene/c_s01')
    const main = page.locator('footer .btn-main')
    const answers = page.locator('[data-answers]')
    const seen = new Set<string>()
    for (let n = 0; n < 100 && seen.size < 2; n++) {
      await main.or(page.locator('main [data-opt]')).first().waitFor()
      const take = await page.getByRole('heading', { level: 1 }).innerText()
      const opt = page.locator('main [data-opt]:enabled:not([aria-pressed="true"])').first()
      const tile = page.locator('[data-row="bank"] button:enabled').first()
      const mine = /Take (2|3)/.test(take) && !seen.has(take) && ((await opt.isVisible()) || (await tile.isVisible()))
      if (mine) {
        seen.add(take)
        // the whole group sits above the footer, without a scroll by hand
        await expect
          .poll(async () => {
            const a = (await answers.boundingBox())!
            const f = (await page.locator('footer').boundingBox())!
            return a.y + a.height - f.y
          })
          .toBeLessThanOrEqual(1)
      }
      if (await opt.isVisible()) await opt.click()
      else if (await tile.isVisible()) await tile.click()
      else await main.click()
    }
    expect(seen.size).toBe(2)
  })
})
