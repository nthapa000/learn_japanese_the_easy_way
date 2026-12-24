import AxeBuilder from '@axe-core/playwright'
import { expect, test, type Page } from '@playwright/test'
import { solve } from './pairs.ts'

test.use({ viewport: { width: 360, height: 760 } })

async function reach(page: Page) {
  await page.goto('/lesson/u01l01')
  await expect(page.getByRole('progressbar')).toBeVisible()
  const title = page.getByRole('heading', { name: 'Trace it' })
  const go = page.getByRole('button', { name: /^(Check|Continue|Skip writing)$/ })
  for (let i = 0; i < 100 && !(await title.isVisible()); i++) {
    if ((await go.textContent()) === 'Check') {
      const box = page.getByRole('textbox')
      if (await box.isVisible()) await box.fill(`x${i}`)
      else await page.locator('main button[aria-pressed]:enabled').first().click()
    }
    if (await page.getByRole('group', { name: 'Meanings' }).isVisible()) await solve(page)
    await go.click()
  }
  await expect(title).toBeVisible()
  await page.getByRole('img', { name: /^Writing pad/ }).scrollIntoViewIfNeeded()
}

const step = (page: Page) => page.getByRole('progressbar').getAttribute('aria-valuenow')

// follows the stroke that is being asked for with the mouse
async function draw(page: Page, back = false) {
  const pts = await page.locator('[data-hint]').evaluate((p: SVGPathElement) => {
    const m = p.getScreenCTM()!
    return Array.from({ length: 24 }, (_, i) => {
      const q = p.getPointAtLength((p.getTotalLength() * i) / 23).matrixTransform(m)
      return { x: q.x, y: q.y }
    })
  })
  if (back) pts.reverse()
  await page.mouse.move(pts[0]!.x, pts[0]!.y)
  await page.mouse.down()
  for (const p of pts.slice(1)) await page.mouse.move(p.x, p.y)
  await page.mouse.up()
}

test('a character is traced stroke by stroke', async ({ page }) => {
  await reach(page)
  await expect(page.getByRole('button', { name: 'Skip writing' })).toBeEnabled()
  await draw(page, true)
  await expect(page.getByText(/^Draw from /)).toBeVisible()
  for (let i = 0; i < 6 && (await page.locator('[data-hint]').count()); i++) await draw(page)
  await expect(page.getByText(/is done$/)).toBeVisible()
  const was = await step(page)
  await page.getByRole('button', { name: 'Skip writing' }).click()
  await expect.poll(() => step(page)).not.toBe(was)
})

test('writing can be skipped, and watched first', async ({ page }) => {
  await reach(page)
  await page.getByRole('button', { name: 'Watch how it is drawn' }).click()
  await expect(page.locator('svg path.draw').first()).toBeAttached()
  const was = await step(page)
  await page.getByRole('button', { name: 'Skip writing' }).click()
  await expect.poll(() => step(page)).not.toBe(was)
})

test('the pad has no accessibility faults and does not scroll the page', async ({ page }) => {
  await page.emulateMedia({ reducedMotion: 'reduce', colorScheme: 'dark' })
  await reach(page)
  expect((await new AxeBuilder({ page }).analyze()).violations).toEqual([])
  const pad = page.getByRole('img', { name: /^Writing pad/ })
  expect(await pad.evaluate((e) => getComputedStyle(e).touchAction)).toBe('none')
  expect(await page.evaluate(() => document.documentElement.scrollWidth)).toBeLessThanOrEqual(360)
})

