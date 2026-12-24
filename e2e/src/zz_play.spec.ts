// temporary: plays every lesson of units 1 to 16 with the right answers
import { test } from '@playwright/test'
import { appendFileSync } from 'node:fs'
import { load, make } from '../../content/src/make.ts'
import { newLesson, checkLesson } from '../../core/src/lesson.ts'
import { formsOf } from '../../core/src/forms.ts'
import { plain } from '../../core/src/ja.ts'
import { solve } from './pairs.ts'

const { files, index } = make(load(new URL('../../content', import.meta.url).pathname))
const units = Array.from({ length: 16 }, (_, i) => JSON.parse(files[index.files[`unit-${i + 1}`]!]!))
const LOG = '/tmp/w23/play.log'

for (const u of units) {
  const n = u.n
  test(`unit ${n}`, async ({ page }) => {
    test.setTimeout(1_500_000)
    const us = units.slice(0, n)
    let at = ''
    const log = (s: string) => appendFileSync(LOG, `${at}: ${s}\n`)
    page.on('pageerror', (e) => log('pageerror ' + e.message))
    page.on('console', (m) => m.type() === 'error' && log('console ' + m.text()))
    page.on('response', (r) => r.status() >= 400 && log(`${r.status()} ${r.url()}`))
    for (const [i, row] of u.lessons.entries()) {
      if (row.kind !== 'new' && row.kind !== 'check') continue
      const before = [...us.slice(0, -1).flatMap((x: any) => x.lessons), ...u.lessons.slice(0, i)]
      const pool = {
        words: us.flatMap((x: any) => x.words),
        kana: new Set<string>(before.flatMap((l: any) => l.kana)),
        kanji: us.flatMap((x: any) => x.kanji),
        gram: us.flatMap((x: any) => x.gram),
        forms: formsOf(us, [...before, row]),
      }
      const steps: any[] = row.kind === 'check' ? checkLesson(u, pool, row.id) : newLesson(row, u, pool)
      at = row.id
      await page.goto(`/lesson/${row.id}`)
      const bar = page.getByRole('progressbar')
      const go = page.locator('form > footer button[type=submit]')
      for (let k = 0; k < steps.length; k++) {
        const s = steps[k]
        at = `${row.id} #${k} ${s.t}`
        await page.waitForFunction(
          (v) => document.querySelector('[role=progressbar]')?.getAttribute('aria-valuenow') === v,
          String(k),
          { timeout: 15_000 },
        )
        const bad = await page.evaluate(() => {
          const t = document.querySelector('main')!.innerText
          return [document.documentElement.scrollWidth - innerWidth, /[{}|]|undefined|NaN|\[object/.test(t) ? t : ''] as const
        })
        if (bad[0] > 0) log(`wide by ${bad[0]}`)
        if (bad[1]) log(`text ${bad[1]}`)
        const main = page.locator('form > main')
        if (s.t === 'meet' || s.t === 'echo' || s.t === 'trace') {
          await go.click()
        } else if (s.t === 'match') {
          await solve(page)
          await go.click()
        } else {
          if (s.t === 'type') await main.getByRole('textbox').fill(s.ok.at(-1))
          else if (s.t === 'tiles') {
            const want: string = s.also?.[0] ?? s.ok
            const bare = s.tiles.map((x: string) => plain(x).replace(/[。、]/g, ''))
            const find = (rest: string, used: number[]): number[] | null => {
              if (!rest) return used
              for (let j = 0; j < bare.length; j++)
                if (!used.includes(j) && rest.startsWith(bare[j])) {
                  const r = find(rest.slice(bare[j].length), [...used, j])
                  if (r) return r
                }
              return null
            }
            const order = find(want, [])!
            const names = await page.locator('[data-row=bank] button').allInnerTexts()
            if (names.length !== s.tiles.length) log(`tiles ${names.length} shown, ${s.tiles.length} made`)
            const left = s.tiles.map((_: string, j: number) => j)
            for (const j of order) {
              await page.locator('[data-row=bank] button').nth(left.indexOf(j)).click()
              left.splice(left.indexOf(j), 1)
            }
          } else await main.locator('button[aria-pressed]').nth(s.ans).click()
          await go.click()
          const state = await page
            .locator('[aria-live=polite] p.font-head')
            .first()
            .textContent({ timeout: 2000 })
            .catch(() => null)
          if (state !== null && state !== 'Right') log(`judged ${state} for ${JSON.stringify(s)}`)
          // a right answer often moves on by itself
          await page.waitForTimeout(150)
          if ((await bar.getAttribute('aria-valuenow').catch(() => null)) === String(k))
            await go.click({ timeout: 3000 }).catch(() => {})
        }
      }
      at = row.id
      const end = page.getByRole('heading', { name: /Lesson done|Nearly there/ })
      await end.waitFor()
      const text = await page.locator('main').innerText()
      const m = /(\d+) of (\d+) right/.exec(text)
      if (!m || m[1] !== m[2]) log(`end ${text.replace(/\n/g, ' ')}`)
      appendFileSync(LOG, `ok ${row.id} ${steps.length}\n`)
    }
  })
}
