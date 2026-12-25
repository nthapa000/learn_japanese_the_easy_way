// the grammar note: one card for each point, and open from the questions that use it
import { expect, test } from '@playwright/test'
import { readFileSync } from 'node:fs'
import { walk } from './walk.ts'

const all = JSON.parse(readFileSync(new URL('../../content/pack/json/grammar.json', import.meta.url), 'utf8')) as
  { id: string }[] | { items: { id: string }[] }
const IDS = (Array.isArray(all) ? all : all.items).map((g) => g.id)

test('every grammar point has a card with a pattern, a trap, an example and sources', async ({ page }) => {
  test.setTimeout(240_000)
  expect(IDS).toHaveLength(102)
  const bad: string[] = []
  for (const id of IDS) {
    await page.goto(`/look/grammar/${id}`)
    const card = page.locator('[data-note]')
    await card.waitFor()
    const ok = await card.evaluate(
      (c) =>
        ['[data-pattern]', '[data-trap]', '[data-example]', 'details a[href^="http"]'].every((q) =>
          c.querySelector(q),
        ) && !c.textContent!.includes('{'),
    )
    if (!ok) bad.push(id)
  }
  expect(bad).toEqual([])
})

test('sources open on a tap', async ({ page }) => {
  await page.goto('/look/grammar/desu')
  const link = page.locator('[data-note] details a').first()
  await expect(link).toBeHidden()
  await page.getByText('Sources', { exact: true }).click()
  await expect(link).toBeVisible()
})

test('a point that is not there says so', async ({ page }) => {
  await page.goto('/look/grammar/nothing')
  await expect(page.getByText('There is no such grammar point.')).toBeVisible()
})

test('after a grammar question the note can be opened, and the lesson waits', async ({ page }) => {
  test.slow()
  await page.setViewportSize({ width: 360, height: 640 })
  await page.goto('/lesson/u09l01')
  // after a miss it is offered as "Why?"
  const open = page.getByRole('button', { name: /^(Grammar note|Why\?)$/ })
  const seen = new Error('seen')
  await walk(page, /Lesson done|Nearly there/, async () => {
    // a missed word offers Why? too, so stop at a sentence question
    const built = page.getByRole('heading', { name: /^(Which small word fits\?|Build the sentence)$/ })
    if ((await built.isVisible()) && (await open.isVisible())) throw seen
  }).catch((e: unknown) => {
    if (e !== seen) throw e
  })
  const bar = page.getByRole('progressbar')
  const at = await bar.getAttribute('aria-valuenow')
  // in sight as it is, without scrolling to it, and nothing over it
  await expect(open).toBeInViewport({ ratio: 1 })
  expect(
    await open.evaluate((b) => {
      const r = b.getBoundingClientRect()
      return b.contains(document.elementFromPoint(r.x + r.width / 2, r.y + r.height / 2))
    }),
  ).toBe(true)
  await open.click()
  const box = page.getByRole('dialog')
  await expect(box.locator('[data-pattern]')).toBeVisible()
  // a word card opened over the note and closed leaves the note as it was
  await box.locator('[data-example] button.word').first().click()
  await page.keyboard.press('Escape')
  await expect(page.getByRole('dialog')).toHaveCount(1)
  await expect(box.locator('[data-pattern]')).toBeVisible()
  // longer than the wait before a right answer moves on
  await page.waitForTimeout(1500)
  await page.keyboard.press('Escape')
  await expect(box).toBeHidden()
  await expect(bar).toHaveAttribute('aria-valuenow', at!)
  // the old question goes when the next one comes
  await page.getByRole('button', { name: 'Continue' }).click()
  await expect(open).toBeHidden()
  await expect(page.locator('form main > .rise')).toHaveCount(1)
})
