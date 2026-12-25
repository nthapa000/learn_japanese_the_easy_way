// what a check of the page cannot see: the keyboard alone, the four signs of right and wrong, and stillness
import { expect, test, type Locator, type Page } from '@playwright/test'
import { draw, finish, reach } from './pen.ts'
import { atUnit } from './seed.ts'

test.use({ viewport: { width: 360, height: 760 } })

// Tab until the keyboard is there, and the ring round it can be seen
async function tabTo(page: Page, to: Locator) {
  const el = (await to.elementHandle())!
  for (let i = 0; i < 80; i++) {
    if (await el.evaluate((e) => e === document.activeElement)) {
      expect(await el.evaluate((e) => getComputedStyle(e).outlineStyle)).not.toBe('none')
      return
    }
    await page.keyboard.press('Tab')
  }
  throw new Error('Tab never reaches it')
}
const enter = async (page: Page, to: Locator) => {
  await tabTo(page, to)
  await page.keyboard.press('Enter')
}
// after a step the keyboard is still somewhere, not back at the top of the page
const held = async (page: Page) =>
  expect
    .poll(() => page.evaluate(() => document.activeElement?.tagName), {
      message: await page.locator('main').innerText(),
    })
    .not.toBe('BODY')

test('a whole lesson by keyboard alone', async ({ page }) => {
  test.slow()
  await page.goto('/lesson/u09l01')
  const done = page.getByRole('heading', { name: /Lesson done|Nearly there/ })
  const go = page.locator('button[type=submit]')
  const meanings = page.getByRole('group', { name: 'Meanings' })
  for (let i = 0; i < 200 && !(await done.isVisible()); i++) {
    await done.or(go).first().waitFor()
    if (await done.isVisible()) break
    const soon = { timeout: 700 }
    const label = await go.textContent(soon).catch(() => null)
    const box = page.getByRole('textbox')
    const bank = page.locator('[data-row="bank"] button')
    const opts = page.locator('main button[aria-pressed]:enabled')
    if (await meanings.isVisible()) {
      const left = page.getByRole('group', { name: 'Japanese' }).locator('button:enabled')
      const right = meanings.getByRole('button')
      while (await left.count()) {
        const n = await left.count()
        for (let j = 0; (await left.count()) === n; j++) {
          if (!(await right.nth(j).isEnabled())) continue
          await enter(page, left.first())
          await enter(page, right.nth(j))
        }
      }
      await enter(page, go)
    } else if (label === 'Check') {
      if (await box.isVisible()) {
        await expect(box).toBeFocused()
        await page.keyboard.type(`x${i}`)
      } else if (await bank.count()) await enter(page, bank.first())
      else if (await opts.first().locator('span[aria-hidden]').count()) {
        // the number on the choice is its key, and the keyboard lands on Check
        await page.keyboard.press((await opts.first().locator('span[aria-hidden]').first().innerText()).trim())
        await expect(go).toBeFocused()
      } else await enter(page, opts.first())
      await enter(page, go)
    } else if (label) await enter(page, go)
    await held(page)
  }
  await expect(done).toBeFocused()
})

test('a whole scene by keyboard alone', async ({ page }) => {
  test.slow()
  await page.addInitScript(() =>
    Object.assign(window, { SpeechRecognition: undefined, webkitSpeechRecognition: undefined }),
  )
  await atUnit(page, 31)
  await page.goto('/scene/c_s01')
  const done = page.getByRole('heading', { name: /You got there|A clean run/ })
  const main = page.locator('footer .btn-main')
  for (let n = 0; n < 200; n++) {
    await done.or(main).or(page.locator('main [data-opt]')).first().waitFor()
    if (await done.isVisible()) break
    const opt = page.locator('main [data-opt]:enabled:not([aria-pressed="true"])').first()
    const tile = page.locator('[data-row="bank"] button:enabled').first()
    if (await opt.isVisible()) await enter(page, opt)
    else if (await tile.isVisible()) await enter(page, tile)
    else await enter(page, main)
    await held(page)
  }
  await expect(done).toBeFocused()
  // a screen reader is told of each new take and of the line to be said, or nothing would say them
  await enter(page, page.getByRole('button', { name: 'Play this one again' }))
  await expect(page.locator('[data-told]')).toHaveText(/Take 1/)
})

// writes down every sound asked for
const listenIn = (page: Page) =>
  page.addInitScript(() => {
    const w = window as unknown as { played: string[] }
    w.played = []
    HTMLMediaElement.prototype.play = function () {
      w.played.push(this.src)
      setTimeout(() => this.onended?.(new Event('ended')))
      return Promise.resolve()
    }
  })
const played = (page: Page, name: string) =>
  page.evaluate(
    (name) => (window as unknown as { played: string[] }).played.filter((s) => s.includes(`/fx/${name}`)).length,
    name,
  )
const colour = (l: Locator) => l.evaluate((e) => getComputedStyle(e).color)

