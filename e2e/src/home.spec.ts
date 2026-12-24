import AxeBuilder from '@axe-core/playwright'
import { expect, test } from '@playwright/test'

test('a new learner gets one clear way in', async ({ page }) => {
  await page.goto('/')
  await page.getByRole('link', { name: 'Start' }).click()
  await expect(page).toHaveURL('/lesson/u01l01')
})

test('locked units say what opens them', async ({ page }) => {
  await page.goto('/')
  await page.getByText('2. Second wave').click()
  await expect(page.getByText('Finish First sounds: a, k, s to open this.')).toBeVisible()
  await expect(page.locator('a[href="/lesson/u02l01"]')).toHaveCount(0)
})

for (const theme of ['light', 'dark'] as const)
  test(`home in ${theme} is readable and fits at 200% text`, async ({ page }) => {
    await page.emulateMedia({ colorScheme: theme, reducedMotion: 'reduce' })
    await page.goto('/')
    await page.getByRole('link', { name: 'Start' }).waitFor()
    await page.getByText('2. Second wave').click()
    const r = await new AxeBuilder({ page }).analyze()
    expect(r.violations.map((v) => v.id + ': ' + v.nodes.map((n) => n.target).join(' '))).toEqual([])
    await page.addStyleTag({ content: 'html{font-size:200%}' })
    expect(await page.evaluate(() => document.documentElement.scrollWidth - innerWidth)).toBeLessThanOrEqual(0)
  })
