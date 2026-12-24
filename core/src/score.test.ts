import { describe, expect, it } from 'vitest'
import { addDays, type Ev, type Kind } from './events.ts'
import { review } from './sched.ts'
import { bars, finished, nextLesson, points, streak, streakUp } from './score.ts'

const D0 = '2026-12-24'
let n = 0
const ev = (kind: Kind, back: number, more: Partial<Ev> = {}): Ev => {
  const day = addDays(D0, -back)
  return { id: String(++n).padStart(6, '0'), dev: 'a', kind, data: {}, at: `${day}T10:00:00Z`, day, cv: '1', ...more }
}
const days = (...back: number[]) => back.map((b) => ev('review', b))

describe('the streak', () => {
  it('is nothing for a new learner', () => expect(streak([], D0)).toEqual({ days: 0, today: false, frozen: [] }))
  it('counts days in a row', () => expect(streak(days(0, 1, 2, 3), D0).days).toBe(4))
  it('waits for today without breaking', () => expect(streak(days(1, 2), D0)).toMatchObject({ days: 2, today: false }))
  it('forgives two missed days in a week', () =>
    expect(streak(days(0, 1, 3, 5, 6), D0)).toMatchObject({ days: 5, frozen: [addDays(D0, -4), addDays(D0, -2)] }))
  it('breaks at the third', () => expect(streak(days(0, 2, 4, 6, 7), D0).days).toBe(3))
  it('ends after a long gap', () => expect(streak(days(0, 9, 10), D0).days).toBe(1))
  it('is kept by a pause for exams', () => {
    const e = [
      ...days(0, 1, 20, 21),
      ev('setting', 19, { data: { pause: true } }),
      ev('setting', 1, { data: { pause: false } }),
    ]
    expect(streak(e, D0).days).toBe(4)
  })
  it('does not count opening the settings', () => expect(streak([ev('setting', 0)], D0).days).toBe(0))
})

describe('work that makes the streak longer', () => {
  it('gives the new count on the first work of a day', () => expect(streakUp(days(1, 2), D0)).toBe(3))
  it('gives nothing when today is counted already', () => expect(streakUp(days(0, 1), D0)).toBe(0))
  it('gives nothing on a first day, or after a long gap', () => {
    expect(streakUp([], D0)).toBe(0)
    expect(streakUp(days(9), D0)).toBe(0)
  })
  it('keeps counting over a forgiven day', () => expect(streakUp(days(2, 3), D0)).toBe(3))
})

describe('points', () => {
  it('pay more for due recall than for easy repeats', () => {
    expect(points([ev('review', 0, { grade: 3, data: { due: true } })])).toBe(10)
    expect(points([ev('review', 0, { grade: 3 })])).toBe(4)
    expect(points([ev('review', 0, { grade: 1, data: { due: true } })])).toBe(0)
  })
  it('pay a lesson fully once', () =>
    expect(points([ev('lesson', 1, { item: 'u01l01' }), ev('lesson', 0, { item: 'u01l01' })])).toBe(25))
})

it('a bar fills only when memory lasts a week', () => {
  const a = review(undefined, 'v0001', 'recall', 3, D0)
  const b = review(a, 'v0001', 'recall', 3, a.due)
  const all = { signs: [], words: ['v0001', 'v0002'], kanji: [], gram: [] }
  expect(bars([a], all).words).toEqual({ known: 0, met: 1, all: 2 })
  // a week ahead is only a plan: it counts after a week has really been survived
  expect(bars([b], all).words).toEqual({ known: 0, met: 1, all: 2 })
  const c = review(b, 'v0001', 'recall', 3, addDays(b.last, 7))
  expect(bars([c], all).words).toEqual({ known: 1, met: 1, all: 2 })
  // a repeat the next day keeps it, forgetting it does not
  expect(bars([review(c, 'v0001', 'recall', 3, addDays(c.last, 1))], all).words.known).toBe(1)
  expect(bars([review(c, 'v0001', 'recall', 1, addDays(c.last, 1))], all).words.known).toBe(0)
})

describe('what comes next', () => {
  const order = ['a', 'b', 'c', 'd']
  it('starts at the beginning', () => expect(nextLesson(order, new Set())).toBe('a'))
  it('goes on after the last one done, also after a test-out', () =>
    expect(nextLesson(order, new Set(['c']))).toBe('d'))
  it('goes back to the holes at the end', () => expect(nextLesson(order, new Set(['a', 'd']))).toBe('b'))
  it('knows when all is done', () => expect(nextLesson(order, new Set(order))).toBeNull())
  it('does not count a failed check', () =>
    expect(finished([ev('lesson', 0, { item: 'x', data: { pass: false } })]).size).toBe(0))
})

describe('a failed lesson', () => {
  it('earns no lesson points until it is passed', () => {
    const l = (pass: boolean, n: number): Ev => ({
      id: String(n),
      dev: 'a',
      kind: 'lesson',
      item: 'u01l01',
      data: { pass },
      at: '',
      day: '2026-12-24',
      cv: '1',
    })
    expect(points([l(false, 1)])).toBe(0)
    expect(points([l(false, 1), l(true, 2)])).toBe(20)
  })
})

describe('the listening bar', () => {
  it('counts a word only once it has been heard', () => {
    const c = { ...review(undefined, 'v0001', 'hear', 3, D0), reps: 0 }
    expect(bars([c], { signs: [], words: ['v0001'], kanji: [], gram: [] }).hear.met).toBe(0)
  })
})
