import type { TillFile, UnitFile } from '@n5/content'
import { resolve } from 'node:path'
import { describe, expect, it } from 'vitest'
import { load, make } from '../../content/src/make.ts'
import { check } from './check.ts'
import type { Ev } from './events.ts'
import { kana, plain } from './ja.ts'
import { amount, GOODS, heardTotal, konbiniOpen, konbiniRound, MOST, packed, price } from './konbini.ts'

const { index, files } = make(load(resolve(import.meta.dirname, '../../content')))
const file = <T>(name: string) => JSON.parse(files[index.files[name]!]!) as T
const till = file<TillFile>('counters')
const words = index.units.filter((u) => u.n <= 20).flatMap((u) => file<UnitFile>(`unit-${u.n}`).words)
const rounds = Array.from({ length: 200 }, (_, i) => konbiniRound(till, words, `s${i}`))

describe('when the counter opens', () => {
  it('opens with a lesson of the unit that teaches counters', () => {
    const units = index.units.map((u) => file<UnitFile>(`unit-${u.n}`))
    expect(units.find((u) => u.gram.some((g) => g.id === 'counters'))!.n).toBe(20)
    const ev = (kind: Ev['kind'], item: string) => ({ id: item, kind, item, data: {} }) as Ev
    expect(konbiniOpen([ev('lesson', 'u19l08'), ev('review', 'u20l01')])).toBe(false)
    expect(konbiniOpen([ev('lesson', 'u20l01')])).toBe(true)
  })
})

describe('amounts and prices, from the course tables', () => {
  it('writes the counter with the reading the table gives', () => {
    expect(amount(till, '本', 3)).toBe('{三本|さんぼん}')
    expect(amount(till, '本', 10)).toBe('{十本|じゅっぽん}')
    expect(amount(till, '枚', 2)).toBe('{二枚|にまい}')
    expect(amount(till, 'つ', 1)).toBe('{一つ|ひとつ}')
    expect(amount(till, 'つ', 10)).toBe('{十|とお}')
    expect(amount(till, '冊', 8)).toBe('{八冊|はっさつ}')
  })
  it('reads hundreds and thousands of yen', () => {
    expect(price(till, 100)).toBe('{百円|ひゃくえん}')
    expect(price(till, 800)).toBe('{八百円|はっぴゃくえん}')
    expect(price(till, 1000)).toBe('{千円|せんえん}')
    expect(price(till, 3600)).toBe('{三千六百円|さんぜんろっぴゃくえん}')
  })
  it('can price the dearest basket the shop can be asked for', () => {
    const [a, b] = GOODS.map((g) => g.yen).sort((x, y) => y - x)
    const most = MOST * (a! + b!)
    expect(most).toBeLessThanOrEqual(9900)
    expect(price(till, most)).not.toContain('undefined')
  })
  it('sells words the course teaches by unit 20', () => {
    for (const g of GOODS) expect(words.find((w) => w.id === g.id)).toBeDefined()
  })
})

describe('a round at the counter', () => {
  it('is four customers with one or two things each, and a shelf of six', () => {
    for (const r of rounds) {
      expect(r.map((c) => c.lines.length)).toEqual([1, 2, 2, 2])
      for (const c of r) {
        expect(c.shelf).toHaveLength(6)
        expect(new Set(c.shelf.map((g) => g.id)).size).toBe(6)
        for (const l of c.lines) expect(c.shelf.map((g) => g.id)).toContain(l.id)
        expect(c.total).toBe(c.lines.reduce((n, l) => n + l.n * GOODS.find((g) => g.id === l.id)!.yen, 0))
      }
    }
  })
  it('orders in the pattern of the course lines', () => {
    const two = rounds[0]![1]!
    expect(plain(two.order)).toMatch(/^.+を.+と、.+を.+ください。$/)
    expect(plain(rounds[0]![0]!.order)).toMatch(/^[^と]+を.+ください。$/)
  })
  it('asks most for counters whose sound changes, 本 above all', () => {
    const all = rounds.flatMap((r) => r.flatMap((c) => c.lines))
    const of = (id: string) => GOODS.find((g) => g.id === id)!.c
    const changed = all.filter(
      (l) => of(l.id) !== 'つ' && till.counters.find((x) => x.counter === of(l.id))!.irregular.includes(l.n),
    )
    expect(changed.length / all.length).toBeGreaterThan(0.6)
    const n = (c: string) => all.filter((l) => of(l.id) === c).length
    for (const c of ['枚', 'つ', '個', '冊']) expect(n('本')).toBeGreaterThan(n(c))
    for (const r of rounds)
      for (const c of r) expect(c.lines.some((l) => ['本', '個', '冊'].includes(of(l.id)))).toBe(true)
  })
  it('takes exactly what was ordered', () => {
    const c = rounds[0]![1]!
    const right = Object.fromEntries(c.lines.map((l) => [l.id, l.n]))
    expect(packed(c, right)).toBe(true)
    expect(packed(c, { ...right, [c.lines[0]!.id]: 0 })).toBe(false)
    const other = c.shelf.find((g) => !(g.id in right))!
    expect(packed(c, { ...right, [other.id]: 1 })).toBe(false)
    expect(packed(c, { ...right, [other.id]: 0 })).toBe(true)
  })
  it('accepts the total in kana, kanji or romaji, and not another number', () => {
    for (const c of rounds[0]!) {
      for (const a of [
        kana(c.say),
        plain(c.say),
        plain(c.yen),
        kana(c.yen),
        `ぜんぶで${kana(c.yen)}`,
        `全部で${plain(c.yen)}`,
      ])
        expect(check(a, c.ok).ok).toBe(true)
      expect(check(kana(price(till, c.total + 100)), c.ok).ok).toBe(false)
      // digits are not the number said
      expect(check(String(c.total), c.ok).ok).toBe(false)
    }
    expect(check('zenbu de happyaku en desu', ['ぜんぶで はっぴゃくえんです']).ok).toBe(true)
  })
  it('takes what a recogniser writes', () => {
    const c = { ...rounds[0]![0]!, total: 1800 }
    for (const t of ['1800円', '全部で1,800円です。', '１８００円', '1800']) expect(heardTotal([t], c)).toBe(true)
    for (const t of ['800円', '18000円', '', '2個で1800']) expect(heardTotal([t], c)).toBe(false)
    expect(heardTotal(['x', plain(rounds[0]![0]!.say)], rounds[0]![0]!)).toBe(true)
  })
  it('is the same round for the same seed', () => {
    expect(konbiniRound(till, words, 's1')).toEqual(rounds[1])
  })
})
