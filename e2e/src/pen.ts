// drawing on the pad with the mouse, for the writing tests
import { expect, type Page } from '@playwright/test'
import { solve } from './pairs.ts'

export async function reach(page: Page) {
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

// follows the stroke that is being asked for with the mouse. With `unseen`, the pad shows nothing
export async function draw(page: Page, back = false, unseen = false) {
  if (unseen && !(await page.locator('[data-hint]').count())) return fromData(page)
  const pts = await page.locator('[data-hint]').evaluate((p: SVGPathElement) => {
    const m = p.getScreenCTM()!
    return Array.from({ length: 24 }, (_, i) => {
      const q = p.getPointAtLength((p.getTotalLength() * i) / 23).matrixTransform(m)
      return { x: q.x, y: q.y }
    })
  })
  if (back) pts.reverse()
  await trace(page, pts)
}

async function trace(page: Page, pts: { x: number; y: number }[]) {
  await page.mouse.move(pts[0]!.x, pts[0]!.y)
  await page.mouse.down()
  for (const p of pts.slice(1)) await page.mouse.move(p.x, p.y)
  await page.mouse.up()
}

// follows the next stroke of the faint shape, which is not marked out
export async function drawFaint(page: Page) {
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

export const drawGuide = drawFaint

// draws until the character is finished
export async function finish(page: Page, one: () => Promise<void>) {
  for (let i = 0; i < 12 && !(await page.getByText(/is done$/).isVisible()); i++) await one()
  await expect(page.getByText(/is done$/)).toBeVisible()
}

// with nothing on the pad to follow, the stroke comes from the unit file
async function fromData(page: Page) {
  const at = await page.locator('[data-done]').count()
  const pad = page.getByRole('img', { name: /^Writing pad/ })
  const ch = await pad.getAttribute('data-ch')
  const pts = await page.evaluate(
    async ({ c, i }) => {
      const ix = (await (await fetch('/c/index.json')).json()) as { files: Record<string, string> }
      const u = (await (await fetch(`/c/${ix.files['unit-1']}`)).json()) as { strokes: Record<string, string[]> }
      const svg = document.querySelector('svg[data-ch]') as SVGSVGElement
      const p = document.createElementNS('http://www.w3.org/2000/svg', 'path')
      p.setAttribute('d', u.strokes[c]![i]!)
      svg.append(p)
      const m = p.getScreenCTM()!
      const out = Array.from({ length: 24 }, (_, k) => {
        const q = p.getPointAtLength((p.getTotalLength() * k) / 23).matrixTransform(m)
        return { x: q.x, y: q.y }
      })
      p.remove()
      return out
    },
    { c: ch!, i: at },
  )
  await trace(page, pts)
}
