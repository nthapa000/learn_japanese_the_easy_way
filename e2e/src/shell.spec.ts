import { expect, test } from '@playwright/test'

const pages = [
  '/',
  '/start',
  '/lesson/u01l01',
  '/review',
  '/scenes',
  '/scene/c_m01',
  '/look/word/v0001',
  '/search',
  '/me',
  '/settings',
  '/exam/x1',
  '/about',
]

for (const p of pages)
  test(`opens ${p}`, async ({ page }) => {
    const bad: string[] = []
    page.on('pageerror', (e) => bad.push(e.message))
    await page.goto(p)
    await expect(page.getByRole('heading').first()).toBeVisible()
    expect(bad).toEqual([])
  })

test('a wrong address offers a way home', async ({ page }) => {
  await page.goto('/nowhere')
  await page.getByRole('link', { name: 'Go home' }).click()
  await expect(page).toHaveURL('/')
})
