import type { UnitFile } from '@n5/content'
import { resolve } from 'node:path'
import { describe, expect, it } from 'vitest'
import { load, make } from '../../content/src/make.ts'
import type { Ev } from './events.ts'
import { points, finished, nextLesson } from './score.ts'
import { kanaCheck, knowsKana, testOut } from './start.ts'

const { index, files } = make(load(resolve(import.meta.dirname, '../../content')))
const units = index.units.map((u) => JSON.parse(files[index.files[`unit-${u.n}`]!]!) as UnitFile)
const early = units.slice(0, 8)

describe('the kana check', () => {
  const qs = kanaCheck(early, 'x')
  const kana = early.flatMap((u) => u.kana)

  it('asks ten signs, half of each script, none twice', () => {
    expect(qs.length).toBe(10)
    expect(new Set(qs.map((q) => q.ch)).size).toBe(10)
    const script = qs.map((q) => kana.find((k) => k.ch === q.ch)!.script)
    expect(script.filter((s) => s === 'hiragana').length).toBe(5)
  })
  it('gives three different sounds, one of them right', () => {
    for (let n = 0; n < 50; n++)
      for (const q of kanaCheck(early, `s${n}`)) {
        expect(new Set(q.opts).size).toBe(3)
        expect(q.opts[q.ans]).toBe(kana.find((k) => k.ch === q.ch)!.ro)
      }
  })
  it('passes at eight of ten', () => expect([knowsKana(7), knowsKana(8)]).toEqual([false, true]))

  it('moves a learner past the kana units without paying points', () => {
    const evs = testOut(early).map((e, i): Ev => ({
      ...e,
      id: `${i}`,
      dev: 'd',
      cv: 'v',
      at: '2026-12-24T10:00:00.000Z',
      day: '2026-12-24',
    }))
    const order = units.flatMap((u) => u.lessons.map((l) => l.id))
    expect(nextLesson(order, finished(evs))).toBe(units[8]!.lessons[0]!.id)
    expect(points(evs)).toBe(0)
  })
})
