import { describe, expect, it } from 'vitest'
import { addDays, type Ev, type Grade } from './events.ts'
import { chance, grade, replay, review, type CardS } from './sched.ts'

const D0 = '2026-12-24'
const LAST = '9999-01-01'
// answers on the day the card falls due, and lists the gaps
const gaps = (grades: Grade[]) => {
  let c: CardS | undefined
  let day = D0
  return grades.map((g) => {
    c = review(c, 'v1', 'recall', g, day)
    day = c.due
    return c.gap
  })
}
const ev = (n: number, item: string, g: Grade, day: string): Ev => ({
  id: String(n).padStart(6, '0'),
  dev: 'a',
  kind: 'review',
  item,
  skill: 'recall',
  grade: g,
  data: {},
  at: `${day}T10:00:00Z`,
  day,
  cv: '1',
})

describe('the gaps in the plan', () => {
  it('right every time', () => expect(gaps([3, 3, 3, 3])).toEqual([3, 14, 45, 45]))
  it('slow every time', () => expect(gaps([2, 2, 2, 2, 2, 2])).toEqual([2, 4, 9, 15, 23, 32]))
  it('one miss brings it back soon', () => expect(gaps([3, 3, 1, 3, 3, 3])).toEqual([3, 14, 2, 5, 13, 29]))
})

describe('replay', () => {
  const evs: Ev[] = []
  let s = 7
  const rnd = () => (s = (s * 16807) % 2147483647) / 2147483647
  for (let i = 0; i < 5000; i++)
    evs.push(
      ev(i, `v${Math.floor(rnd() * 300)}`, (1 + Math.floor(rnd() * 3)) as Grade, addDays(D0, Math.floor(i / 40))),
    )
  const same = (m: Map<string, CardS>) => JSON.stringify([...m].sort(([a], [b]) => (a < b ? -1 : 1)))

  it('gives the same cards from 5,000 actions in any order', () => {
    const want = same(replay(evs, LAST))
    for (let k = 0; k < 3; k++) {
      const mixed = evs
        .map((e) => [rnd(), e] as const)
        .sort((a, b) => a[0] - b[0])
        .map((x) => x[1])
      expect(same(replay(mixed, LAST))).toBe(want)
    }
  })
  it('can go on from a snapshot', () => {
    expect(same(replay(evs.slice(3000), LAST, replay(evs.slice(0, 3000), LAST)))).toBe(same(replay(evs, LAST)))
  })
  it('counts only the first answer of a day', () => {
    const one = replay([ev(1, 'v1', 1, D0)], LAST)
    expect(same(replay([ev(1, 'v1', 1, D0), ev(2, 'v1', 3, D0)], LAST))).toBe(same(one))
  })
})

it('memory fades to 90% by the due day', () => {
  const c = review(undefined, 'v1', 'recall', 3, D0)
  expect(chance(c, addDays(D0, 1))).toBeGreaterThan(chance(c, addDays(D0, 6)))
  expect(chance(c, c.due)).toBeGreaterThan(0.85)
})

describe('the grade', () => {
  it('follows the table', () => {
    expect(grade({ right: true, hint: false, ms: 3000 }, 3000)).toBe(3)
    expect(grade({ right: true, hint: true, ms: 3000 }, 3000)).toBe(2)
    expect(grade({ right: true, hint: false, ms: 9000 }, 3000)).toBe(2)
    expect(grade({ right: false, hint: false, ms: 1000 }, 3000)).toBe(1)
  })
})

describe('skills open one at a time', () => {
  const at = (n: number, skill: Ev['skill'], day: string, g: Grade = 3): Ev => ({ ...ev(n, 'v0001', g, day), skill })
  const keys = (evs: Ev[]) => [...replay(evs, '2027-12-31').keys()].sort()
  it('ignores hearing and recall before reading was right on two days', () => {
    expect(keys([at(1, 'read', D0), at(2, 'hear', D0), at(3, 'recall', D0)])).toEqual(['v0001:read'])
  })
  it('opens hearing after two days, due the next day, then recall', () => {
    const two = [at(1, 'read', D0), at(2, 'read', addDays(D0, 3))]
    expect(replay(two, '2027-12-31').get('v0001:hear')).toMatchObject({ due: addDays(D0, 4), reps: 0 })
    const more = [...two, at(3, 'hear', addDays(D0, 4)), at(4, 'hear', addDays(D0, 8))]
    expect(keys(more)).toEqual(['v0001:hear', 'v0001:read', 'v0001:recall'])
  })
  it('does not count a miss', () => {
    expect(keys([at(1, 'read', D0, 1), at(2, 'read', addDays(D0, 1))])).toEqual(['v0001:read'])
  })
  it('lets writing and sentences through', () => {
    expect(keys([at(1, 'write', D0), { ...at(2, 'recall', D0), item: 'desu' }])).toEqual(['desu:recall', 'v0001:write'])
  })
})

describe('a clock set ahead', () => {
  it('does not freeze a card', () => {
    const evs = [ev(1, 'desu', 3, '2030-01-01'), { ...ev(2, 'desu', 3, D0), skill: 'recall' as const }]
    const one = [...replay(evs, D0).values()]
    expect(one.every((c) => c.last <= addDays(D0, 1))).toBe(true)
    expect(one).toHaveLength(1)
  })
})