test('a palm resting on the screen does not spoil a stroke', async ({ page }) => {
  await reach(page)
  const pts = await page.locator('[data-hint]').evaluate((p: SVGPathElement) => {
    const m = p.getScreenCTM()!
    return Array.from({ length: 24 }, (_, i) => {
      const q = p.getPointAtLength((p.getTotalLength() * i) / 23).matrixTransform(m)
      return { x: q.x, y: q.y }
    })
  })
  await page.mouse.move(pts[0]!.x, pts[0]!.y)
  await page.mouse.down()
  for (const p of pts.slice(1, 12)) await page.mouse.move(p.x, p.y)
  // a second contact, as a hand laid on the glass would be
  await page.getByRole('img', { name: /^Writing pad/ }).evaluate((svg) => {
    const r = svg.getBoundingClientRect()
    const at = { bubbles: true, pointerId: 99, pointerType: 'touch', isPrimary: true }
    for (const [type, f] of [
      ['pointerdown', 0.9],
      ['pointermove', 0.95],
      ['pointerup', 0.95],
    ] as const)
      svg.dispatchEvent(new PointerEvent(type, { ...at, clientX: r.left + r.width * f, clientY: r.top + r.height * f }))
  })
  for (const p of pts.slice(12)) await page.mouse.move(p.x, p.y)
  await page.mouse.up()
  await expect(page.getByText(/^Stroke 2 of/)).toBeVisible()
})

// follows the next stroke of the faint shape, which is not marked out
async function drawFaint(page: Page) {
  const at = await page.locator('[data-done]').count()
  const pts = await page
    .locator('[data-guide]')
    .nth(at)
    .evaluate((p: SVGPathElement) => {
      const m = p.getScreenCTM()!
      return Array.from({ length: 24 }, (_, i) => {
        const q = p.getPointAtLength((p.getTotalLength() * i) / 23).matrixTransform(m)
        return { x: q.x, y: q.y }
      })
    })
  await page.mouse.move(pts[0]!.x, pts[0]!.y)
  await page.mouse.down()
  for (const p of pts.slice(1)) await page.mouse.move(p.x, p.y)
  await page.mouse.up()
}

test('a new sign is traced twice, then with a fading guide', async ({ page }) => {
  await reach(page)
  const all = async (draws: () => Promise<void>) => {
    for (let i = 0; i < 6 && !(await page.getByText(/is done$/).isVisible()); i++) await draws()
    await expect(page.getByText(/is done$/)).toBeVisible()
  }
  await expect(page.getByText('Trace 1 of 2')).toBeVisible()
  await all(() => draw(page))
  await page.getByRole('button', { name: 'Trace again' }).click()
  await expect(page.getByText('Trace 2 of 2')).toBeVisible()
  await all(() => draw(page))
  await page.getByRole('button', { name: 'Try with a faint guide' }).click()
  await expect(page.getByText('Now with a faint guide')).toBeVisible()
  await expect(page.locator('[data-hint]')).toHaveCount(0)
  await expect(page.getByRole('button', { name: 'Skip writing' })).toBeEnabled()
  await all(() => drawFaint(page))
  await expect(page.getByRole('button', { name: 'Continue' })).toBeEnabled()
})

test('the next round is in sight and takes the keyboard', async ({ page }) => {
  await page.setViewportSize({ width: 360, height: 640 })
  await reach(page)
  for (let i = 0; i < 6 && !(await page.getByText(/is done$/).isVisible()); i++) await draw(page)
  const next = page.getByRole('button', { name: 'Trace again' })
  await expect(next).toBeFocused()
  const bottom = (await next.boundingBox())!
  const bar = (await page.locator('footer').boundingBox())!
  expect(bottom.y + bottom.height).toBeLessThanOrEqual(bar.y)
  await page.keyboard.press('Enter')
  await expect(page.getByText('Trace 2 of 2')).toBeFocused()
})

test('a finished drawing leads on with Continue', async ({ page }) => {
  await reach(page)
  const rounds = [() => draw(page), () => draw(page), () => drawFaint(page)]
  for (const [n, one] of rounds.entries()) {
    for (let i = 0; i < 6 && !(await page.getByText(/is done$/).isVisible()); i++) await one()
    if (n < 2) await page.getByRole('button', { name: /^(Trace again|Try with a faint guide)$/ }).click()
  }
  const was = await step(page)
  await page.getByRole('button', { name: 'Continue' }).click()
  await expect.poll(() => step(page)).not.toBe(was)
})