test('a joined pair and a wrong one differ by colour, icon, words and sound', async ({ page }) => {
  await listenIn(page)
  await page.goto('/lesson/u09l01')
  const meanings = page.getByRole('group', { name: 'Meanings' })
  const go = page.locator('button[type=submit]')
  for (let i = 0; i < 80 && !(await meanings.isVisible()); i++) {
    const opt = page.locator('main button[aria-pressed]:enabled').first()
    const box = page.getByRole('textbox')
    const bank = page.locator('[data-row="bank"] button').first()
    if ((await go.textContent()) === 'Check') {
      if (await box.isVisible()) await box.fill(`x${i}`)
      else if (await bank.isVisible()) await bank.click()
      else await opt.click()
      // the sheet says it too, in the same four ways
      await go.click()
      const sheet = page.locator('[data-waits]')
      await expect(sheet.locator('svg')).toBeVisible()
      await expect(sheet).toContainText(/Right|Not quite|Here is the answer/)
    } else await go.click({ timeout: 2000 }).catch(() => {})
  }
  // the questions on the way here were answered, and each answer was heard
  expect((await played(page, 'wrong')) + (await played(page, 'right'))).toBeGreaterThan(0)
  const left = page.getByRole('group', { name: 'Japanese' }).getByRole('button')
  const [wrong, right] = [await played(page, 'wrong'), await played(page, 'right')]
  // try meanings until one is wrong and one is right
  const seen = new Set<string>()
  // a style tag is refused by the content rules, a sheet made here is not
  await page.evaluate(() => {
    const s = new CSSStyleSheet()
    s.replaceSync('*{transition:none!important}')
    document.adoptedStyleSheets = [s]
  })
  for (let i = 0; i < 5 && seen.size < 2; i++) {
    await left.nth(0).click()
    if (await left.nth(0).isDisabled()) break
    const m = meanings.getByRole('button').nth(i)
    await m.click()
    const joined = await left.nth(0).isDisabled()
    const mark = joined ? left.nth(0) : m
    seen.add(await colour(mark))
    // each is coloured, not left as a word nobody has tried
    expect(await colour(mark)).not.toBe(await colour(left.nth(1)))
    await expect(mark.locator('svg')).toBeVisible()
    await expect(mark).toContainText(joined ? 'Right answer' : 'Not this one')
    await expect(page.getByText(joined ? /Matched|All joined/ : 'Not a pair')).toBeVisible()
    if (joined) break
  }
  expect((await played(page, 'right')) - right).toBe(1)
  // a wrong pair was tried, looked different from the right one, and was heard
  expect(seen.size).toBe(2)
  expect(await played(page, 'wrong')).toBeGreaterThan(wrong)
})

test('a stroke drawn wrong and a sign drawn right are marked and heard', async ({ page }) => {
  await listenIn(page)
  await reach(page)
  const [wrong, right] = [await played(page, 'wrong'), await played(page, 'right')]
  await draw(page, true)
  const no = page.locator('p[aria-live]', { hasText: /^Draw from / })
  await expect(no.locator('svg')).toBeVisible()
  expect((await played(page, 'wrong')) - wrong).toBe(1)
  const miss = await colour(no)
  await finish(page, () => draw(page))
  const yes = page.locator('p[aria-live]', { hasText: /is done$/ })
  await expect(yes.locator('svg')).toBeVisible()
  expect(await colour(yes)).not.toBe(miss)
  expect((await played(page, 'right')) - right).toBe(1)
})

test('a scene answer says right and wrong by colour, icon and words', async ({ page }) => {
  await listenIn(page)
  await atUnit(page, 31)
  await page.goto('/scene/c_s01')
  const q = page.getByRole('group', { name: 'Answers' })
  const main = page.locator('footer .btn-main')
  for (let i = 0; i < 20 && !(await q.isVisible()); i++) await main.click()
  const said = page.locator('main > p[role="status"]')
  const bad = q.getByRole('button', { name: /先生/ })
  await bad.click()
  await expect(bad.locator('svg')).toBeVisible()
  await expect(bad).toContainText('Not this one')
  await expect(said.locator('svg')).toBeVisible()
  const miss = await colour(said)
  expect(await played(page, 'wrong')).toBe(1)
  const good = q.getByRole('button', { name: /バックエンド/ })
  await good.click()
  await expect(good.locator('svg')).toBeVisible()
  await expect(good).toContainText('Right answer')
  await expect(said.locator('svg')).toBeVisible()
  await expect.poll(() => colour(said)).not.toBe(miss)
})

test('the first sign to tap is marked, not only told', async ({ page }) => {
  await page.goto('/start')
  const sign = (c: string) => page.getByRole('button', { name: c })
  await sign('い').click()
  await expect(sign('い').locator('svg')).toBeVisible()
  await sign('あ').click()
  await expect(sign('あ').locator('svg')).toBeVisible()
})

