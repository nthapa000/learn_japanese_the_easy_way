import { describe, expect, it } from 'vitest'
import { addDays, type Ev, type Grade, type Skill } from './events.ts'
import { byHeart, dueWeek, weakest } from './progress.ts'
import { replay } from './sched.ts'
import { split } from './score.ts'

const D0 = '2026-10-01'
let n = 0
const ev = (kind: Ev['kind'], day: string, o: Partial<Ev> = {}): Ev => ({
  id: String(++n).padStart(5, '0'),
  dev: 'a',
  kind,
  data: {},
  at: `${day}T10:00:00.000Z`,
  day,
  cv: '1',
  ...o,
})
const ans = (item: string, day: string, grade: Grade = 3, skill: Skill = 'read') =>
  ev('review', day, { item, skill, grade })
const cards = (evs: Ev[], today = D0) => replay(evs, today).values()

describe('what is behind a bar', () => {
  it('puts every id in one of three lists', () => {
    const evs = [ans('v0001', D0), ans('v0001', addDays(D0, 8)), ans('v0002', D0)]
    const all = { signs: [], words: ['v0001', 'v0002', 'v0003'], kanji: [], gram: [] }
    expect(split(cards(evs, addDays(D0, 8)), all).words).toEqual({
      known: ['v0001'],
      learning: ['v0002'],
      left: ['v0003'],
    })
  })
})

describe('words due this week', () => {
  const add = (item: string, day: string) => ev('setting', day, { item, data: { add: true } })

  it('lists a late word under today, and the rest under their day', () => {
    const got = dueWeek(cards([add('v0001', addDays(D0, -9)), add('v0002', D0)]), D0)
    expect(got).toEqual([
      { day: D0, items: ['v0001'] },
      { day: addDays(D0, 1), items: ['v0002'] },
    ])
  })
  it('counts a word once, on the first day it comes', () => {
    const evs = [ans('v0001', D0), ans('v0001', addDays(D0, 1)), ans('v0001', addDays(D0, 2), 3, 'hear')]
    const got = dueWeek(cards(evs, addDays(D0, 2)), addDays(D0, 2))
    expect(got.flatMap((d) => d.items)).toEqual(['v0001'])
  })
  it('holds seven days, today included', () => {
    const c = [...cards([ans('v0001', D0)])][0]!
    const at = (due: string) => dueWeek([{ ...c, due }], D0).length
    expect([at(addDays(D0, 6)), at(addDays(D0, 7))]).toEqual([1, 0])
  })
  it('leaves out signs, grammar and words marked as known', () => {
    const evs = [
      add('h_a', D0),
      add('desu', D0),
      add('v0001', D0),
      ev('setting', D0, { item: 'v0001', data: { known: true } }),
    ]
    expect(dueWeek(cards(evs), D0)).toEqual([])
  })
})

describe('the weakest ten', () => {
  const all = () => true
  it('puts a miss before a right answer, also on the day of the miss', () => {
    const got = weakest(cards([ans('v0001', D0), ans('v0002', D0, 1)]), D0, all)
    expect(got.map((c) => c.item)).toEqual(['v0002', 'v0001'])
  })
  it('keeps a word just missed on the list, however long it was known', () => {
    const days = [0, 8, 30, 90]
    const old = [...days.map((d) => ans('v0001', addDays(D0, d))), ans('v0001', addDays(D0, 200), 1)]
    const fresh = Array.from({ length: 10 }, (_, i) => ans(`v01${10 + i}`, addDays(D0, 200)))
    const today = addDays(D0, 200)
    expect(weakest(cards([...old, ...fresh], today), today, () => true)[0]!.item).toBe('v0001')
  })
  it('names an item once, by its weakest skill', () => {
    const d = addDays(D0, 2)
    const evs = [ans('v0001', D0), ans('v0001', addDays(D0, 1)), ans('v0001', d, 1, 'hear')]
    expect(weakest(cards(evs, d), d, all).map((c) => [c.item, c.skill])).toEqual([['v0001', 'hear']])
  })
  it('stops at ten', () => {
    const evs = Array.from({ length: 12 }, (_, i) => ans(`v00${10 + i}`, D0))
    expect(weakest(cards(evs), D0, all)).toHaveLength(10)
  })
  it('leaves out what was never asked, marked as known, or has no page in the course', () => {
    const evs = [
      ev('setting', D0, { item: 'v0001', data: { add: true } }),
      ans('v0002', D0, 1),
      ev('setting', D0, { item: 'v0002', data: { known: true } }),
      ans('c_s02-1', D0, 1),
    ]
    expect(weakest(cards(evs), D0, (i) => i.startsWith('v'))).toEqual([])
  })
})

describe('scenes learned by heart', () => {
  const play = (item: string, day: string, data = {}) => ev('scene', day, { item, data })
  const plan = (id: string) => [0, 1, 4, 11].map((d) => play(id, addDays(D0, d)))

  it('takes the first play and all three replays', () => {
    const evs = [...plan('a'), ...plan('b').slice(0, 3)]
    expect(byHeart(evs, ['a', 'b', 'c'])).toEqual({
      heart: ['a'],
      going: [{ id: 'b', due: addDays(D0, 11) }],
      left: ['c'],
    })
  })
  it('does not count four plays on one day, or short plays', () => {
    const evs = [0, 1, 2, 3].flatMap(() => [play('a', D0), play('b', D0, { short: true })])
    expect(byHeart(evs, ['a', 'b'])).toEqual({ heart: [], going: [{ id: 'a', due: addDays(D0, 1) }], left: ['b'] })
  })
})
