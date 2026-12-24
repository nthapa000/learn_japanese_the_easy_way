import AxeBuilder from '@axe-core/playwright'
import { expect, test, type Page } from '@playwright/test'

// somebody who has never opened the app
test.use({ storageState: { cookies: [], origins: [] } })

const press = (page: Page, name: string | RegExp) => page.getByRole('button', { name }).click()

async function toKanaQuestion(page: Page) {
  await page.goto('/')
  await press(page, 'あ')
  await press(page, 'Continue')
  await press(page, '10 minutes')
  await press(page, 'Software team')
}

test('opening the app leads to あ, and two taps get it right', async ({ page }) => {
  await page.goto('/')
  await expect(page).toHaveURL('/start')
  await expect(page.getByRole('button', { name: 'Play the sound' })).toBeVisible()
  await press(page, 'あ')
  await expect(page.getByRole('status')).toContainText('That is あ')
})

test('a wrong tap says which sign it was and lets you try again', async ({ page }) => {
  await page.goto('/start')
  await press(page, 'い')
  await expect(page.getByRole('status')).toContainText('That one is い')
  await press(page, 'あ')
  await expect(page.getByRole('button', { name: 'Continue' })).toBeFocused()
})

test('a beginner goes to the first lesson and is not asked again', async ({ page }) => {
  await toKanaQuestion(page)
  await press(page, 'No, start at the beginning')
  await expect(page).toHaveURL('/lesson/u01l01')
  await page.goto('/')
  await expect(page).toHaveURL('/')
})

test('a reader of kana is checked and starts at words', async ({ page }) => {
  await toKanaQuestion(page)
  await press(page, 'Yes, check me')
  const sounds: Record<string, string> = await page.evaluate(async () => {
    const ix = await (await fetch('/c/index.json')).json()
    const out: Record<string, string> = {}
    for (let n = 1; n <= 8; n++)
      for (const k of (await (await fetch(`/c/${ix.files[`unit-${n}`]}`)).json()).kana) out[k.ch] = k.ro
    return out
  })
  for (let i = 0; i < 10; i++) {
    await expect(page.getByText(`Sign ${i + 1} of 10`)).toBeVisible()
    const ch = await page.locator('[data-sign]').innerText()
    await press(page, new RegExp(`^${sounds[ch]}$`))
  }
  await expect(page.getByRole('heading', { name: 'You can read kana' })).toBeVisible()
  await page.getByRole('link', { name: 'Go to the map' }).click()
  await expect(page.locator('a[href="/lesson/u09l01"]').first()).toBeVisible()
})

test('a check that is not passed starts at the beginning, with no harm', async ({ page }) => {
  await toKanaQuestion(page)
  await press(page, 'Yes, check me')
  for (let i = 0; i < 10; i++) {
    await expect(page.getByText(`Sign ${i + 1} of 10`)).toBeVisible()
    await press(page, 'I do not know')
  }
  await page.getByRole('link', { name: 'Start at the beginning' }).click()
  await expect(page).toHaveURL('/lesson/u01l01')
})

test('the chosen conversations come first', async ({ page }) => {
  await page.goto('/')
  await press(page, 'あ')
  await press(page, 'Continue')
  await press(page, '5 minutes')
  await press(page, 'Daily life')
  await page.goto('/scenes')
  await expect(page.getByRole('listitem').first()).toContainText('At the convenience store')
})

test('it can be skipped', async ({ page }) => {
  await page.goto('/')
  await press(page, 'Skip')
  await expect(page.getByRole('link', { name: 'Start' })).toBeVisible()
})

test.describe('large text', () => {
  test.use({ viewport: { width: 360, height: 640 }, colorScheme: 'dark' })
  test('every step fits and passes axe', async ({ page }) => {
    await page.emulateMedia({ reducedMotion: 'reduce' })
    await page.goto('/start')
    const check = async () => {
      await page.addStyleTag({ content: 'html{font-size:200%}' })
      expect(await page.evaluate(() => document.documentElement.scrollWidth - innerWidth)).toBeLessThanOrEqual(0)
      expect((await new AxeBuilder({ page }).analyze()).violations).toEqual([])
    }
    await check()
    await press(page, 'あ')
    await press(page, 'Continue')
    await check()
    await press(page, '10 minutes')
    await check()
    await press(page, 'Software team')
    await check()
    await press(page, 'Yes, check me')
    await page.getByText('Sign 1 of 10').waitFor()
    await check()
  })
})

test('a browser that keeps nothing is told so, not told it is saved', async ({ page }) => {
  await page.addInitScript(() => Object.defineProperty(window, 'indexedDB', { value: undefined }))
  await toKanaQuestion(page)
  await press(page, 'Yes, check me')
  const sounds: Record<string, string> = await page.evaluate(async () => {
    const ix = await (await fetch('/c/index.json')).json()
    const out: Record<string, string> = {}
    for (let n = 1; n <= 8; n++)
      for (const k of (await (await fetch(`/c/${ix.files[`unit-${n}`]}`)).json()).kana) out[k.ch] = k.ro
    return out
  })
  for (let i = 0; i < 10; i++) {
    await expect(page.getByText(`Sign ${i + 1} of 10`)).toBeVisible()
    await press(page, new RegExp(`^${sounds[await page.locator('[data-sign]').innerText()]}$`))
  }
  await expect(page.getByText('This browser would not save it')).toBeVisible()
})
