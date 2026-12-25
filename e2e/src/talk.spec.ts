// hear it and reply, say it with the voice, and which rule was it
import { expect, test, type Page } from '@playwright/test'
import AxeBuilder from '@axe-core/playwright'
import { walk } from './walk.ts'

// walks the lesson until the heading shows
async function until(page: Page, path: string, name: string) {
  await page.setViewportSize({ width: 360, height: 640 })
  await page.goto(path)
  const head = page.getByRole('heading', { name })
  const seen = new Error('seen')
  await walk(page, /Lesson done|Nearly there/, async () => {
    if (await head.isVisible()) throw seen
  }).catch((e: unknown) => {
    if (e !== seen) throw e
  })
  await expect(head).toBeVisible()
}

async function sound(page: Page) {
  for (const colorScheme of ['light', 'dark'] as const) {
    await page.emulateMedia({ colorScheme })
    expect((await new AxeBuilder({ page }).analyze()).violations, colorScheme).toEqual([])
  }
  await page.evaluate(() => (document.documentElement.style.fontSize = '200%'))
  expect(await page.evaluate(() => document.documentElement.scrollWidth)).toBeLessThanOrEqual(360)
  await page.evaluate(() => (document.documentElement.style.fontSize = ''))
}

test('a sentence is said over the recording, and nothing is marked', async ({ page }) => {
  test.slow()
  await until(page, '/lesson/u09l01', 'Say it with the voice')
  await expect(page.getByRole('button', { name: 'Play', exact: true })).toBeVisible()
  await expect(page.getByText('Nothing is recorded.')).toBeVisible()
  await sound(page)
  await page.getByRole('button', { name: 'Continue' }).click()
  await expect(page.getByRole('heading', { name: 'Say it with the voice' })).toBeHidden()
})

test('a missed grammar question is followed by which rule it was', async ({ page }) => {
  test.slow()
  await until(page, '/lesson/u09l01', 'Which rule was it?')
  await expect(page.locator('main button[aria-pressed]')).toHaveCount(3)
  // the note would give the rule away
  await expect(page.getByRole('button', { name: 'Grammar note' })).toBeHidden()
  await sound(page)
  await walk(page, /Lesson done|Nearly there/)
})

test('the unit check asks for a reply to a line that is heard', async ({ page }) => {
  test.slow()
  await until(page, '/lesson/u09l09', 'Hear it. What would you reply?')
  const card = page.locator('main .card').first()
  // only the sound, until it is answered
  await expect(card.locator('[lang="ja"]')).toHaveCount(0)
  // a short talk may have only one fair wrong line
  await expect(page.locator('main button[aria-pressed]').nth(1)).toBeVisible()
  await sound(page)
  await page.keyboard.press('1')
  await page.getByRole('button', { name: 'Check' }).click()
  await walk(page, /Lesson done|Nearly there/)
})
