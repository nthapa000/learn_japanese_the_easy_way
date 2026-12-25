import AxeBuilder from '@axe-core/playwright'
import { expect, test } from '@playwright/test'

for (const theme of ['light', 'dark'] as const)
  test(`base parts in ${theme} are readable and fit at 200% text`, async ({ page }) => {
    await page.emulateMedia({ colorScheme: theme, reducedMotion: 'reduce' })
    await page.goto('/parts')
    await expect(page.getByRole('heading', { name: 'Base parts' })).toBeVisible()
    const r = await new AxeBuilder({ page }).analyze()
    expect(r.violations.map((v) => v.id + ': ' + v.nodes.map((n) => n.target).join(' '))).toEqual([])
    await page.evaluate(() => (document.documentElement.style.fontSize = '200%'))
    const wide = await page.evaluate(() => document.documentElement.scrollWidth - innerWidth)
    expect(wide).toBeLessThanOrEqual(0)
  })
