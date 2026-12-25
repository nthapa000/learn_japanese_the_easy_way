import AxeBuilder from '@axe-core/playwright'
import { expect, test, type Page } from '@playwright/test'
import { solve } from './pairs.ts'

// answers its way to the five pairs
async function reach(page: Page) {
  await page.goto('/lesson/u01l01')
  await expect(page.getByRole('progressbar')).toBeVisible()
  const title = page.getByRole('heading', { name: 'Match the pairs' })
  const go = page.getByRole('button', { name: /^(Check|Continue|Skip writing)$/ })
  for (let i = 0; i < 100 && !(await title.isVisible()); i++) {
    const box = page.getByRole('textbox')
    if ((await go.textContent()) === 'Check') {
      if (await box.isVisible()) await box.fill(`x${i}`)
      else await page.locator('main button[aria-pressed]:enabled').first().click()
    }
    await go.click()
  }
  await expect(title).toBeVisible()
}

const saved = (page: Page) =>
  page.evaluate(
    () =>
      new Promise<unknown>((done) => {
        const open = indexedDB.open('n5')
        open.onsuccess = () => {
          const get = open.result.transaction('set').objectStore('set').get('calm')
          get.onsuccess = () => {
            open.result.close()
            done((get.result as { v?: unknown } | undefined)?.v)
          }
        }
      }),
  )

test('five pairs are joined, and only then can the lesson go on', async ({ page }) => {
  await reach(page)
  const go = page.getByRole('button', { name: 'Continue' })
  await expect(go).toBeDisabled()
  await expect(page.getByRole('group', { name: 'Japanese' }).getByRole('button')).toHaveCount(5)
  await solve(page)
  await expect(go).toBeEnabled()
  await go.click()
  await expect(page.getByRole('heading', { name: 'Match the pairs' })).toBeHidden()
})

test('a wrong pair is said so and costs nothing', async ({ page }) => {
  await reach(page)
  const left = page.getByRole('group', { name: 'Japanese' }).getByRole('button')
  const right = page.getByRole('group', { name: 'Meanings' }).getByRole('button')
  // at most one of two meanings can belong to the first sign
  let said = false
  for (const j of [0, 1]) {
    if (!(await left.nth(0).isEnabled())) break
    await left.nth(0).click()
    await right.nth(j).click()
    said ||= await page.getByText('Not a pair').isVisible()
  }
  expect(said).toBe(true)
  await solve(page)
  await expect(page.getByRole('button', { name: 'Continue' })).toBeEnabled()
})

test('the clock can be hidden, and stays hidden', async ({ page }) => {
  await reach(page)
  await expect(page.getByRole('timer')).toBeVisible()
  await page.getByRole('button', { name: 'Hide clock' }).click()
  await expect(page.getByRole('timer')).toBeHidden()
  // the choice must reach the disk before the page goes
  await expect.poll(() => saved(page)).toBe(true)
  await page.reload()
  await expect(page.getByRole('heading', { name: 'Match the pairs' })).toBeVisible()
  await expect(page.getByRole('button', { name: 'Show clock' })).toBeVisible()
  await expect(page.getByRole('timer')).toBeHidden()
})

test('the pairs screen has no accessibility faults and fits large text', async ({ page }) => {
  await page.setViewportSize({ width: 360, height: 760 })
  await page.emulateMedia({ reducedMotion: 'reduce', colorScheme: 'dark' })
  await reach(page)
  expect((await new AxeBuilder({ page }).analyze()).violations).toEqual([])
  await page.evaluate(() => (document.documentElement.style.fontSize = '200%'))
  expect(await page.evaluate(() => document.documentElement.scrollWidth)).toBeLessThanOrEqual(360)
})

test('the keyboard is handed on after each pair', async ({ page }) => {
  await reach(page)
  const left = page.getByRole('group', { name: 'Japanese' }).getByRole('button')
  const right = page.getByRole('group', { name: 'Meanings' }).getByRole('button')
  for (let n = 1; n <= 5; n++) {
    // a wrong try drops the choice, so the sign is picked again each time
    for (let j = 0; j < 5 && (await right.and(page.locator(':disabled')).count()) < n; j++) {
      if (!(await right.nth(j).isEnabled())) continue
      await left.and(page.locator(':enabled')).first().focus()
      await page.keyboard.press('Enter')
      await right.nth(j).focus()
      await page.keyboard.press('Enter')
    }
    const next = n < 5 ? left.and(page.locator(':enabled')).first() : page.getByRole('button', { name: 'Continue' })
    await expect(next).toBeFocused()
  }
})
