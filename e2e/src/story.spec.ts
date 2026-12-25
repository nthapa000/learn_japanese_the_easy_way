// the scene and game lesson of a unit
import AxeBuilder from '@axe-core/playwright'
import { expect, test, type Page } from '@playwright/test'

test.beforeEach(async ({ page }) => {
  await page.addInitScript(() =>
    Object.assign(window, { SpeechRecognition: undefined, webkitSpeechRecognition: undefined }),
  )
})

const narrow = () => document.documentElement.scrollWidth

// plays whatever the screen asks, not always rightly, until the curtain
async function play(page: Page) {
  const done = page.getByRole('heading', { name: /You got there|A clean run/ })
  const main = page.locator('footer .btn-main')
  for (let n = 0; n < 400; n++) {
    await done.or(main.first()).or(page.locator('main [data-opt]')).first().waitFor()
    if (await done.isVisible()) return
    const opt = page.locator('main [data-opt]:enabled:not([aria-pressed="true"])').first()
    const tile = page.locator('[data-row="bank"] button:enabled').first()
    if (await opt.isVisible()) await opt.click()
    else if (await tile.isVisible()) await tile.click()
    else await main.click()
  }
  throw new Error('the scene never ended')
}

test('a word tapped in a unit scene does not lead away from it', async ({ page }) => {
  await page.goto('/story/u12l08')
  await page.locator('main button.word').first().click()
  await expect(page.getByRole('dialog')).toBeVisible()
  await expect(page.getByRole('link', { name: 'More about this word' })).toHaveCount(0)
})

for (const [id, after, row] of [
  ['u01l04', 'u01l05', '1. First sounds'],
  ['u12l08', 'u12l09', '12. A normal day'],
] as const)
  test(`${id}: the scene is played, marked done and leads on`, async ({ page }) => {
    test.slow()
    await page.goto(`/lesson/${id}`)
    await expect(page.getByRole('heading', { level: 1 })).toHaveText(/Watch and listen/)
    await play(page)
    await expect(page.getByRole('link', { name: 'Continue' })).toHaveAttribute('href', `/lesson/${after}`)
    expect((await new AxeBuilder({ page }).analyze()).violations).toEqual([])
    await page.emulateMedia({ colorScheme: 'dark' })
    await page.evaluate(() => (document.documentElement.style.fontSize = '200%'))
    expect(await page.evaluate(narrow)).toBeLessThanOrEqual(360)
    await page.evaluate(() => (document.documentElement.style.fontSize = ''))
    await page.emulateMedia({ colorScheme: 'light' })
    if (id === 'u01l04') await page.screenshot({ path: '../docs/progress/img/story-end.png' })
    await page.getByRole('link', { name: 'Back to the course' }).click()
    const unit = page.locator('details', { has: page.locator('summary', { hasText: row }) })
    if (!(await unit.getAttribute('open').then((x) => x !== null))) await unit.locator('summary').click()
    await expect(unit.getByRole('link', { name: /Scene and game/ })).toContainText('Done')
  })
