import { describe, expect, it } from 'vitest'
import { addDays, type Ev, type Grade } from './events.ts'
import { chance, grade, replay, review, type CardS } from './sched.ts'

const D0 = '2026-12-24'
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
    const want = same(replay(evs))
    for (let k = 0; k < 3; k++) {
      const mixed = evs
        .map((e) => [rnd(), e] as const)
        .sort((a, b) => a[0] - b[0])
        .map((x) => x[1])
      expect(same(replay(mixed))).toBe(want)
    }
  })
  it('can go on from a snapshot', () => {
    expect(same(replay(evs.slice(3000), replay(evs.slice(0, 3000))))).toBe(same(replay(evs)))
  })
  it('counts only the first answer of a day', () => {
    const one = replay([ev(1, 'v1', 1, D0)])
    expect(same(replay([ev(1, 'v1', 1, D0), ev(2, 'v1', 3, D0)]))).toBe(same(one))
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
