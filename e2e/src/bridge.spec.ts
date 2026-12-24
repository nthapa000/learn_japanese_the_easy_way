// the Japanese and Hindi patterns side by side on a grammar card
import AxeBuilder from '@axe-core/playwright'
import { expect, test, type Page } from '@playwright/test'
import { readFileSync } from 'node:fs'

const { items } = JSON.parse(readFileSync(new URL('../../content/hindi_bridge.json', import.meta.url), 'utf8')) as {
  items: { grammar_id: string; ja: string; hi: string; match: string; note: string }[]
}

const card = (page: Page) => page.locator('[data-note] [data-bridge]')

test('every point with a Hindi map shows both patterns and whether they match', async ({ page }) => {
  test.setTimeout(120_000)
  expect(items.length).toBeGreaterThan(0)
  for (const x of items) {
    await page.goto(`/look/grammar/${x.grammar_id}`)
    const b = card(page)
    await expect(b.locator('[data-side="Japanese"] dd')).toHaveText(x.ja)
    await expect(b.locator('[data-side="Hindi"] dd')).toHaveText(x.hi)
    await expect(b.locator('[data-side="Hindi"]')).toBeVisible()
    const says = x.match === 'same' ? 'These work the same way.' : 'These two do not match.'
    await expect(b.locator('[data-match]')).toHaveText(`${says} ${x.note}`)
  }
})

test('a point without a Hindi map has no comparison', async ({ page }) => {
  await page.goto('/look/grammar/dewa_arimasen')
  await expect(page.locator('[data-note]')).toBeVisible()
  await expect(card(page)).toHaveCount(0)
})

test('with English alone it stays closed until asked for', async ({ page }) => {
  await page.goto('/settings')
  await page.getByRole('radio', { name: 'English', exact: true }).check()
  await page.goto('/look/grammar/ka')
  await expect(card(page).locator('[data-side="Hindi"]')).toBeHidden()
  await page.getByText('Compare with Hindi').click()
  await expect(card(page).locator('[data-side="Hindi"]')).toBeVisible()
})

// two columns on a small phone, one under the other when large text leaves no room
for (const theme of ['light', 'dark'] as const)
  test(`fits a small phone in ${theme}, at both text sizes`, async ({ page }) => {
    await page.emulateMedia({ colorScheme: theme })
    // the longest patterns, and one with mixed scripts in its note
    for (const id of ['relative_clause', 'te_iru_state', 'adj_noun']) {
      await page.goto(`/look/grammar/${id}`)
      const box = (n: string) => card(page).locator(`[data-side="${n}"]`).boundingBox()
      const [ja, hi] = [await box('Japanese'), await box('Hindi')]
      expect(hi!.y).toBe(ja!.y)
      expect(hi!.x).toBeGreaterThan(ja!.x + ja!.width)
      expect((await new AxeBuilder({ page }).analyze()).violations).toEqual([])
      await page.evaluate(() => (document.documentElement.style.fontSize = '200%'))
      // nothing is wider than the screen or cut off inside its box
      const over = await card(page).evaluate((c) =>
        [document.documentElement, c, ...c.querySelectorAll('*')]
          .filter((e) => e.clientWidth && e.scrollWidth > e.clientWidth + 1)
          .map((e) => e.outerHTML.slice(0, 60)),
      )
      expect(over).toEqual([])
      expect((await new AxeBuilder({ page }).analyze()).violations).toEqual([])
    }
  })
