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
    await page.evaluate(() => (document.documentElement.style.fontSize = '200%'))
    expect(await page.evaluate(() => document.documentElement.scrollWidth - innerWidth)).toBeLessThanOrEqual(0)
  })

test('a lesson left halfway says Continue', async ({ page }) => {
  await page.goto('/lesson/u01l01')
  await page.getByRole('button', { name: 'Continue' }).click()
  await page.getByRole('link', { name: 'Leave the lesson' }).click()
  await expect(page.getByRole('link', { name: 'Continue' })).toBeVisible()
})

test('units say in words whether they are locked or coming', async ({ page }) => {
  await page.goto('/')
  await expect(page.locator('summary', { hasText: '2. Second wave' })).toContainText('Locked')
  await expect(page.locator('summary', { hasText: /^35\./ })).toContainText('Coming')
  await expect(page.locator('summary', { hasText: /^35\./ })).not.toContainText('Locked')
})

test('nothing in a unit heading overlaps at 200% text', async ({ page }) => {
  await page.goto('/')
  await page.getByRole('link', { name: 'Start' }).waitFor()
  await page.evaluate(() => (document.documentElement.style.fontSize = '200%'))
  // a child wider than its box is printing over its neighbour
  const over = await page.evaluate(() =>
    [...document.querySelectorAll('summary > span:first-child')]
      .filter((e) => e.scrollWidth > e.clientWidth + 1)
      .map((e) => e.textContent),
  )
  expect(over).toEqual([])
})
