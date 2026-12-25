// the listening ladder, offered once a line has been missed by ear
import AxeBuilder from '@axe-core/playwright'
import { expect, test, type Page } from '@playwright/test'
import { walk } from './walk.ts'

test.use({ viewport: { width: 360, height: 640 } })
// nothing moves on by itself in the middle of a look
test.beforeEach(({ page }) => page.addInitScript(() => localStorage.setItem('prefs', '{"calm":true}')))

const offer = (page: Page) => page.getByRole('button', { name: 'Listen step by step' })

// walks the unit check to its first reply to a line that is heard, and misses it.
// A check asks the same questions in the same order every time, and here the second choice is wrong
async function missed(page: Page) {
  await page.goto('/lesson/u09l09')
  const head = page.getByRole('heading', { name: 'Hear it. What would you reply?' })
  const seen = new Error('seen')
  await walk(page, /Lesson done|Nearly there/, async () => {
    if (await head.isVisible()) throw seen
  }).catch((e: unknown) => {
    if (e !== seen) throw e
  })
  // not before an answer, nor between the two tries: the words would give it away
  await expect(offer(page)).toHaveCount(0)
  const opts = page.locator('main button[aria-pressed]')
  await opts.nth(1).click()
  await page.getByRole('button', { name: 'Check' }).click()
  await expect(page.getByText('Not quite. Try once more.')).toBeVisible()
  await expect(offer(page)).toHaveCount(0)
  await opts.first().click()
  await page.getByRole('button', { name: 'Check' }).click()
}

const lines = (page: Page) =>
  page.evaluate(
    () =>
      new Promise<object[]>((done) => {
        const open = indexedDB.open('n5')
        open.onsuccess = () => {
          const get = open.result.transaction('evs').objectStore('evs').getAll()
          get.onsuccess = () => {
            open.result.close()
            done((get.result as { data: { ladder?: boolean } }[]).filter((e) => e.data.ladder))
          }
        }
      }),
  )

async function sound(page: Page, what: string) {
  for (const colorScheme of ['light', 'dark'] as const) {
    await page.emulateMedia({ colorScheme })
    expect((await new AxeBuilder({ page }).analyze()).violations, `${what} ${colorScheme}`).toEqual([])
  }
  await page.evaluate(() => (document.documentElement.style.fontSize = '200%'))
  const wide = await page.evaluate(() => {
    const d = document.querySelector('dialog[open] > div')
    return Math.max(document.documentElement.scrollWidth - innerWidth, d ? d.scrollWidth - d.clientWidth : 0)
  })
  expect(wide, `${what}, too wide`).toBeLessThanOrEqual(0)
  // the way on can still be reached
  if (await page.getByRole('dialog').isVisible()) {
    const on = page.getByRole('dialog').getByRole('button', { name: /^(Next step|Finish)$/ })
    await on.scrollIntoViewIfNeeded()
    await expect(on).toBeInViewport()
  }
  await page.evaluate(() => (document.documentElement.style.fontSize = ''))
}

test('a line missed by ear is taken in five steps, and finishing is a listening review', async ({ page }) => {
  test.slow()
  await missed(page)
  await sound(page, 'offer')
  await offer(page).click()
  const sheet = page.getByRole('dialog', { name: 'Listen step by step' })
  const words = sheet.locator('[data-words]')
  const next = sheet.getByRole('button', { name: 'Next step' })
  const heads = ['Listen, slowly', 'Listen at normal speed', 'Read the words', 'Listen again', 'Say it aloud']
  for (const [i, name] of heads.entries()) {
    await expect(sheet.getByRole('heading', { name })).toBeVisible()
    await expect(sheet.getByText(`Step ${i + 1} of 5`)).toBeVisible()
    await expect(words).toHaveCount(i === 2 || i === 4 ? 1 : 0)
    if (i === 2) {
      await page.setViewportSize({ width: 360, height: 760 })
      await page.screenshot({ path: '../docs/progress/img/w21-listening.png' })
      await page.setViewportSize({ width: 360, height: 640 })
    }
    if (i === 0 || i === 2) await sound(page, name)
    if (i < 4) await next.click()
  }
  expect(await lines(page)).toEqual([])
  await sheet.getByRole('button', { name: 'Finish' }).click()
  await expect(sheet).toBeHidden()
  await expect(page.getByText('Saved as a listening review.')).toBeVisible()
  expect(await lines(page)).toMatchObject([{ kind: 'review', skill: 'hear', grade: 2 }])
  await expect(offer(page)).toBeFocused()
  // a second climb writes nothing more
  await offer(page).click()
  for (let i = 0; i < 4; i++) await next.click()
  await sheet.getByRole('button', { name: 'Finish' }).click()
  expect(await lines(page)).toHaveLength(1)
})

test('leaving the ladder part way writes nothing', async ({ page }) => {
  test.slow()
  await missed(page)
  await offer(page).click()
  await page.getByRole('button', { name: 'Next step' }).click()
  await page.keyboard.press('Escape')
  await expect(page.getByRole('dialog')).toBeHidden()
  expect(await lines(page)).toEqual([])
  // it starts from the first step again
  await offer(page).click()
  await expect(page.getByText('Step 1 of 5')).toBeVisible()
})
