// tap a word, look it up, search the course (W-22)
import AxeBuilder from '@axe-core/playwright'
import { expect, test, type Page } from '@playwright/test'

const box = (p: Page) => p.getByRole('searchbox')
const results = (p: Page) => p.getByRole('list', { name: 'Results' }).getByRole('link')
const open = async (p: Page) => {
  await p.goto('/search')
  await expect(p.getByText('Type in kana, kanji, romaji or English.')).toBeVisible()
}
const fits = (p: Page) => p.evaluate(() => document.documentElement.scrollWidth - innerWidth)

test('search takes kana, kanji, romaji and English, and keeps the list on the way back', async ({ page }) => {
  await page.goto('/')
  await page.getByRole('link', { name: 'Search' }).click()
  for (const q of ['たべる', '食べる', 'taberu', 'to eat']) {
    await box(page).fill(q)
    await expect(results(page).first(), q).toContainText('食べる')
  }
  await results(page).first().click()
  await expect(page.locator('[data-word]')).toContainText('to eat')
  await page.getByRole('button', { name: 'Back' }).click()
  await expect(box(page)).toHaveValue('to eat')
  await box(page).fill('qqqqzz')
  await expect(page.getByText('Nothing found')).toBeVisible()
})

test('the search box takes a Japanese keyboard, which builds a word in steps', async ({ page }) => {
  await open(page)
  await box(page).focus()
  const cdp = await page.context().newCDPSession(page)
  for (const text of ['た', 'たべ', 'たべる'])
    await cdp.send('Input.imeSetComposition', { text, selectionStart: text.length, selectionEnd: text.length })
  // the learner picks the kanji spelling
  await cdp.send('Input.insertText', { text: '食べる' })
  await expect(box(page)).toHaveValue('食べる')
  await expect(page).toHaveURL(`/search?q=${encodeURIComponent('食べる')}`)
  await expect(results(page).first()).toContainText('食べる')
})

test('a letter can be put into the middle of a search', async ({ page }) => {
  await open(page)
  await box(page).pressSequentially('tberu')
  await box(page).press('Home')
  await box(page).press('ArrowRight')
  await box(page).press('a')
  await expect(box(page)).toHaveValue('taberu')
  await expect.poll(() => box(page).evaluate((el: HTMLInputElement) => el.selectionStart)).toBe(2)
})

// a time limit means nothing beside other browsers, so this one is run alone, after the rest
test.describe('with no network', { tag: '@timing' }, () => {
  test.use({ serviceWorkers: 'allow' })
  // a slow answer is a failure, not bad luck
  test.describe.configure({ retries: 0 })
  test('search answers within 50 ms', async ({ page, context }) => {
    await page.goto('/')
    await page.waitForFunction(() => !!navigator.serviceWorker.controller)
    await context.setOffline(true)
    await open(page)
    // from the letter typed to the list being on the page and laid out
    const time = async (q: string) => {
      await box(page).fill('')
      await expect(results(page)).toHaveCount(0)
      return box(page).evaluate(
        (el: HTMLInputElement, q) =>
          new Promise<number>((done) => {
            const list = document.querySelector('ul[aria-label="Results"]')!
            let from = 0
            new MutationObserver((_, o) => {
              o.disconnect()
              // reading the size makes the browser lay the list out before the time is taken
              void list.getBoundingClientRect().height
              done(performance.now() - from)
            }).observe(list, { childList: true })
            const set = Object.getOwnPropertyDescriptor(HTMLInputElement.prototype, 'value')!.set!
            from = performance.now()
            set.call(el, q)
            el.dispatchEvent(new Event('input', { bubbles: true }))
          }),
        q,
      )
    }
    for (const q of ['a', 'ta', 'taberu', 'to', 'い', '日', 'water', 'kohi']) {
      const runs: number[] = []
      for (let i = 0; i < 5; i++) runs.push(await time(q))
      console.log(`search "${q}" ms`, runs.map(Math.round).join(' '))
      // the middle of five, so one pause of the test machine does not decide
      expect(runs.sort((a, b) => a - b)[2], q).toBeLessThan(50)
    }
    // and a result opens, still offline
    await box(page).fill('water')
    await results(page).first().click()
    await expect(page.locator('[data-word]')).toContainText('water')
  })
})

