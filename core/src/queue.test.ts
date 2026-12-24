import { describe, expect, it } from 'vitest'
import { addDays, type Skill } from './events.ts'
import { due } from './queue.ts'
import { review, type CardS } from './sched.ts'

const D0 = '2026-12-24'
const card = (item: string, skill: Skill = 'recall', day = D0) => review(undefined, item, skill, 3, day)
const many = (n: number, f = (i: number) => `v${String(i).padStart(4, '0')}`) =>
  Array.from({ length: n }, (_, i) => card(f(i)))

describe('the daily list', () => {
  it('is empty when nothing is due', () =>
    expect(due(many(5), addDays(D0, 1))).toEqual({ list: [], all: 0, heavy: false }))
  it('holds what is due today', () => expect(due(many(20), addDays(D0, 3)).list).toHaveLength(20))
  it('stops at the cap after 30 days away, and suggests reviews first', () => {
    const r = due(many(140), addDays(D0, 33))
    expect(r.list).toHaveLength(60)
    expect(r).toMatchObject({ all: 140, heavy: true })
  })
  it('puts the weakest memory first', () => {
    const old = card('v0001', 'recall', addDays(D0, -20))
    expect(due([...many(3, (i) => `v100${i}`), old], addDays(D0, 3)).list[0]!.item).toBe('v0001')
  })
  it('mixes kinds instead of asking all words in a row', () => {
    const cards: CardS[] = [...many(6), ...many(6, (i) => `h_${i}`)]
    const kinds = due(cards, addDays(D0, 3))
      .list.slice(0, 6)
      .map((c) => c.item[0])
    expect(new Set(kinds).size).toBe(2)
  })
  it('keeps words with one meaning at least five cards apart', () => {
    const tw = (i: string) => (i === 'v0000' ? ['v0001'] : i === 'v0001' ? ['v0000'] : [])
    const ids = due(many(20), addDays(D0, 3), { twins: tw }).list.map((c) => c.item)
    expect(Math.abs(ids.indexOf('v0000') - ids.indexOf('v0001'))).toBeGreaterThan(5)
  })
  it('ends even when only twins are due', () => {
    const tw = (i: string) => ['v0000', 'v0001', 'v0002'].filter((x) => x !== i)
    expect(due(many(3), addDays(D0, 3), { twins: tw }).list).toHaveLength(3)
  })
})

describe('a skill that has just opened', () => {
  it('waits behind what the learner has already been asked', () => {
    const fresh: CardS = { ...card('v0001', 'hear'), reps: 0 }
    expect(due([fresh, card('v0002', 'recall')], addDays(D0, 40), { cap: 1 }).list[0]!.item).toBe('v0002')
  })
})
