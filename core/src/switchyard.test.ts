import type { UnitFile } from '@n5/content'
import { resolve } from 'node:path'
import { describe, expect, it } from 'vitest'
import { load, make } from '../../content/src/make.ts'
import type { Ev } from './events.ts'
import { gapOf } from './lesson.ts'
import { seeded } from './rnd.ts'
import { saidAs, SWITCH_UNIT, switchOpen, switchSents, switchSteps } from './switchyard.ts'

const { index, files } = make(load(resolve(import.meta.dirname, '../../content')))
const units = index.units.map((u) => JSON.parse(files[index.files[`unit-${u.n}`]!]!) as UnitFile)
const lessons = units.flatMap((u) => u.lessons)
const sents = units.flatMap((u) => u.sents)
const all = switchSents(units, new Set(lessons.map((l) => l.id)))

describe('which sentences reach the switchyard', () => {
  it('has none before a sentence with a particle is taught', () => {
    expect(switchSents(units, new Set())).toEqual([])
    expect(switchSents(units, new Set(['u01l01']))).toEqual([])
  })
  it('keeps to the rules met up to the furthest lesson taken', () => {
    const got = switchSents(units, new Set(['u09l03']))
    const met = new Set(lessons.slice(0, lessons.findIndex((l) => l.id === 'u09l03') + 1).flatMap((l) => l.gram))
    expect(got.length).toBeGreaterThan(0)
    expect(got.every((s) => met.has(s.g))).toBe(true)
  })
  it('is opened by the first unit with a particle to choose', () => {
    expect(units.find((u) => u.sents.some((s) => gapOf(s, seeded('x'))))!.n).toBe(SWITCH_UNIT)
    const ev = (kind: Ev['kind'], item: string) => ({ id: item, kind, item, data: {} }) as Ev
    expect(switchOpen([ev('lesson', 'u08l01')])).toBe(false)
    expect(switchOpen([ev('review', 'u09l01')])).toBe(false)
    expect(switchOpen([ev('lesson', 'u09l01')])).toBe(true)
  })
})

describe('a round at the switchyard', () => {
  const steps = switchSteps(all, 'a')

  it('asks six sentences with the particle exercise, none twice', () => {
    expect(steps).toHaveLength(6)
    expect(steps.every((s) => s.t === 'part')).toBe(true)
    expect(new Set(steps.map((s) => s.snd)).size).toBe(6)
    expect(new Set(steps.map((s) => s.id)).size).toBe(6)
  })
  it('says the pack sentence for the right particle, and another for a wrong one', () => {
    for (let n = 0; n < 20; n++)
      for (const s of switchSteps(all, `s${n}`)) {
        const row = sents.find((x) => x.id === s.snd)!
        expect(saidAs(s, s.ans)).toBe(row.m)
        for (let i = 0; i < s.opts.length; i++) if (i !== s.ans) expect(saidAs(s, i)).not.toBe(row.m)
      }
  })
  it('takes turns between particles, so one does not fill the round', () => {
    for (let n = 0; n < 40; n++) {
      const got = switchSteps(all, `s${n}`).map((s) => s.opts[s.ans])
      expect(new Set(got).size).toBe(6)
    }
  })
  it('leaves the review plan alone', () => {
    expect(steps.every((s) => s.once)).toBe(true)
  })
  it('is the same round for the same seed, and short when few sentences are met', () => {
    expect(switchSteps(all, 'a')).toEqual(steps)
    expect(switchSteps(all.slice(0, 2), 'a').length).toBeLessThanOrEqual(2)
    expect(switchSteps([], 'a')).toEqual([])
  })
})
