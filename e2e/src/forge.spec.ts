// the て form forge
import AxeBuilder from '@axe-core/playwright'
import { expect, test, type Page } from '@playwright/test'

test.use({ viewport: { width: 360, height: 760 } })

// as if the first て form lesson had been taken
async function learner(page: Page) {
  await page.goto('/')
  await expect(page.getByRole('link', { name: 'Conversations' })).toBeVisible()
  await expect(page.getByRole('link', { name: 'て-form forge' })).toHaveCount(0)
  await page.evaluate(
    () =>
      new Promise<void>((done) => {
        const open = indexedDB.open('n5')
        open.onsuccess = () => {
          const tx = open.result.transaction('evs', 'readwrite')
          const at = new Date().toISOString()
          const day = at.slice(0, 10)
          tx.objectStore('evs').add({ id: 'a', dev: 'a', cv: 'a', at, day, kind: 'lesson', item: 'u21l01', data: {} })
          tx.oncomplete = () => {
            open.result.close()
            done()
          }
        }
      }),
  )
  await page.reload()
}

const furnaces = (page: Page) => page.getByRole('group', { name: 'Furnaces' }).getByRole('button')
const fits = (page: Page) => page.evaluate(() => document.documentElement.scrollWidth)
const faults = async (page: Page) => (await new AxeBuilder({ page }).analyze()).violations

// answers whatever is in front until the round ends, by keyboard alone
async function play(page: Page) {
  const done = page.getByRole('heading', { name: 'Round done' })
  const box = page.getByRole('textbox')
  for (let i = 0; i < 120; i++) {
    if (await done.isVisible()) return
    if (await page.getByRole('button', { name: 'Continue' }).isVisible()) {
      await page.keyboard.press('Enter')
    } else if (await box.isVisible()) {
      await box.fill(`x${i}`, { timeout: 700 }).catch(() => {})
      await box.press('Enter', { timeout: 700 }).catch(() => {})
    } else await page.keyboard.press(`${(i % 3) + 1}`)
    await page.waitForTimeout(150)
  }
  throw new Error('it did not end')
}

test('a verb goes into a furnace, then its ending is hammered', async ({ page }) => {
  test.slow()
  await page.emulateMedia({ reducedMotion: 'reduce', colorScheme: 'dark' })
  await learner(page)
  await page.getByRole('link', { name: 'て-form forge' }).click()
  await expect(furnaces(page)).toHaveCount(3)
  expect(await faults(page)).toEqual([])
  expect(await fits(page)).toBeLessThanOrEqual(360)
  await page.evaluate(() => (document.documentElement.style.fontSize = '200%'))
  expect(await fits(page)).toBeLessThanOrEqual(360)
  await page.evaluate(() => (document.documentElement.style.fontSize = ''))

  // by keyboard: a number picks a furnace
  await page.keyboard.press('1')
  await expect(page.locator('footer [aria-live]')).not.toBeEmpty()
  await play(page)
  await expect(page.getByText(/of 12 right at the first try/)).toBeVisible()
  expect(await faults(page)).toEqual([])
  await page.getByRole('button', { name: 'Another round' }).click()
  await expect(furnaces(page)).toHaveCount(3)
})

test('the verb can be dragged into a furnace', async ({ page }) => {
  await learner(page)
  await page.goto('/forge')
  const verb = page.locator('[data-verb]')
  const drop = async (i: number) => {
    const from = (await verb.boundingBox())!
    const to = (await furnaces(page).nth(i).boundingBox())!
    await page.mouse.move(from.x + 20, from.y + 20)
    await page.mouse.down()
    await page.mouse.move(to.x + to.width / 2, to.y + to.height / 2, { steps: 5 })
    await page.mouse.up()
  }
  await drop(0)
  const said = page.locator('footer [aria-live]')
  await expect(said).toContainText(/Right|Try once more/)
  if ((await said.textContent())!.startsWith('Right')) return
  // the one already tried is shut, so the next is one of the other two
  await expect(furnaces(page).nth(0)).toBeDisabled()
  await page.keyboard.press('2')
  await expect(said).toContainText(/Right|Here is the answer.*Group [123]/s)
})

// with "When I tap", the verb itself is the button that shows its reading
test('a verb that shows its reading on a tap can still be dragged by the word', async ({ page }) => {
  await page.addInitScript(() => localStorage.setItem('prefs', '{"furi":"tap"}'))
  await learner(page)
  await page.goto('/forge')
  const word = page.locator('[data-verb]').getByRole('button', { name: /[ぁ-ん一-龥]/ })
  // a round is mixed anew each visit, and a verb in kana alone has no reading to show
  await expect(async () => {
    await page.reload()
    await expect(word).toBeVisible({ timeout: 1500 })
  }).toPass()
  await word.click()
  await expect(word).toHaveAttribute('aria-pressed', 'true')
  const from = (await word.boundingBox())!
  const to = (await furnaces(page).nth(0).boundingBox())!
  await page.mouse.move(from.x + from.width / 2, from.y + from.height / 2)
  await page.mouse.down()
  await page.mouse.move(to.x + to.width / 2, to.y + to.height / 2, { steps: 20 })
  await page.mouse.up()
  await expect(page.locator('footer [aria-live]')).toContainText(/Right|Try once more/)
})

test('before the て form lesson the forge says when it opens', async ({ page }) => {
  await page.goto('/forge')
  await expect(page.getByRole('heading', { name: 'The forge is still cold' })).toBeVisible()
  expect(await faults(page)).toEqual([])
})

// what the last finished round wrote down
const line = (page: Page) =>
  page.evaluate(
    () =>
      new Promise<{ pass?: boolean; right?: number; all?: number } | undefined>((done) => {
        const open = indexedDB.open('n5')
        open.onsuccess = () => {
          const all = open.result.transaction('evs').objectStore('evs').getAll()
          all.onsuccess = () => {
            open.result.close()
            done((all.result as { item?: string; data: object }[]).filter((e) => e.item === 'game_te').at(-1)?.data)
          }
        }
      }),
  )

test('a round with little right is written down as not passed', async ({ page }) => {
  test.slow()
  await page.emulateMedia({ reducedMotion: 'reduce' })
  await learner(page)
  await page.getByRole('link', { name: 'て-form forge' }).click()
  await expect(furnaces(page)).toHaveCount(3)
  await play(page)
  await expect.poll(() => line(page)).toMatchObject({ all: 12, pass: false })
})

test('the verb is not dragged once the button is let go outside the card', async ({ page }) => {
  await page.emulateMedia({ reducedMotion: 'reduce' })
  await learner(page)
  await page.getByRole('link', { name: 'て-form forge' }).click()
  await expect(furnaces(page)).toHaveCount(3)
  const verb = page.locator('[data-verb]')
  const b = (await verb.boundingBox())!
  const [x, y] = [b.x + b.width / 2, b.y + 8]
  // one jump off the card, so it never takes hold of the pointer
  await page.mouse.move(x, y)
  await page.mouse.down()
  await page.mouse.move(2, 2)
  await page.mouse.up()
  await page.mouse.move(x, y, { steps: 3 })
  await page.mouse.move(x + 40, y, { steps: 3 })
  expect(await verb.evaluate((e) => e.style.transform)).toBe('')
})
