// the exam's words and grammar lessons
import { expect, test } from '@playwright/test'
import AxeBuilder from '@axe-core/playwright'
import { walk } from './walk.ts'

const narrow = () => document.documentElement.scrollWidth

// one lesson for each way a question is drawn: underlined word, blank, long choices, text
for (const [id, drawn] of [
  ['u33l01', 'main .card u'],
  ['u33l03', 'main [lang=ja] span.border-b-4'],
  ['u33l04', 'main button[aria-pressed]'],
  ['u34l03', 'main .card p[lang=ja]'],
] as const)
  test(`exam lesson ${id}: fits, reads in the dark and at large text, and ends`, async ({ page }) => {
    test.slow()
    await page.setViewportSize({ width: 360, height: 640 })
    await page.emulateMedia({ colorScheme: 'dark' })
    await page.goto(`/lesson/${id}`)
    await expect(page.locator(drawn).first()).toBeVisible()
    expect((await new AxeBuilder({ page }).analyze()).violations).toEqual([])
    await page.evaluate(() => (document.documentElement.style.fontSize = '200%'))
    expect(await page.evaluate(narrow)).toBeLessThanOrEqual(360)
    await page.evaluate(() => (document.documentElement.style.fontSize = ''))
    await walk(page, /Lesson done|Nearly there/)
    await expect(page.getByText(/of \d+ right/)).toBeVisible()
  })

test('the reason shows only after the answer', async ({ page }) => {
  await page.goto('/lesson/u34l01')
  const why = page.getByText('marks how you travel')
  const choice = page.locator('main button[aria-pressed]:enabled')
  const check = page.getByRole('button', { name: 'Check' })
  await expect(choice.first()).toBeVisible()
  const bus = page.getByText('バス')
  // go through until the bus question is on screen
  for (let i = 0; i < 40 && !(await bus.first().isVisible()); i++) {
    await choice.first().click()
    await check.click()
    if (await check.isVisible()) {
      await choice.first().click()
      await check.click()
    }
    await page.getByRole('button', { name: 'Continue' }).click()
  }
  await expect(why).toHaveCount(0)
  await page.getByRole('button', { name: 'で', exact: true }).click()
  await check.click()
  await expect(why).toBeVisible()
})

// the right choice of a spelling question would be the one that reads like the prompt
for (const id of ['u33l02', 'u34l02'])
  test(`with romaji on, ${id} writes none before the answer`, async ({ page }) => {
    await page.addInitScript(() => localStorage.setItem('prefs', '{"romaji":true}'))
    await page.goto(`/lesson/${id}`)
    await expect(page.locator('main button[aria-pressed]').first()).toBeVisible()
    await expect(page.locator('main [lang="ja-Latn"]')).toHaveCount(0)
  })
