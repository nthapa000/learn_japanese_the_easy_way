import { describe, expect, it } from 'vitest'
import type { UnitFile } from '@n5/content'
import type { Ev } from './events.ts'
import { byEar, ladderLine, ladderOf } from './ladder.ts'
import type { Step } from './lesson.ts'
import { replay } from './sched.ts'
import { streak, streakUp } from './score.ts'

const unit = {
  kana: [{ id: 'h_a', ch: 'あ', ro: 'a' }],
  words: [{ id: 'v0001', w: '私', k: 'わたし', en: 'I', hi: 'मैं' }],
  sents: [{ id: 's1', m: '{私|わたし}です。', en: 'It is me.' }],
  talk: { lines: [{ id: 't-1', m: 'いち', en: 'one' }] },
} as unknown as UnitFile

const ask = (item: string, snd?: string, skill = 'hear') =>
  ({ t: 'pick', id: 'q', item, skill, q: { ...(snd && { snd }) } }) as unknown as Step

describe('a line that was heard', () => {
  it('is a listening question with a sound', () => {
    expect(byEar(ask('v0001', 'v0001'))).toBe(true)
    expect(byEar(ask('v0001', 'v0001', 'read'))).toBe(false)
    expect(byEar(ask('v0001'))).toBe(false)
    expect(byEar({ t: 'echo', id: 'e', item: 'g', snd: 's1' } as unknown as Step)).toBe(false)
  })
  it('takes its words from the course', () => {
    expect(ladderOf([unit], ask('v0001', 'v0001'))).toEqual({
      item: 'v0001',
      snd: 'v0001',
      m: '{私|わたし}',
      en: 'I',
      hi: 'मैं',
    })
    // the second voice says the same word
    expect(ladderOf([unit], ask('v0001', 'v0001-b'))).toMatchObject({ snd: 'v0001-b', m: '{私|わたし}' })
    expect(ladderOf([unit], ask('h_a', 'k_a'))).toEqual({ item: 'h_a', snd: 'k_a', m: 'あ', en: 'a' })
    expect(ladderOf([unit], ask('desu', 's1'))).toMatchObject({ item: 'desu', m: '{私|わたし}です。', en: 'It is me.' })
    expect(ladderOf([unit], ask('t-1', 't-1'))).toMatchObject({ m: 'いち', en: 'one' })
    expect(ladderOf([unit], ask('v0001', 'gone'))).toBeNull()
    expect(ladderOf([unit], ask('v0001', 'v0001', 'read'))).toBeNull()
  })
})

let n = 0
const ev = (day: string, rest: Partial<Ev>): Ev => ({
  id: String(++n).padStart(6, '0'),
  dev: 'a',
  kind: 'review',
  data: {},
  at: `${day}T10:00:00.000Z`,
  day,
  cv: '1',
  ...rest,
})
const heard = (day: string, item = 'h_a') => ev(day, ladderLine(item))
const answer = (day: string, grade: 1 | 3, item = 'h_a') => ev(day, { item, skill: 'hear', grade })
const card = (evs: Ev[], key = 'h_a:hear') => replay(evs, '2026-03-20').get(key)

describe('a finished ladder', () => {
  // a lesson writes its answers only when it ends, so a ladder can be the one line of a missed day
  it('never moves a card, so a miss cannot turn into a success', () => {
    const before = card([answer('2026-03-01', 3)])
    expect(card([answer('2026-03-01', 3), heard('2026-03-10')])).toEqual(before)
    const miss = answer('2026-03-10', 1)
    expect(card([answer('2026-03-01', 3), miss, heard('2026-03-10')])).toEqual(card([answer('2026-03-01', 3), miss]))
  })
  it('makes no card, as a line of talk could never be asked', () => {
    expect(card([heard('2026-03-10', 't-1')], 't-1:hear')).toBeUndefined()
    expect(card([heard('2026-03-10', 'v0001')], 'v0001:hear')).toBeUndefined()
  })
  // written part way through a lesson, before the lesson itself is counted
  it('does not hide the new streak count from the lesson it was climbed in', () => {
    expect(streakUp([answer('2026-03-09', 3), heard('2026-03-10')], '2026-03-10')).toBe(2)
  })
  it('still counts an earlier day whose one line is a ladder', () => {
    expect(streakUp([answer('2026-03-08', 3), heard('2026-03-09')], '2026-03-10')).toBe(3)
  })
  it('is a day of work', () => {
    expect(streak([heard('2026-03-10', 't-1')], '2026-03-10').days).toBe(1)
  })
})
