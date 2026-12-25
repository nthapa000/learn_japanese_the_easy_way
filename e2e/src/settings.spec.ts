// every setting works at once and is still there after a restart
import AxeBuilder from '@axe-core/playwright'
import { expect, test, type Page } from '@playwright/test'
import { atUnit } from './seed.ts'
import { walk } from './walk.ts'

// pictures for the progress page are taken only when asked for
const picture = async (page: Page, name: string, fullPage = false) => {
  if (process.env.SHOTS) await page.screenshot({ path: `../docs/progress/img/w29-${name}.png`, fullPage })
}

const set = async (page: Page) => {
  await page.goto('/settings')
  // the choices kept with progress are read before they can be changed
  await expect(page.getByRole('checkbox', { name: 'Meaning in conversations' })).toBeEnabled()
  await expect(page.getByRole('region', { name: 'Sample line' })).toBeVisible()
}
const radio = (page: Page, group: RegExp, name: string) =>
  page.getByRole('group', { name: group }).getByRole('radio', { name, exact: true })
const box = (page: Page, name: string) => page.getByRole('checkbox', { name, exact: true })
const root = (page: Page) => page.locator('html')

// writes down the speed and name of every clip that is played
const listenIn = (page: Page) =>
  page.addInitScript(() => {
    const w = window as unknown as { played: [string, number][] }
    w.played = []
    HTMLMediaElement.prototype.play = function () {
      w.played.push([this.src, this.playbackRate])
      setTimeout(() => this.onended?.(new Event('ended')))
      return Promise.resolve()
    }
  })
const played = (page: Page) => page.evaluate(() => (window as unknown as { played: [string, number][] }).played)

test('reading help shows at once and stays', async ({ page }) => {
  await set(page)
  const line = page.getByRole('region', { name: 'Sample line' })
  const rt = line.locator('rt').first()
  const latin = line.locator('[lang="ja-Latn"]')
  await expect(rt).toBeVisible()
  await expect(latin).toHaveCount(0)

  await radio(page, /Furigana/, 'Never').check()
  await expect(rt).toBeHidden()
  await radio(page, /Furigana/, 'When I tap').check()
  await line.getByRole('button', { name: /[ぁ-ん一-龥]/ }).click()
  await expect(rt).toBeVisible()
  await box(page, 'Romaji').check()
  await expect(latin).toHaveText(/[a-z]{3}/)

  await page.reload()
  await expect(radio(page, /Furigana/, 'When I tap')).toBeChecked()
  await expect(box(page, 'Romaji')).toBeChecked()
  await expect(latin).toBeVisible()
  await expect(rt).toBeHidden()
})

test('theme and calm mode change the page at once and stay', async ({ page }) => {
  await page.emulateMedia({ colorScheme: 'light' })
  await set(page)
  const bg = () => page.evaluate(() => getComputedStyle(document.documentElement).backgroundColor)
  const light = await bg()
  await radio(page, /Theme/, 'Dark').check()
  await expect(root(page)).toHaveAttribute('data-theme', 'dark')
  // the colour can arrive a frame after the attribute
  await expect.poll(bg).not.toBe(light)
  await box(page, 'Calm mode').check()
  await expect(root(page)).toHaveAttribute('data-calm')
  await page.reload()
  await expect(root(page)).toHaveAttribute('data-theme', 'dark')
  await expect(root(page)).toHaveAttribute('data-calm')
  await radio(page, /Theme/, 'Same as this device').check()
  await expect(root(page)).not.toHaveAttribute('data-theme')
  await expect.poll(bg).toBe(light)
})

test('a chosen theme is there before the app has loaded', async ({ page }) => {
  await page.emulateMedia({ colorScheme: 'light' })
  await page.addInitScript(() => localStorage.setItem('prefs', '{"theme":"dark"}'))
  // the app never arrives, so only the page itself can have set it
  await page.route('**/assets/*.js', (r) => r.abort())
  await page.goto('/settings')
  await expect(root(page)).toHaveAttribute('data-theme', 'dark')
})

