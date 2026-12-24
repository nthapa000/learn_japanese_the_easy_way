import { expect, test, type Page } from '@playwright/test'
import { solve } from './pairs.ts'

// walk until a question that wants Japanese
async function toTyping(page: Page) {
  await page.goto('/lesson/u01l01')
  const go = page.getByRole('button', { name: /^(Check|Continue|Skip writing)$/ })
  const head = page.getByRole('heading', { name: 'Type it in Japanese' })
  for (let i = 0; i < 80 && !(await head.isVisible()); i++) {
    if ((await go.textContent()) === 'Check') {
      const box = page.getByRole('textbox')
      if (await box.isVisible())
        await box.fill((await page.locator('main [lang="ja"]:not([data-made])').first().textContent()) || 'x')
      else await page.locator('main button[aria-pressed]:enabled').first().click()
    }
    if (await page.getByRole('group', { name: 'Meanings' }).isVisible()) await solve(page)
    await go.click()
  }
  await expect(head).toBeVisible()
}

test('latin letters show the kana they make', async ({ page }) => {
  await toTyping(page)
  await page.getByRole('textbox').fill('kitte')
  await expect(page.getByText('きって')).toBeVisible()
})

test('Enter while the keyboard is converting does not submit', async ({ page }) => {
  await toTyping(page)
  const box = page.getByRole('textbox')
  await box.fill('x')
  const prevented = await box.evaluate(
    (e) =>
      !e.dispatchEvent(
        new KeyboardEvent('keydown', { key: 'Enter', isComposing: true, bubbles: true, cancelable: true }),
      ),
  )
  expect(prevented).toBe(true)
})
