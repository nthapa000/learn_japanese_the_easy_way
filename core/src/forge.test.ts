import type { UnitFile } from '@n5/content'
import { readFileSync } from 'node:fs'
import { resolve } from 'node:path'
import { describe, expect, it } from 'vitest'
import { load, make } from '../../content/src/make.ts'
import { check } from './check.ts'
import type { Ev } from './events.ts'
import { FORGE_UNIT, forgeForms, forgeOpen, forgeSteps, FURNACES } from './forge.ts'

const root = resolve(import.meta.dirname, '../../content')
const { index, files } = make(load(root))
const units = index.units.map((u) => JSON.parse(files[index.files[`unit-${u.n}`]!]!) as UnitFile)
const words = units.flatMap((u) => u.words)
const pack = JSON.parse(readFileSync(resolve(root, 'pack/json/conjugations.json'), 'utf8')) as {
  vocab_id: string
  group: string
  forms: Record<string, string>
  kana_forms: Record<string, string>
}[]
const all = forgeForms(units, new Set(['u33l01', ...units.flatMap((u) => u.lessons.map((l) => l.id))]))

describe('which verbs go to the forge', () => {
  it('has none before the て form lesson', () => {
    expect(forgeForms(units, new Set())).toEqual([])
    expect(forgeForms(units, new Set(['u20l01']))).toEqual([])
  })
  it('opens with the verbs met up to the て form lesson, and no other word', () => {
    const got = forgeForms(units, new Set(['u21l01']))
    const lessons = units.flatMap((u) => u.lessons)
    const met = new Set(lessons.slice(0, lessons.findIndex((l) => l.id === 'u21l01') + 1).flatMap((l) => l.words))
    expect(got.length).toBeGreaterThan(20)
    expect(got.every((f) => f.type === 'verb' && met.has(f.id))).toBe(true)
  })
  it('is opened by the unit that teaches the form', () => {
    expect(units.find((u) => u.gram.some((g) => g.id === 'te_kudasai'))!.n).toBe(FORGE_UNIT)
    const ev = (kind: Ev['kind'], item: string) => ({ id: item, kind, item, data: {} }) as Ev
    expect(forgeOpen([ev('lesson', 'u20l08')])).toBe(false)
    expect(forgeOpen([ev('review', 'u21l01')])).toBe(false)
    expect(forgeOpen([ev('lesson', 'u21l01')])).toBe(true)
  })
})

describe('a round at the forge', () => {
  const steps = forgeSteps(all, words, 'a')
  const pairs = Array.from({ length: steps.length / 2 }, (_, i) => [steps[2 * i]!, steps[2 * i + 1]!] as const)

  it('picks a furnace, then changes the same verb', () => {
    expect(pairs).toHaveLength(6)
    expect(new Set(pairs.map(([p]) => p.item)).size).toBe(6)
    for (const [p, t] of pairs) {
      expect(p.t).toBe('pick')
      expect(t.t).toBe('type')
      expect(t.item).toBe('te_kudasai')
      expect(t.q.m).toBe(p.q.m)
    }
  })
  it('keeps the verb in the furnace and the answer the pack gives', () => {
    for (let n = 0; n < 40; n++) {
      const s = forgeSteps(all, words, `s${n}`)
      for (let i = 0; i < s.length; i += 2) {
        const [p, t] = [s[i]!, s[i + 1]!]
        if (p.t !== 'pick' || t.t !== 'type') throw new Error('wrong kind')
        const row = pack.find((x) => x.vocab_id === p.item)!
        expect(FURNACES[p.ans]!.id).toBe(row.group)
        expect(check(row.forms['te']!, t.ok).ok).toBe(true)
        expect(check(row.kana_forms['te']!, t.ok).ok).toBe(true)
        expect(check(row.kana_forms['dictionary']!, t.ok).ok).toBe(false)
      }
    }
  })
  it('uses every furnace, the irregular one once', () => {
    for (let n = 0; n < 40; n++) {
      const s = forgeSteps(all, words, `s${n}`)
      const got = s.flatMap((x) => (x.t === 'pick' ? [FURNACES[x.ans]!.id] : []))
      expect(new Set(got).size).toBe(3)
      expect(got.filter((g) => g === 'irregular')).toHaveLength(1)
    }
  })
  it('leaves the review plan alone', () => {
    expect(steps.every((s) => s.once)).toBe(true)
  })
  it('is the same round for the same seed, and short when few verbs are met', () => {
    expect(forgeSteps(all, words, 'a')).toEqual(steps)
    expect(forgeSteps(all.slice(0, 2), words, 'a')).toHaveLength(4)
    expect(forgeSteps([], words, 'a')).toEqual([])
  })
})