test('without sound, the first screen asks by the sound written down', async ({ page }) => {
  await page.goto('/start')
  await page.getByRole('button', { name: "I can't listen now" }).click()
  await expect(page.getByRole('heading', { name: 'Which one says "a"?' })).toBeFocused()
  await expect(page.getByRole('button', { name: 'Play the sound' })).toHaveCount(0)
  await sound(page, 'start')
  await page.getByRole('button', { name: 'い' }).click()
  await expect(page.getByRole('status')).toContainText('Try again')
  await page.getByRole('button', { name: 'あ' }).click()
  await expect(page.getByRole('button', { name: 'Continue' })).toBeFocused()
})

test('after an undo in a review, listening stays off', async ({ page }) => {
  test.slow()
  await page.clock.setFixedTime(new Date('2026-01-10T10:00:00Z'))
  await page.goto('/lesson/u01l01')
  await walk(page, /Lesson done|Nearly there/)
  await page.getByRole('link', { name: 'Continue' }).click()
  await page.getByRole('heading', { name: 'Learn Japanese' }).waitFor()
  await page.clock.setFixedTime(new Date('2026-01-12T10:00:00Z'))
  await page.goto('/review')
  const b = page.getByRole('button', { name: "I can't listen now" })
  const undo = page.getByRole('button', { name: 'Undo last answer' })
  const seen = new Error('seen')
  // one answer written, then a listening card
  await walk(page, /You are done|Done for now/, async () => {
    if ((await b.isVisible()) && (await undo.isVisible())) throw seen
  }).catch((e: unknown) => {
    if (e !== seen) throw e
  })
  await b.click()
  await undo.click()
  await walk(page, /Done for now/, async () => {
    await expect(page.getByRole('heading', { name: /hear/i })).toHaveCount(0)
  })
})

test('voice speed and sound effects reach the sound', async ({ page }) => {
  await listenIn(page)
  await set(page)
  await radio(page, /Voice speed/, 'Slower').check()
  await box(page, 'Sound effects').uncheck()
  await page.reload()
  await expect(radio(page, /Voice speed/, 'Slower')).toBeChecked()
  await expect(box(page, 'Sound effects')).not.toBeChecked()
  await page.getByRole('button', { name: 'Play', exact: true }).click()
  expect((await played(page)).at(-1)![1]).toBeCloseTo(0.8)
  // a lesson answered all the way: voices, and not one chime
  await page.goto('/lesson/u01l01')
  await walk(page, /Lesson done|Nearly there/)
  expect((await played(page)).filter(([src]) => src.includes('/fx/'))).toEqual([])
})

const stored = (page: Page, k: string) =>
  page.evaluate(
    (k) =>
      new Promise<unknown>((done) => {
        indexedDB.open('n5').onsuccess = (e) => {
          const db = (e.target as IDBOpenDBRequest).result
          db.transaction('set').objectStore('set').get(k).onsuccess = (r) =>
            done((r.target as IDBRequest<{ v: unknown } | undefined>).result?.v)
        }
      }),
    k,
  )

test('the daily amount limits the reviews and stays', async ({ page }) => {
  await set(page)
  await radio(page, /Each day/, '5 minutes, up to 30 reviews').check()
  await box(page, 'Meaning in conversations').uncheck()
  // the save is not instant, and a reload can overtake it on a slow runner
  await expect.poll(() => stored(page, 'english')).toBe(false)
  await page.reload()
  await expect(radio(page, /Each day/, '5 minutes, up to 30 reviews')).toBeChecked()
  await expect(box(page, 'Meaning in conversations')).not.toBeChecked()
  // a hundred words overdue
  await page.evaluate(
    () =>
      new Promise<void>((done) => {
        indexedDB.open('n5').onsuccess = (e) => {
          const db = (e.target as IDBOpenDBRequest).result
          const t = db.transaction('evs', 'readwrite')
          for (let i = 0; i < 100; i++)
            t.objectStore('evs').add({
              id: `seed${i}`,
              dev: 'd',
              cv: '1',
              kind: 'review',
              item: `v${String(i + 1).padStart(4, '0')}`,
              skill: 'read',
              grade: 3,
              data: {},
              at: '2026-01-01T10:00:00.000Z',
              day: '2026-01-01',
            })
          t.oncomplete = () => done()
        }
      }),
  )
  await page.goto('/')
  await expect(page.getByRole('link', { name: 'Review 30 cards' })).toBeVisible()
})

