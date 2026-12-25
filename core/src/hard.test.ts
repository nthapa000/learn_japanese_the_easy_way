import { describe, expect, it } from 'vitest'
import { addDays, type Ev } from './events.ts'
import { session } from './review.ts'
import { points } from './score.ts'
import { replay, type CardS } from './sched.ts'

const D0 = '2026-03-01'
let n = 0
const ev = (kind: Ev['kind'], day: string, rest: Partial<Ev> = {}): Ev => ({
  id: String(++n).padStart(6, '0'),
  dev: 'a',
  kind,
  data: {},
  at: `${day}T10:00:00.${String(n % 1000).padStart(3, '0')}Z`,
  day,
  cv: '1',
  ...rest,
})
const ans = (day: string, item = 'desu', skill: Ev['skill'] = 'recall', grade: Ev['grade'] = 3) =>
  ev('review', day, { item, skill, grade })
const mark = (day: string, hard = true, item = 'desu') => ev('setting', day, { item, data: { hard } })
const skip = (day: string, item = 'desu') => ev('setting', day, { item, data: { later: true } })
const card = (evs: Ev[], day: string, key = 'desu:recall'): CardS => replay(evs, day).get(key)!
// what the scheduler remembers about a card, without the two fields a mark may change
const memory = (c: CardS) => ({ ...c, due: '', hard: '', plain: '', wait: '' })

// what a unit check writes for a miss, and "add to reviews"
const missed = (day: string) => ev('setting', day, { item: 'desu', data: { add: true, soon: true } })
const add = (day: string) => ev('setting', day, { item: 'desu', data: { add: true } })
const know = (day: string) => ev('setting', day, { item: 'desu', data: { known: true } })

// right on D0 and again three days later: the plain card waits 14 days
const D1 = addDays(D0, 3)
const two = () => [ans(D0), ans(D1)]

describe('this one is hard', () => {
  it('comes back sooner than the same card unmarked', () => {
    const plain = card(two(), D1)
    const hard = card([ans(D0), mark(D1), ans(D1)], D1)
    expect(plain.due).toBe(addDays(D1, 14))
    expect(hard.due).toBe(addDays(D1, 7))
  })
  it('works too when marked after the answer', () => {
    expect(card([...two(), mark(D1)], D1).due).toBe(addDays(D1, 7))
  })
  it('is not counted as wrong: the memory of the card is the same', () => {
    const plain = card(two(), D1)
    const evs = [...two(), mark(D1)]
    expect(memory(card(evs, D1))).toEqual(memory(plain))
    expect(points(evs)).toBe(points(two()))
    expect(session(evs, D1).done).toBe(0)
  })
  it('keeps the short wait at later reviews, and halving never piles up', () => {
    const next = addDays(D1, 7)
    const c = card([...two(), mark(D1), mark(D1), ans(next)], next)
    const full = card([...two(), ans(next)], next).gap
    expect(c.due).toBe(addDays(next, Math.ceil(c.gap / 2)))
    expect(c.gap).toBeLessThanOrEqual(full)
  })
  it('lasts 30 days', () => {
    const last = addDays(D1, 30)
    expect(card([...two(), mark(D1), ans(last)], last).due < addDays(last, card([...two(), ans(last)], last).gap)).toBe(
      true,
    )
    const after = addDays(D1, 31)
    const c = card([...two(), mark(D1), ans(after)], after)
    expect(c.due).toBe(addDays(after, c.gap))
  })
  it('never brings a card back on the day it was marked', () => {
    expect(card([ans(D0), mark(D0)], D0).due).toBe(addDays(D0, 2))
    expect(card([ans(D0, 'desu', 'recall', 1), mark(D0)], D0).due).toBe(addDays(D0, 1))
  })
  it('gives the full wait back when the mark is taken off', () => {
    expect(card([...two(), mark(D1), mark(D1, false)], D1).due).toBe(addDays(D1, 14))
    // a card left out until tomorrow stays left out
    const day = addDays(D1, 14)
    const evs = [...two(), mark(day), skip(day), mark(day, false)]
    expect(card(evs, day).due).toBe(addDays(day, 1))
  })
  it('taking the mark off keeps what a unit check asked for later', () => {
    const day = addDays(D1, 2)
    const evs = [...two(), mark(D1), missed(day), mark(day, false)]
    expect(card(evs, day).due).toBe(addDays(day, 1))
  })
  it('does not bring a card put back into reviews on the same day', () => {
    const day = addDays(D1, 10)
    expect(card([...two(), mark(D1), know(day), add(day)], day).due).toBe(addDays(day, 1))
  })
  it('gives the same cards when going on from a snapshot, wherever it was cut', () => {
    const day = addDays(D1, 40)
    const evs = [...two(), mark(D1), ans(addDays(D1, 7)), skip(addDays(D1, 8)), mark(addDays(D1, 9), false)]
    evs.push(mark(addDays(D1, 10)), missed(addDays(D1, 11)), ans(addDays(D1, 12)), ans(day))
    for (let i = 0; i <= evs.length; i++)
      for (let j = i; j <= evs.length; j++) {
        const snap = replay(evs.slice(0, i), day)
        const next = replay(evs.slice(i, j), day, snap)
        expect(replay(evs.slice(j), day, next)).toEqual(replay(evs, day))
      }
  })
  it('covers every skill of the item, also one that opens later', () => {
    const v = (day: string) => ans(day, 'v0001', 'read')
    const evs = [v(D0), mark(D0, true, 'v0001'), v(D1)]
    const hear = card(evs, D1, 'v0001:hear')
    expect(hear.hard).toBe(addDays(D0, 30))
    const up = [...evs, ans(addDays(D1, 1), 'v0001', 'hear')]
    expect(card(up, addDays(D1, 1), 'v0001:hear').due).toBe(addDays(D1, 1 + 2))
    expect(card(evs, D1, 'v0001:read').due).toBe(addDays(D1, 7))
  })
  it('leaves other items alone, and a mark from a wrong clock does nothing', () => {
    expect(card([...two(), mark(D1, true, 'v0001')], D1).due).toBe(addDays(D1, 14))
    expect(card([...two(), mark('2030-01-01')], D1).due).toBe(addDays(D1, 14))
  })
})

describe('skip today', () => {
  it('only moves the card to tomorrow and changes nothing after that', () => {
    const day = addDays(D1, 14)
    const skipped = card([...two(), skip(day)], day)
    expect(skipped.due).toBe(addDays(day, 1))
    expect(memory(skipped)).toEqual(memory(card(two(), day)))
  })
  it('is not undone by a mark', () => {
    const day = addDays(D1, 14)
    expect(card([...two(), mark(D1), skip(day)], day).due).toBe(addDays(day, 1))
  })
})

describe('a marked card and a snapshot', () => {
  it('keeps "I know this" when replay goes on from it', () => {
    const snap = replay([...two(), mark(D1), know(D1)], D1)
    expect(replay([], addDays(D1, 1), snap).get('desu:recall')!.due).toBe('9999-12-31')
  })
})
