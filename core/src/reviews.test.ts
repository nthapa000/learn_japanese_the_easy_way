import { describe, expect, it } from 'vitest'
import type { Ev } from './events.ts'
import { replay } from './sched.ts'
import { reach, session } from './review.ts'

let n = 0
const ev = (kind: Ev['kind'], day: string, rest: Partial<Ev> = {}): Ev => ({
  id: String(++n).padStart(6, '0'),
  dev: 'a',
  kind,
  data: {},
  at: `${day}T10:00:00.000Z`,
  day,
  cv: '1',
  ...rest,
})
const add = (item: string, day: string, u = 3) => ev('setting', day, { item, data: { add: true, u } })

describe('a word added to reviews', () => {
  it('comes up the next day, to be read', () => {
    const evs = [add('v0001', '2026-03-01')]
    expect(session(evs, '2026-03-01').cards).toEqual([])
    expect(session(evs, '2026-03-02').cards.map((c) => c.key)).toEqual(['v0001:read'])
  })
  it('asks a grammar point to be produced, as lessons do', () => {
    expect(session([add('desu', '2026-03-01')], '2026-03-02').cards.map((c) => c.key)).toEqual(['desu:recall'])
  })
  it('leaves a card that is already there as it was', () => {
    const seen = ev('review', '2026-03-01', { item: 'v0001', skill: 'read', grade: 3 })
    const due = replay([seen], '2026-03-02').get('v0001:read')!.due
    expect(replay([seen, add('v0001', '2026-03-02')], '2026-03-02').get('v0001:read')!.due).toBe(due)
  })
  it('brings back one that was marked as known', () => {
    const evs = [ev('setting', '2026-03-01', { item: 'v0001', data: { known: true } }), add('v0001', '2026-03-02')]
    expect(session(evs, '2026-03-03').cards).toHaveLength(1)
  })
  it('comes up tomorrow when it had a card before being marked as known', () => {
    const evs = [
      ev('review', '2026-03-01', { item: 'v0001', skill: 'read', grade: 3 }),
      ev('setting', '2026-03-02', { item: 'v0001', data: { known: true } }),
      add('v0001', '2026-03-20'),
    ]
    expect(replay(evs, '2026-03-20').get('v0001:read')!.due).toBe('2026-03-21')
  })
  it('is not called remembered at its first answer, however late', () => {
    const evs = [add('v0001', '2026-03-01'), ev('review', '2026-03-20', { item: 'v0001', skill: 'read', grade: 3 })]
    expect(replay(evs, '2026-03-20').get('v0001:read')!.held).toBe(0)
  })
  it('can be undone', () => {
    const a = add('v0001', '2026-03-01')
    expect(session([a, ev('setting', '2026-03-01', { data: { undo: a.id } })], '2026-03-02').cards).toEqual([])
  })
})

describe('the units a review needs', () => {
  it('reaches the last lesson taken or word added', () => {
    expect(reach([])).toBe(0)
    expect(reach([ev('lesson', '2026-03-01', { item: 'u02l01' })])).toBe(2)
    expect(reach([ev('lesson', '2026-03-01', { item: 'u02l01' }), add('v0700', '2026-03-01', 30)])).toBe(30)
  })
})