test('calm mode holds a right answer until Continue', async ({ page }) => {
  await page.addInitScript(() => localStorage.setItem('prefs', '{"calm":true}'))
  await page.goto('/lesson/u01l01')
  const go = page.getByRole('button', { name: /^(Check|Continue|Skip writing)$/ })
  const opt = page.locator('main button[aria-pressed]:enabled')
  // the first question is a choice; try until right
  await go.click()
  const bar = page.getByRole('progressbar')
  const right = page.getByText('Right', { exact: true })
  for (let i = 0; i < 3 && !(await right.isVisible()); i++) {
    await opt.first().click()
    await go.click()
  }
  await expect(right).toBeVisible()
  const at = await bar.getAttribute('aria-valuenow')
  await page.waitForTimeout(1800)
  await expect(right).toBeVisible()
  await expect(bar).toHaveAttribute('aria-valuenow', at!)
})

// walks until the button shows
async function until(page: Page, path: string, name: string) {
  await page.goto(path)
  const seen = new Error('seen')
  const b = page.getByRole('button', { name })
  await walk(page, /Lesson done|Nearly there|You are done/, async () => {
    if (await b.isVisible()) throw seen
  }).catch((e: unknown) => {
    if (e !== seen) throw e
  })
  await expect(b).toBeVisible()
  return b
}

async function sound(page: Page, shot?: string) {
  for (const colorScheme of ['light', 'dark'] as const) {
    await page.emulateMedia({ colorScheme })
    expect((await new AxeBuilder({ page }).analyze()).violations, colorScheme).toEqual([])
    if (shot) await picture(page, `${shot}-${colorScheme}`)
  }
  await page.emulateMedia({ colorScheme: 'light' })
  await page.evaluate(() => (document.documentElement.style.fontSize = '200%'))
  expect(await page.evaluate(() => document.documentElement.scrollWidth)).toBeLessThanOrEqual(360)
  await page.evaluate(() => (document.documentElement.style.fontSize = ''))
}

test('I cannot listen now swaps the question, and it stays swapped', async ({ page }) => {
  const b = await until(page, '/lesson/u01l01', "I can't listen now")
  await sound(page, 'listen')
  await b.click()
  const head = page.getByRole('heading', { name: 'Which one says this?' })
  await expect(head).toBeFocused()
  await expect(b).toBeHidden()
  await expect(page.getByRole('button', { name: 'Play', exact: true })).toHaveCount(0)
  await sound(page, 'swapped')
  // the save is not awaited by the screen
  await page.waitForTimeout(500)
  await page.reload()
  await expect(head).toBeVisible()
  await walk(page, /Lesson done|Nearly there/, async () => {
    await expect(page.getByRole('heading', { name: /hear/i })).toHaveCount(0)
  })
})

test('I cannot speak now swaps saying a line for building one', async ({ page }) => {
  test.slow()
  const b = await until(page, '/lesson/u09l01', "I can't speak now")
  await b.click()
  await expect(page.getByRole('heading', { name: 'Say it with the voice' })).toBeHidden()
  await expect(page.getByRole('button', { name: 'Check' })).toBeVisible()
  await sound(page)
  await walk(page, /Lesson done|Nearly there/)
})

