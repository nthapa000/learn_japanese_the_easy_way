import { describe, expect, it } from 'vitest'
import type { Ev } from './events.ts'
import { dailyCap, session } from './review.ts'
import { points } from './score.ts'

let n = 0
const ev = (p: Partial<Ev>): Ev => ({
  id: `e${++n}`,
  dev: 'd',
  kind: 'review',
  skill: 'read',
  grade: 3,
  data: {},
  at: `2026-01-01T00:00:${String(n).padStart(2, '0')}.000Z`,
  day: '2026-01-01',
  cv: '1',
  ...p,
})
const keys = (evs: Ev[], day = '2026-02-01') => session(evs, day).cards.map((c) => c.key)

describe('a review session', () => {
  it('holds what is due, and leaves out writing until there is a pad', () => {
    const evs = [ev({ item: 'v0101' }), ev({ item: 'h_a', skill: 'write' })]
    expect(keys(evs)).toEqual(['v0101:read'])
    expect(keys(evs, '2026-01-01')).toEqual([])
  })
  it('forgets an answer that was undone', () => {
    const a = ev({ item: 'v0101' })
    const b = ev({ item: 'v0101', day: '2026-02-01', data: { due: true } })
    const undo = ev({ kind: 'setting', grade: undefined, data: { undo: b.id }, day: '2026-02-01' })
    expect(keys([a, b])).toEqual([])
    expect(keys([a, b, undo])).toEqual(['v0101:read'])
    expect(session([a, b, undo], '2026-02-01').done).toBe(0)
    expect(points([a, b, undo])).toBe(points([a]))
  })
  it('moves a skipped card to tomorrow only', () => {
    const evs = [
      ev({ item: 'v0101' }),
      ev({ kind: 'setting', item: 'v0101', grade: undefined, data: { later: true }, day: '2026-02-01' }),
    ]
    expect(keys(evs)).toEqual([])
    expect(keys(evs, '2026-02-02')).toEqual(['v0101:read'])
  })
  it('never asks again about what was marked as known', () => {
    const evs = [ev({ item: 'v0101' }), ev({ kind: 'setting', item: 'v0101', grade: undefined, data: { known: true } })]
    expect(keys(evs, '2027-01-01')).toEqual([])
  })
  it('stops at the daily limit, counting what was already done today', () => {
    const evs = Array.from({ length: 70 }, (_, i) => ev({ item: `v${1000 + i}` }))
    expect(keys(evs)).toHaveLength(60)
    const done = keys(evs)
      .slice(0, 5)
      .map((k) => ev({ item: k.split(':')[0], day: '2026-02-01', data: { due: true } }))
    expect(keys([...evs, ...done])).toHaveLength(55)
    expect(session([...evs, ...done], '2026-02-01').done).toBe(5)
  })
})

describe('the daily amount', () => {
  const many = Array.from({ length: 150 }, (_, i) => ev({ item: `v${1000 + i}` }))
  it('follows the minutes chosen, and is sixty when none were', () => {
    expect([5, 10, 20].map(dailyCap)).toEqual([30, 60, 120])
    expect([undefined, 7, 'x'].map(dailyCap)).toEqual([60, 60, 60])
  })
  it('limits the session', () => {
    expect(session(many, '2026-02-01').cards).toHaveLength(60)
    expect(session(many, '2026-02-01', 30).cards).toHaveLength(30)
    expect(session(many, '2026-02-01', 120).cards).toHaveLength(120)
  })
})