test('a word tapped in a sentence can be added, and comes up for review', async ({ page }) => {
  await page.clock.setFixedTime(new Date('2026-01-10T10:00:00Z'))
  await page.goto('/look/grammar/desu')
  await page.locator('[data-note] button.word').first().click()
  const card = page.getByRole('dialog')
  await expect(card.locator('[data-word]')).toBeVisible()
  await card.getByRole('button', { name: 'Add to my reviews' }).click()
  await expect(card.getByText('Added. It comes up tomorrow.')).toBeVisible()
  await card.getByRole('button', { name: 'Close' }).click()
  await expect(card).toHaveCount(0)
  // the keyboard is back on the word, not at the top of the page
  await expect(page.locator('[data-note] button.word').first()).toBeFocused()
  await page.locator('[data-note] button.word').first().click()
  // the same after a tap outside the card
  await page.mouse.click(10, 10)
  await expect(card).toHaveCount(0)
  await expect(page.locator('[data-note] button.word').first()).toBeFocused()
  await page.locator('[data-note] button.word').first().click()
  await expect(card.getByText('In your reviews')).toBeVisible()

  await page.clock.setFixedTime(new Date('2026-01-12T10:00:00Z'))
  await page.goto('/')
  await page.getByRole('link', { name: 'Review 1 card' }).click()
  await expect(page.getByRole('progressbar', { name: 'Review progress' })).toBeVisible()
})

test('a word from a unit not reached yet can be reviewed', async ({ page }) => {
  await page.clock.setFixedTime(new Date('2026-01-10T10:00:00Z'))
  await open(page)
  await box(page).fill('切手')
  await results(page).filter({ hasText: 'Word' }).first().click()
  await page.getByRole('button', { name: 'Add to my reviews' }).click()
  await expect(page.getByText('Added. It comes up tomorrow.')).toBeVisible()
  await page.clock.setFixedTime(new Date('2026-01-12T10:00:00Z'))
  await page.goto('/review')
  await expect(page.getByRole('progressbar', { name: 'Review progress' })).toBeVisible()
  await expect(page.getByRole('button', { name: 'Check' })).toBeVisible()
})

test('kanji and words link to each other, and a missing one says so', async ({ page }) => {
  await open(page)
  await box(page).fill('食')
  await results(page).filter({ hasText: 'Kanji' }).first().click()
  await expect(page.getByRole('heading', { name: 'Words with it' })).toBeVisible()
  await page.getByRole('link', { name: /食べる/ }).click()
  await expect(page.getByRole('heading', { name: 'Kanji in this word' })).toBeVisible()
  await page.goto('/look/word/nothing')
  await expect(page.getByText('There is no such word.')).toBeVisible()
})

test('in a lesson, words wait for the answer and the screen waits while one is read', async ({ page }) => {
  await page.goto('/look/grammar/desu')
  await page.goto('/lesson/u09l01')
  const main = page.getByRole('button', { name: /^(Check|Continue|Skip writing)$/ })
  const meaning = page.getByRole('heading', { name: 'What does it mean?' })
  // on to the first sentence whose meaning is asked
  for (let i = 0; i < 40; i++) {
    await main.waitFor()
    if ((await meaning.isVisible()) && (await page.locator('main .card').first().innerText()).includes('。')) break
    if ((await main.textContent()) === 'Check') await page.locator('main button[aria-pressed]:enabled').first().click()
    await main.click()
  }
  await expect(meaning).toBeVisible()
  await expect(page.locator('main .card .word')).toHaveCount(0)
  await page.locator('main button[aria-pressed]').first().click()
  await main.click()
  if (await page.getByText('Not quite. Try once more.').isVisible()) {
    await page.locator('main button[aria-pressed]:enabled').first().click()
    await main.click()
  }
  const before = await page.getByRole('progressbar').getAttribute('aria-valuenow')
  await page.locator('main .card .word').first().click()
  await page.waitForTimeout(1500)
  await expect(page.getByRole('dialog').locator('[data-word]').first()).toBeVisible()
  await expect(page.getByRole('progressbar', { includeHidden: true })).toHaveAttribute('aria-valuenow', before!)
})

for (const theme of ['light', 'dark'] as const)
  test(`look up screens in ${theme} are readable and fit, also at 200% text`, async ({ page }) => {
    test.slow()
    await page.emulateMedia({ colorScheme: theme, reducedMotion: 'reduce' })
    const check = async (where: string) => {
      const r = await new AxeBuilder({ page }).analyze()
      expect(r.violations.map((v) => `${where} ${v.id}: ${v.nodes.map((n) => n.target).join(' ')}`)).toEqual([])
      await page.evaluate(() => (document.documentElement.style.fontSize = '200%'))
      expect(await fits(page), where).toBeLessThanOrEqual(0)
      await page.evaluate(() => (document.documentElement.style.fontSize = ''))
    }
    await open(page)
    await box(page).fill('to')
    await expect(results(page).first()).toBeVisible()
    await check('search')
    for (const url of ['/look/kanji/k_食', '/look/grammar/te_kudasai']) {
      await page.goto(url)
      await expect(page.getByRole('button', { name: 'Add to my reviews' })).toBeEnabled()
      await check(url)
    }
    await open(page)
    await box(page).fill('食べる')
    await results(page).first().click()
    await page.getByText('Forms', { exact: true }).click()
    await check('word')
    await page.locator('main .word').first().click()
    await expect(page.getByRole('dialog').locator('[data-word]').first()).toBeVisible()
    await check('sheet')
  })
