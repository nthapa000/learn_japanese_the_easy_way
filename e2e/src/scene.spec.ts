import AxeBuilder from '@axe-core/playwright'
import { expect, test, type Page } from '@playwright/test'
import { atUnit } from './seed.ts'

const FIVE = [
  ['c_s01', 'First day on the team'],
  ['c_s02', 'The morning stand-up'],
  ['c_d03', 'At the convenience store'],
  ['c_s07', 'Can you hear me?'],
  ['c_s08', 'Asking a teammate for help'],
] as const

// whether a machine's browser can recognise speech differs, so no test depends on it.
// A test that wants a recogniser puts in its own, further down
test.beforeEach(async ({ page }) => {
  await page.addInitScript(() =>
    Object.assign(window, { SpeechRecognition: undefined, webkitSpeechRecognition: undefined }),
  )
  // far enough on that these scenes have all their takes
  await atUnit(page, 31)
})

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

test('a played scene says when to come back', async ({ page }) => {
  test.slow()
  await page.goto('/')
  await page.getByRole('link', { name: 'Conversations' }).click()
  await page.getByRole('button', { name: 'Software team' }).click()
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
  const speak = page.getByRole('button', { name: 'Speak', exact: true })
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
  await page.getByRole('button', { name: 'Speak', exact: true }).click()
  await expect(page.getByRole('status')).toContainText('I heard something else: こんばんは')
  await expect(page.getByRole('button', { name: 'I had it' })).toBeVisible()
})

test('take 4 carries on when the microphone is refused', async ({ page }) => {
  await hears(page, null)
  await page.goto('/scene/c_s02')
  await toMemory(page)
  await page.getByRole('button', { name: 'Speak', exact: true }).click()
  await expect(page.getByRole('status')).toContainText('not allowed')
  await expect(page.getByRole('button', { name: 'Speak', exact: true })).toHaveCount(0)
  await page.getByRole('button', { name: 'Show my line' }).click()
  await expect(page.getByRole('button', { name: 'I had it' })).toBeVisible()
})

const main = (page: Page) => page.locator('footer .btn-main')
const heading = (page: Page) => page.getByRole('heading', { level: 1 })
const face = (page: Page, mark: string) => page.locator(`svg[role="img"] ${mark}`)
const STAR = 'path[fill="#ffcf2b"][stroke="#1d1a4b"]'

// walks until the named take, then stops on its first turn that is the learner's
async function toTake(page: Page, n: number) {
  const answers = page.locator('[data-answers] button')
  for (let i = 0; i < 200; i++) {
    await main(page).or(page.locator('main [data-opt]')).first().waitFor()
    const h = await heading(page).innerText()
    if (h.includes(`Take ${n}`) && (await answers.first().isVisible())) return
    const opt = page.locator('main [data-opt]:enabled:not([aria-pressed="true"])').first()
    const tile = page.locator('[data-row="bank"] button:enabled').first()
    if (await opt.isVisible()) await opt.click()
    else if (await tile.isVisible()) await tile.click()
    else await main(page).click()
  }
  throw new Error(`take ${n} never came`)
}

test('a wrong answer to the question still leads on to take 2', async ({ page }) => {
  await page.goto('/scene/c_s01')
  const q = page.getByRole('group', { name: 'Answers' })
  for (let i = 0; i < 20 && !(await q.isVisible()); i++) await main(page).click()
  await q.getByRole('button', { name: /先生/ }).click()
  await q.getByRole('button', { name: /バックエンド/ }).click()
  await page.getByRole('button', { name: 'Start take 2' }).click()
  await expect(heading(page)).toContainText('Take 2')
})

test('a wrong tense is not called clear', async ({ page }) => {
  await hears(page, 'はい昨日はログイン画面のバグを直します')
  await page.goto('/scene/c_s02')
  await toMemory(page)
  await page.getByRole('button', { name: 'Speak', exact: true }).click()
  await expect(page.getByRole('status')).toContainText(/I heard/)
  await expect(page.getByRole('status')).not.toContainText('clearly')
})

