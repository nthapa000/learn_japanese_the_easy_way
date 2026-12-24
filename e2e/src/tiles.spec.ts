import { expect, test, type Page } from '@playwright/test'
import { solve } from './pairs.ts'

test.use({ viewport: { width: 360, height: 760 } })

// walk until a sentence has to be built
async function toTiles(page: Page) {
  await page.goto('/lesson/u09l05')
  const go = page.getByRole('button', { name: /^(Check|Continue|Skip writing)$/ })
  const head = page.getByRole('heading', { name: 'Build the sentence' })
  for (let i = 0; i < 120 && !(await head.isVisible()); i++) {
    if ((await go.textContent()) === 'Check') {
      const box = page.getByRole('textbox')
      if (await box.isVisible()) await box.fill(`x${i}`)
      else await page.locator('main button[aria-pressed]:enabled').first().click()
    }
    if (await page.getByRole('group', { name: 'Meanings' }).isVisible()) await solve(page)
    await go.click()
  }
  await expect(head).toBeVisible()
}

const line = (page: Page) => page.getByRole('group', { name: 'Your sentence' }).getByRole('button')
const bank = (page: Page) => page.getByRole('group', { name: 'Words to use' }).getByRole('button')

async function drag(page: Page, from: ReturnType<typeof line>, to: ReturnType<typeof line>) {
  const a = (await from.boundingBox())!
  const b = (await to.boundingBox())!
  await page.mouse.move(a.x + a.width / 2, a.y + a.height / 2)
  await page.mouse.down()
  await page.mouse.move(b.x + 6, b.y + b.height / 2, { steps: 8 })
  await page.mouse.up()
}

test('a tile can be tapped up, dragged in front, and dragged back', async ({ page }) => {
  await toTiles(page)
  const n = await bank(page).count()
  await bank(page).first().click()
  const first = await line(page).first().textContent()
  // drag a second one in front of it
  const second = await bank(page).first().textContent()
  await drag(page, bank(page).first(), line(page).first())
  await expect(line(page)).toHaveText([second!, first!])
  // and back to the words
  await drag(page, line(page).first(), page.getByRole('group', { name: 'Words to use' }))
  await expect(line(page)).toHaveText([first!])
  await expect(bank(page)).toHaveCount(n - 1)
})

test('the tiles fit a narrow screen', async ({ page }) => {
  await toTiles(page)
  expect(await page.evaluate(() => document.documentElement.scrollWidth)).toBeLessThanOrEqual(360)
})

// two tiles up on the line
async function two(page: Page) {
  await toTiles(page)
  await bank(page).first().click()
  await bank(page).first().click()
  await expect(line(page)).toHaveCount(2)
  return line(page).allTextContents()
}

test('a shaky tap is still a tap', async ({ page }) => {
  const [first, second] = await two(page)
  const a = (await line(page).first().boundingBox())!
  await page.mouse.move(a.x + 20, a.y + a.height / 2)
  await page.mouse.down()
  await page.mouse.move(a.x + 32, a.y + a.height / 2, { steps: 3 })
  await page.mouse.up()
  // the first tile went back to the words, and nothing was reordered
  await expect(line(page)).toHaveText([second!])
  expect(first).not.toBe(second)
})

test('a tile dragged onto the right half of the next one swaps them', async ({ page }) => {
  const [first, second] = await two(page)
  const a = (await line(page).first().boundingBox())!
  const b = (await line(page).nth(1).boundingBox())!
  await page.mouse.move(a.x + a.width / 2, a.y + a.height / 2)
  await page.mouse.down()
  await page.mouse.move(b.x + b.width - 8, b.y + b.height / 2, { steps: 8 })
  await page.mouse.up()
  await expect(line(page)).toHaveText([second!, first!])
})
