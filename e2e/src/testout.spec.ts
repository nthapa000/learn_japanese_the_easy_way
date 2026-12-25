import AxeBuilder from '@axe-core/playwright'
import { expect, test, type Page } from '@playwright/test'

// a learner who knows kana answers by ear and by eye, so the clip that is played is noted
async function listen(page: Page) {
  await page.addInitScript(() => {
    const w = window as unknown as { heard: string }
    const from = new WeakMap<Blob, string>()
    const held = new Map<string, string>()
    const blob = Response.prototype.blob
    Response.prototype.blob = async function () {
      const b = await blob.call(this)
      from.set(b, this.url)
      return b
    }
    const make = URL.createObjectURL
    URL.createObjectURL = (b) => {
      const url = make(b)
      held.set(url, from.get(b as Blob) ?? '')
      return url
    }
    HTMLMediaElement.prototype.play = function () {
      const src = held.get(this.src) ?? this.src
      const ro = /\/ja\/k_([a-z]+)\.mp3/.exec(src)?.[1]
      if (ro) w.heard = ro
      return Promise.resolve()
    }
  })
}

// sign to sound, for the two kana worlds
const signs = (page: Page) =>
  page.evaluate(async () => {
    const ix = await (await fetch('/c/index.json')).json()
    const out: Record<string, string> = {}
    for (let n = 1; n <= 8; n++)
      for (const k of (await (await fetch(`/c/${ix.files[`unit-${n}`]}`)).json()).kana) out[k.ch] = k.ro
    return out
  })

// sits a test, missing the first `bad` questions twice each, and says what was asked.
// `upTo` leaves early, when only the opening questions matter
async function sit(page: Page, ro: Record<string, string>, bad = 0, upTo = 99) {
  const asked: string[] = []
  const bar = page.getByRole('progressbar', { name: 'Lesson progress' })
  const end = page.getByRole('heading', { name: /You passed|Not yet/ })
  const go = page.getByRole('button', { name: /^(Check|Continue)$/ })
  const box = page.getByRole('textbox')
  const opts = page.locator('main button[aria-pressed]')
  const play = page.getByRole('button', { name: 'Play' })
  await expect(bar).toBeVisible()
  // a second try shows the same question, so it is noted once
  const note = (q: string) => void (asked.at(-1) !== q && asked.push(q))
  let tries = 0
  for (let i = 0; i < 80; i++) {
    await expect(end.or(go)).toBeVisible()
    if ((await end.isVisible()) || asked.length >= upTo) return asked
    if ((await go.textContent()) === 'Continue') {
      await go.click({ timeout: 1000 }).catch(() => {})
      continue
    }
    const right = tries++ >= bad * 2
    if (await box.isVisible()) {
      const ch = (await page.locator('main [lang="ja"]').first().innerText()).trim()
      note(ch)
      await box.fill(right ? ro[ch]! : `x${i}`)
    } else {
      // an option also shows its number key, so only the sign or sound is read
      const texts = await opts.evaluateAll((all) =>
        all.map((o) => o.querySelector('[aria-hidden] + span')?.textContent?.trim() ?? ''),
      )
      // either a clip is heard and a sign picked, or a sign is shown and its sound picked
      let fits: boolean[]
      if (await play.isVisible()) {
        await page.evaluate(() => ((window as unknown as { heard: string }).heard = ''))
        await play.click()
        const heard = () => page.evaluate(() => (window as unknown as { heard: string }).heard)
        await expect.poll(heard).not.toBe('')
        const said = await heard()
        note(said)
        fits = texts.map((t) => ro[t] === said)
      } else {
        const ch = (await page.locator('main [lang="ja"]').first().innerText()).trim()
        note(ch)
        fits = texts.map((t) => t === ro[ch])
      }
      // a second wrong try has to be a different one, so the refused one is left out
      const free = await Promise.all(texts.map((_, j) => opts.nth(j).isEnabled()))
      const k = fits.findIndex((f, j) => f === right && free[j])
      await opts
        .nth(k)
        .click({ timeout: 1000 })
        .catch(() => {})
    }
    await go.click({ timeout: 1000 }).catch(() => {})
  }
  throw new Error('the test did not end')
}

test('a learner who knows kana tests out of both kana worlds and is at unit 9', async ({ page }) => {
  // two tests are sat from start to end
  test.slow()
  await listen(page)
  await page.goto('/')
  const ro = await signs(page)
  for (const world of ['Kana Harbour', 'Katakana Market']) {
    await page.getByRole('link', { name: `Test out of ${world}` }).click()
    expect((await sit(page, ro)).length).toBe(10)
    await expect(page.getByText('10 of 10 right on the first try')).toBeVisible()
    await page.getByRole('link', { name: 'Go to the map' }).click()
    await expect(page.getByRole('link', { name: `Test out of ${world}` })).toHaveCount(0)
  }
  await expect(
    page.getByRole('region', { name: 'What to do now' }).getByRole('link', { name: 'Continue' }),
  ).toHaveAttribute('href', '/lesson/u09l01')
})

test('a test that is not passed changes nothing, and the next try asks other questions', async ({ page }) => {
  await listen(page)
  await page.goto('/')
  const ro = await signs(page)
  await page.goto('/lesson/out-1-4')
  // three misses are one too many
  const first = await sit(page, ro, 3)
  await expect(page.getByRole('heading', { name: 'Not yet' })).toBeVisible()
  await expect(page.getByText('What you missed comes back in your reviews tomorrow.')).toBeVisible()
  await page.getByRole('link', { name: 'Go to the map' }).click()
  await expect(page.getByRole('link', { name: 'Test out of Kana Harbour' })).toBeVisible()
  await page.getByRole('link', { name: 'Test out of Kana Harbour' }).click()
  expect(await sit(page, ro, 0, 4)).not.toEqual(first.slice(0, 4))
})

test('any unit can be tested out of, even a locked one', async ({ page }) => {
  await page.goto('/')
  await page.getByText(/^12\. /).click()
  await page.getByRole('link', { name: 'Test out of this unit' }).last().click()
  await expect(page.getByRole('progressbar', { name: 'Lesson progress' })).toHaveAttribute('aria-valuemax', '10')
})

test('only a unit or a world can be tested out of', async ({ page }) => {
  await page.goto('/lesson/out-1-32')
  await expect(page.getByRole('heading', { name: 'That lesson is not here' })).toBeVisible()
})

test('the way in and the result are readable in the dark and fit at 200% text', async ({ page }) => {
  await page.emulateMedia({ colorScheme: 'dark', reducedMotion: 'reduce' })
  await listen(page)
  await page.goto('/')
  const ro = await signs(page)
  const sound = async () => {
    const r = await new AxeBuilder({ page }).analyze()
    expect(r.violations.map((v) => `${v.id}: ${v.nodes.map((n) => n.target).join(' ')}`)).toEqual([])
  }
  const fits = () => page.evaluate(() => document.documentElement.scrollWidth - innerWidth)
  await page.getByText('2. Second wave').click()
  await expect(page.getByRole('link', { name: 'Test out of this unit' }).last()).toBeVisible()
  await sound()
  await page.evaluate(() => (document.documentElement.style.fontSize = '200%'))
  expect(await fits()).toBeLessThanOrEqual(0)
  await page.goto('/lesson/out-1-4')
  await sit(page, ro, 3)
  await sound()
  await page.evaluate(() => (document.documentElement.style.fontSize = '200%'))
  expect(await fits()).toBeLessThanOrEqual(0)
})
