// the particle switchyard
import AxeBuilder from '@axe-core/playwright'
import { expect, test, type Page } from '@playwright/test'

test.use({ viewport: { width: 360, height: 760 } })

const fits = (page: Page) => page.evaluate(() => document.documentElement.scrollWidth)
const faults = async (page: Page) => (await new AxeBuilder({ page }).analyze()).violations

test('a wrong particle is read back, and the round ends by keyboard', async ({ page }) => {
  await page.emulateMedia({ reducedMotion: 'reduce', colorScheme: 'dark' })
  // what the device voice is asked to say, which is how a wrong sentence sounds
  await page.addInitScript(() => {
    const said: string[] = []
    Object.assign(window, { said })
    // the test stands in for the voice, so it has to reach past the platform rule
    // eslint-disable-next-line no-restricted-properties
    window.speechSynthesis.speak = (u) => void said.push(u.text)
  })
  await page.goto('/')
  await expect(page.getByRole('link', { name: 'Conversations' })).toBeVisible()
  // as if the first lesson of unit 13 had been taken, so there is a full round
  await page.evaluate(
    () =>
      new Promise<void>((done) => {
        const open = indexedDB.open('n5')
        open.onsuccess = () => {
          const tx = open.result.transaction('evs', 'readwrite')
          const at = new Date().toISOString()
          const day = at.slice(0, 10)
          tx.objectStore('evs').add({ id: 'a', dev: 'a', cv: 'a', at, day, kind: 'lesson', item: 'u13l01', data: {} })
          tx.oncomplete = () => {
            open.result.close()
            done()
          }
        }
      }),
  )
  await page.reload()
  await page.getByRole('link', { name: 'Particle switchyard' }).click()
  const switches = page.getByRole('group', { name: 'Switches' }).getByRole('button')
  await expect(switches.first()).toBeVisible()

  // by keyboard, until one is wrong: a first key that happens to be right moves on
  const wrong = page.getByRole('button', { name: 'Hear it again' })
  const next = page.getByRole('button', { name: 'Continue' })
  const end = page.getByRole('heading', { name: 'Round done' })
  let heard = false
  for (let i = 0; i < 80 && !(await end.isVisible()); i++) {
    if (await next.isVisible()) await page.keyboard.press('Enter')
    else await page.keyboard.press(`${(i % 4) + 1}`)
    if (!heard && (await wrong.isVisible())) {
      heard = true
      await expect.poll(() => page.evaluate(() => (window as unknown as { said: string[] }).said.length)).toBe(1)
      expect(await faults(page)).toEqual([])
      expect(await fits(page)).toBeLessThanOrEqual(360)
      await page.evaluate(() => (document.documentElement.style.fontSize = '200%'))
      expect(await fits(page)).toBeLessThanOrEqual(360)
      await page.evaluate(() => (document.documentElement.style.fontSize = ''))
    }
    await page.waitForTimeout(100)
  }
  expect(heard).toBe(true)
  await expect(page.getByText(/of 6 right at the first try/)).toBeVisible()
})