test('a play that cannot be saved still reaches the curtain', async ({ page }) => {
  test.slow()
  await page.addInitScript(() => {
    const add = IDBObjectStore.prototype.add
    IDBObjectStore.prototype.add = function (...a) {
      if (this.name === 'evs') throw new DOMException('full', 'QuotaExceededError')
      return add.apply(this, a)
    }
  })
  await page.goto('/scene/c_s08')
  await play(page)
  await expect(page.getByText('could not be saved')).toBeVisible()
})

// the robot plays the same way each time, so only the question differs
async function cameBack(page: Page, wrongFirst: boolean) {
  await page.goto('/scene/c_s01')
  const q = page.getByRole('group', { name: 'Answers' })
  for (let i = 0; i < 20 && !(await q.isVisible()); i++) await main(page).click()
  if (wrongFirst) await q.getByRole('button', { name: /先生/ }).click()
  await q.getByRole('button', { name: /バックエンド/ }).click()
  await play(page)
  return page.getByText(/came back|had to come back/).innerText()
}

test('a question missed once is not counted as a turn that came back', async ({ page }) => {
  test.slow()
  const clean = await cameBack(page, false)
  expect(await cameBack(page, true)).toBe(clean)
})

test('the keyboard stays on an answer after a wrong one', async ({ page }) => {
  await page.goto('/scene/c_s01')
  const q = page.getByRole('group', { name: 'Answers' })
  for (let i = 0; i < 20 && !(await q.isVisible()); i++) await main(page).click()
  await q.getByRole('button', { name: /先生/ }).press('Enter')
  await expect(page.locator('[data-opt]:focus:enabled')).toHaveCount(1)
})

test('the partner looks pleased only when the line was got', async ({ page }) => {
  test.slow()
  await page.goto('/scene/c_s01')
  await toTake(page, 2)
  const opts = page.locator('main [data-opt]')
  // two wrong tries: the answer is given, and nobody cheers
  for (let i = 0; i < 3 && !(await main(page).isVisible()); i++) {
    const texts = await opts.allInnerTexts()
    let k = 0
    for (let j = 0; j < texts.length; j++) if (!texts[j]!.includes('おはよう') && (await opts.nth(j).isEnabled())) k = j
    await opts.nth(k).click()
  }
  await expect(face(page, 'text').first()).toBeVisible()
  await expect(face(page, STAR)).toHaveCount(0)
  await main(page).click()
  await toTake(page, 3)
  await page.getByRole('button', { name: 'Hint' }).click()
  await expect(face(page, STAR)).toHaveCount(0)
})

test.describe('large text on a small phone', () => {
  test.use({ viewport: { width: 360, height: 640 }, colorScheme: 'dark' })

  test('leaves room for the turn, fits the width and passes axe', async ({ page }) => {
    test.slow()
    await page.goto('/scene/c_s01')
    await toTake(page, 3)
    await page.evaluate(() => (document.documentElement.style.fontSize = '200%'))
    await page.locator('[data-row="bank"] button').first().click()
    await main(page).click()
    const said = page.getByRole('status')
    await expect(said).toContainText('Not quite')
    expect((await page.locator('footer').boundingBox())!.height).toBeLessThan(330)
    await expect(said).toBeInViewport()
    expect(await page.evaluate(() => document.documentElement.scrollWidth - innerWidth)).toBeLessThanOrEqual(0)
    expect((await new AxeBuilder({ page }).analyze()).violations).toEqual([])
  })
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
        // and again if the page grows afterwards, as it can when something loads late
        await answers.evaluate((el) => {
          const d = document.createElement('div')
          d.style.cssText = 'height:200px;flex:none'
          d.dataset.late = ''
          el.before(d)
        })
        await expect
          .poll(async () => {
            const a = (await answers.boundingBox())!
            const f = (await page.locator('footer').boundingBox())!
            return a.y + a.height - f.y
          })
          .toBeLessThanOrEqual(1)
        await page.evaluate(() => document.querySelector('[data-late]')!.remove())
      }
      if (await opt.isVisible()) await opt.click()
      else if (await tile.isVisible()) await tile.click()
      else await main.click()
    }
    expect(seen.size).toBe(2)
  })
})
