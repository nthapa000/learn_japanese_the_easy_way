import type { Page } from '@playwright/test'
import { solve } from './pairs.ts'

// answers by trying until the heading is seen, so a test does not need to know the lesson.
// `on` is called before each step
export async function walk(page: Page, end: RegExp, on?: () => Promise<void>) {
  const go = page.getByRole('button', { name: /^(Check|Continue|Skip writing)$/ })
  const done = page.getByRole('heading', { name: end })
  const bank = page.getByRole('group', { name: 'Words to use' }).getByRole('button')
  for (let i = 0; i < 300; i++) {
    await done.or(go).first().waitFor()
    if (await done.isVisible()) return
    await on?.()
    if (await page.getByRole('group', { name: 'Meanings' }).isVisible()) await solve(page)
    // a right answer can move on by itself between the look and the touch, so no touch waits long
    const soon = { timeout: 700 }
    const label = await go.textContent(soon).catch(() => null)
    if (label === 'Check') {
      const box = page.getByRole('textbox')
      const pick = page.locator('main button[aria-pressed]:enabled').first()
      if (await box.isVisible()) await box.fill(`x${i}`, soon).catch(() => {})
      else if (await bank.count())
        await bank
          .first()
          .click(soon)
          .catch(() => {})
      else await pick.click(soon).catch(() => {})
    }
    // a button that cannot be pressed yet is looked at again, not waited for
    if (await go.isEnabled(soon).catch(() => false)) await go.click(soon).catch(() => {})
  }
  throw new Error('it did not end')
}