test('the number keys can be turned off', async ({ page }) => {
  await page.goto('/settings')
  await page.getByRole('checkbox', { name: 'Number keys', exact: true }).uncheck()
  await page.goto('/lesson/u01l01')
  const opts = page.locator('main button[aria-pressed]')
  while (!(await opts.count())) await page.getByRole('button', { name: 'Continue' }).click()
  await page.keyboard.press('2')
  await expect(opts.nth(1)).toHaveAttribute('aria-pressed', 'false')
  await expect(opts.nth(1).locator('span[aria-hidden]')).toHaveCount(0)
})

test('large text gives the matching game one column', async ({ page }) => {
  await page.goto('/lesson/u09l01')
  const meanings = page.getByRole('group', { name: 'Meanings' })
  const go = page.locator('button[type=submit]')
  for (let i = 0; i < 80 && !(await meanings.isVisible()); i++) {
    if ((await go.textContent()) === 'Check') {
      const box = page.getByRole('textbox')
      const bank = page.locator('[data-row="bank"] button').first()
      if (await box.isVisible()) await box.fill(`x${i}`)
      else if (await bank.isVisible()) await bank.click()
      else await page.locator('main button[aria-pressed]:enabled').first().click()
    }
    await go.click({ timeout: 2000 }).catch(() => {})
  }
  const width = async () => (await meanings.boundingBox())!.width
  expect(await width()).toBeLessThan(180)
  await page.evaluate(() => (document.documentElement.style.fontSize = '200%'))
  expect(await width()).toBeGreaterThan(250)
})

// how long, and how often, everything that moves on the page does so
const moving = (page: Page) =>
  page.evaluate(() =>
    document
      .getAnimations()
      .map((a) => a.effect!.getComputedTiming())
      .filter((t) => Number(t.duration) > 1 || t.iterations! > 1),
  )

test('less motion stops the lantern and the puppets', async ({ page }) => {
  await atUnit(page, 31)
  await page.emulateMedia({ reducedMotion: 'no-preference' })
  await page.goto('/')
  await expect(page.getByRole('link', { name: 'Conversations' })).toBeVisible()
  // so that the check below can fail
  expect(await moving(page)).not.toEqual([])
  await page.emulateMedia({ reducedMotion: 'reduce' })
  await expect.poll(() => moving(page)).toEqual([])
  await page.goto('/scene/c_s01')
  await expect(page.locator('footer .btn-main')).toBeVisible()
  await expect.poll(() => moving(page)).toEqual([])
})

test('a scene marks only what was judged, speaks Hindi, and keeps the keyboard', async ({ page }) => {
  test.slow()
  await page.addInitScript(() => {
    localStorage.setItem('meaning', 'hi')
    // hears nothing, every time
    class Rec {
      onerror?: (e: { error: string }) => void
      onend?: () => void
      start() {
        setTimeout(() => {
          this.onerror?.({ error: (window as unknown as { deaf?: string }).deaf ?? 'no-speech' })
          this.onend?.()
        }, 50)
      }
      stop() {}
      abort() {}
    }
    Object.assign(window, { SpeechRecognition: Rec, webkitSpeechRecognition: Rec })
  })
  await atUnit(page, 31)
  await page.goto('/scene/c_s02')
  const main = page.locator('footer .btn-main')
  const hint = page.getByRole('button', { name: 'Hint' })
  const speak = page.getByRole('button', { name: 'Speak', exact: true })
  const said = page.locator('main > p[role="status"]')
  let hinted = false
  for (let n = 0; n < 200 && !(await speak.isVisible()); n++) {
    const opt = page.locator('main [data-opt]:enabled:not([aria-pressed="true"])').first()
    const tile = page.locator('[data-row="bank"] button:enabled')
    if (!hinted && (await hint.isVisible())) {
      hinted = true
      // a turn does not open on a Check that cannot be pressed yet, which is past the tiles
      await expect(main).not.toBeFocused()
      await tile.last().click()
      await main.click()
      await hint.click()
      await expect(said).toContainText('first tile')
      await expect(said.locator('svg')).toHaveCount(0)
    } else if (await opt.isVisible()) await opt.click()
    else if (await tile.first().isVisible()) await tile.first().click()
    else await main.click()
  }
  expect(hinted).toBe(true)
  await expect(page.locator('[data-told] [lang="hi"]')).toHaveText(/[ऀ-ॿ]/)
  await speak.press('Enter')
  await expect(said).toContainText('did not catch')
  await held(page)
  // a refused microphone takes the Speak button away
  await page.evaluate(() => ((window as unknown as { deaf: string }).deaf = 'not-allowed'))
  await speak.press('Enter')
  await expect(said).toContainText('not allowed')
  await held(page)
  await page.getByRole('button', { name: 'Show my line' }).click()
  await expect(said).toContainText('Compare it')
  await expect(said.locator('svg')).toHaveCount(0)
})
