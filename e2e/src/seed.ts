import type { Page } from '@playwright/test'

// puts the learner in a unit, as a test-out would: one finished lesson just before it.
// The app makes its own store first, so only a line is added
export async function atUnit(page: Page, unit: number) {
  await page.goto('/scenes')
  await page.getByRole('searchbox').waitFor()
  await page.evaluate(async (unit) => {
    const ix = await (await fetch('/c/index.json')).json()
    const l = ix.units[unit - 2].lessons.findLast((x: { kind: string }) => x.kind === 'check' || x.kind === 'use')
    const day = new Date().toISOString().slice(0, 10)
    await new Promise<void>((done, fail) => {
      const open = indexedDB.open('n5')
      open.onsuccess = () => {
        const tx = open.result.transaction('evs', 'readwrite')
        // put, not add: a test may break add on purpose
        tx.objectStore('evs').put({
          id: 'seed',
          dev: 'e2e',
          kind: 'lesson',
          item: l.id,
          data: { pass: true, out: true },
          at: `${day}T00:00:00.000Z`,
          day,
          cv: ix.v,
        })
        tx.oncomplete = () => {
          open.result.close()
          done()
        }
        tx.onerror = () => fail(tx.error)
      }
    })
  }, unit)
}