test('in a review the swap is practice, and the listening card waits', async ({ page }) => {
  test.slow()
  await page.clock.setFixedTime(new Date('2026-01-10T10:00:00Z'))
  await page.goto('/lesson/u01l01')
  await walk(page, /Lesson done|Nearly there/)
  await page.getByRole('link', { name: 'Continue' }).click()
  await page.getByRole('heading', { name: 'Learn Japanese' }).waitFor()
  await page.clock.setFixedTime(new Date('2026-01-12T10:00:00Z'))
  const b = await until(page, '/review', "I can't listen now")
  await b.click()
  await expect(page.getByRole('heading', { name: 'Which one says this?' })).toBeFocused()
  await walk(page, /Done for now/)
  await expect(page.getByText('Listening cards wait until you can hear them.')).toBeVisible()
  // the cards that needed ears are still due
  await page.goto('/')
  await expect(page.getByRole('link', { name: /^Review \d+ cards?$/ })).toBeVisible()
})

test('I cannot speak now in a scene leaves only showing the line', async ({ page }) => {
  test.slow()
  await page.addInitScript(() => {
    class Rec {
      start() {}
      stop() {}
    }
    Object.assign(window, { SpeechRecognition: Rec })
  })
  // the scene opens at unit 9
  await atUnit(page, 9)
  await page.goto('/scene/c_s01')
  const cant = page.getByRole('button', { name: "I can't speak now" })
  const main = page.locator('footer .btn-main')
  const opt = page.locator('main [data-opt]:enabled:not([aria-pressed="true"])').first()
  const tile = page.locator('[data-row="bank"] button:enabled').first()
  for (let i = 0; i < 300 && !(await cant.isVisible()); i++) {
    await main.first().or(page.locator('main [data-opt]')).first().waitFor()
    if (await cant.isVisible()) break
    if (await opt.isVisible()) await opt.click()
    else if (await tile.isVisible()) await tile.click()
    else await main.click()
  }
  await expect(main).toHaveText('Speak')
  await cant.click()
  await expect(main).toHaveText('Show my line')
  await expect(main).toBeFocused()
  await expect(page.getByText('Say it in your head, then show your line.')).toBeVisible()
  await sound(page, 'scene')
})

for (const colorScheme of ['light', 'dark'] as const)
  test(`settings in ${colorScheme} has no faults and fits large text`, async ({ page }) => {
    await page.emulateMedia({ colorScheme })
    await set(page)
    await box(page, 'Romaji').check()
    expect((await new AxeBuilder({ page }).analyze()).violations).toEqual([])
    await picture(page, `settings-${colorScheme}`, true)
    await page.evaluate(() => (document.documentElement.style.fontSize = '200%'))
    expect(await page.evaluate(() => document.documentElement.scrollWidth)).toBeLessThanOrEqual(360)
    if (colorScheme === 'light') await picture(page, 'settings-200')
  })

test('a lesson with romaji on has no faults and fits large text', async ({ page }) => {
  // set once, so it can be changed half way
  await page.addInitScript(() => localStorage.getItem('prefs') ?? localStorage.setItem('prefs', '{"romaji":true}'))
  test.slow()
  await page.goto('/lesson/u09l01')
  const head = page.getByRole('heading', { name: 'Say it with the voice' })
  const seen = new Error('seen')
  await walk(page, /Lesson done|Nearly there/, async () => {
    if (await head.isVisible()) throw seen
  }).catch((e: unknown) => {
    if (e !== seen) throw e
  })
  await expect(page.locator('main [lang="ja-Latn"]').first()).toBeVisible()
  // a sentence whose words can be tapped writes its latin letters once, not under each word
  const line = page.locator('main span[lang="ja"]:has(button.word)').first()
  await expect(line.locator('[lang="ja-Latn"]')).toHaveCount(1)
  await sound(page, 'romaji')
  // the same step with readings on tap: the line has its button, and no choice gets one inside it
  await page.evaluate(() => localStorage.setItem('prefs', '{"romaji":true,"furi":"tap"}'))
  await page.reload()
  await expect(page.getByTitle('Show the reading').first()).toBeVisible()
  await sound(page)
  await page.getByRole('button', { name: 'Continue' }).click()
  await page.getByRole('heading', { level: 1 }).waitFor()
  await sound(page)
})
