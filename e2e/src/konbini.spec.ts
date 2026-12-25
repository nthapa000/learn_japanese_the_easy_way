// the konbini counter
import AxeBuilder from '@axe-core/playwright'
import { expect, test, type Page } from '@playwright/test'
import { atUnit } from './seed.ts'

test.use({ viewport: { width: 360, height: 760 } })

const fits = (page: Page) => page.evaluate(() => document.documentElement.scrollWidth)
const faults = async (page: Page) => (await new AxeBuilder({ page }).analyze()).violations

async function look(page: Page) {
  expect(await faults(page)).toEqual([])
  expect(await fits(page)).toBeLessThanOrEqual(360)
  await page.evaluate(() => (document.documentElement.style.fontSize = '200%'))
  expect(await fits(page)).toBeLessThanOrEqual(360)
  await page.evaluate(() => (document.documentElement.style.fontSize = ''))
}

test('an order is packed and its total said, by keyboard and with no microphone', async ({ page }) => {
  await page.addInitScript(() =>
    Object.assign(window, { SpeechRecognition: undefined, webkitSpeechRecognition: undefined }),
  )
  await page.emulateMedia({ reducedMotion: 'reduce', colorScheme: 'dark' })
  await atUnit(page, 21)
  await page.goto('/')
  await page.getByRole('link', { name: 'Konbini counter' }).click()
  await page.getByRole('button', { name: 'Show the words' }).press('Enter')
  await look(page)

  // the order as it is read, and what each thing on the shelf is called
  const order = await page.locator('[data-order] [lang="ja"]').evaluate((e) => {
    const c = e.cloneNode(true) as HTMLElement
    c.querySelectorAll('rp, [lang="ja-Latn"]').forEach((x) => x.remove())
    c.querySelectorAll('ruby').forEach((x) => x.replaceWith(x.querySelector('rt')!.textContent!))
    return c.textContent!
  })
  const readings: string[] = await page.evaluate(async () => {
    const ix = await (await fetch('/c/index.json')).json()
    const till = await (await fetch(`/c/${ix.files.counters}`)).json()
    const words = await (await fetch(`/c/${ix.files.words}`)).json()
    return [...document.querySelectorAll<HTMLSelectElement>('select[data-good]')].map((s) => {
      const w = words.find((x: { id: string }) => x.id === s.dataset.good)
      return JSON.stringify([w.k, till.counters.flatMap((c: { readings: string[] }) => c.readings)])
    })
  })
  // the first customer asks for one thing
  const picks = page.getByRole('group', { name: 'Shelf' }).getByRole('combobox')
  let n = 0
  const hand = page.getByRole('button', { name: 'Hand it over' })
  await expect(hand).toBeDisabled()
  for (let i = 0; i < readings.length; i++) {
    const [name, all] = JSON.parse(readings[i]!) as [string, string[]]
    const said = order.replace(/\s/g, '')
    if (!said.startsWith(`${name}を`)) continue
    const amount = said.slice(name.length + 1).replace('ください。', '')
    n = (all.indexOf(amount) % 10) + 1
    await picks.nth(i).selectOption(String(n))
  }
  await hand.press('Enter')
  await expect(page.locator('footer [aria-live]')).toContainText('Right')
  await page.keyboard.press('Enter')

  await expect(page.getByRole('heading', { name: 'Say the total' })).toBeVisible()
  await expect(page.getByRole('button', { name: 'Say it out loud' })).toHaveCount(0)
  await look(page)
  // the right sum in digits is not it said, and after a second miss the answer is shown
  const each = await page
    .getByRole('list', { name: 'Receipt' })
    .getByText(/yen each/)
    .textContent()
  const box = page.getByRole('textbox')
  await box.fill(String(n * parseInt(each!)))
  await box.press('Enter')
  await expect(page.locator('footer [aria-live]')).toContainText('Try once more')
  await box.fill('y')
  await box.press('Enter')
  await expect(page.locator('footer [aria-live]')).toContainText(/Here is the answer.*円/s)
})

test('a shift with every step missed twice asks each again, and still counts', async ({ page }) => {
  await atUnit(page, 21)
  await page.goto('/konbini')
  const foot = page.locator('footer [aria-live]')
  const next = page.getByRole('button', { name: 'Continue' })
  const done = page.getByRole('heading', { name: 'Shift done' })
  const hand = page.getByRole('button', { name: 'Hand it over' })
  const box = page.getByRole('textbox')
  let steps = 0
  while (steps < 20) {
    await expect(done.or(hand).or(box)).toBeVisible()
    if (await done.isVisible()) break
    if (await hand.isVisible()) {
      // one of everything is never an order, nor is two
      for (const n of ['1', '2']) {
        for (const s of await page.getByRole('combobox').all()) await s.selectOption(n)
        await hand.click()
      }
    } else {
      for (const a of ['x', 'y']) {
        await box.fill(a)
        await box.press('Enter')
      }
    }
    await expect(foot).toContainText('Here is the answer')
    await next.click()
    steps++
  }
  // eight steps, and each one once more
  expect(steps).toBe(16)
  await expect(page.getByText('0 of 8 right at the first try.')).toBeVisible()
  const lines = () =>
    page.evaluate(
      () =>
        new Promise<number>((ok) => {
          const open = indexedDB.open('n5')
          open.onsuccess = () => {
            const all = open.result.transaction('evs').objectStore('evs').getAll()
            all.onsuccess = () => {
              open.result.close()
              ok((all.result as { item?: string }[]).filter((e) => e.item === 'game_konbini').length)
            }
          }
        }),
    )
  await expect.poll(lines).toBe(1)
})

test('before the counting lessons the shop says when it opens', async ({ page }) => {
  await page.goto('/konbini')
  await expect(page.getByRole('heading', { name: 'The shop is still shut' })).toBeVisible()
})
