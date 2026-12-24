import { describe, expect, it } from 'vitest'
import type { Step } from './lesson.ts'
import { act, judge, restore, results, score, start, type Act, drop } from './player.ts'

const meet: Step = { t: 'meet', id: 'm_a', of: 'kana', item: 'a' }
const q = (id: string, item = id): Step => ({
  t: 'pick',
  id,
  item,
  skill: 'read',
  recall: false,
  ask: '?',
  q: {},
  opts: [],
  ans: 0,
})
const run = (steps: Step[], acts: Act[]) => restore(steps, acts)

describe('lesson player', () => {
  it('walks a meet card with Continue only', () => {
    let s = start([meet, q('1')])
    expect(act(s, 'ok')).toBe(s)
    s = act(s, 'next')
    expect([s.at, s.phase]).toEqual([1, 'ask'])
  })
  it('waits for Continue after a right answer', () => {
    const s = run([q('1'), q('2')], ['ok'])
    expect([s.at, s.phase]).toEqual([0, 'right'])
    expect(act(s, 'ok')).toBe(s)
    expect(act(s, 'next').at).toBe(1)
  })
  it('gives a hint and a second try, and only the first try counts', () => {
    let s = run([q('1')], ['bad'])
    expect(s.phase).toBe('hint')
    expect(act(s, 'next')).toBe(s)
    s = act(s, 'ok')
    expect(s.phase).toBe('right')
    expect(s.log).toEqual([{ item: '1', skill: 'read', right: false }])
    expect(act(s, 'next').phase).toBe('done')
  })
  it('brings a missed question back once, at the end', () => {
    let s = run([q('1'), q('2')], ['bad', 'bad', 'next'])
    expect(s.steps.map((x) => x.id)).toEqual(['1', '2', '1~'])
    s = ['ok', 'next', 'bad', 'bad', 'next'].reduce((x, a) => act(x, a as Act), s)
    expect(s.phase).toBe('done')
    expect(s.steps).toHaveLength(3)
    expect(s.log.map((l) => l.right)).toEqual([false, true])
  })
  it('scores first tries', () => {
    expect(score(run([q('1'), q('2')], ['ok', 'next', 'bad', 'ok', 'next']))).toEqual({ right: 1, all: 2 })
  })
  it('comes back to the same place from the saved answers', () => {
    const acts: Act[] = ['next', 'bad']
    const s = run([meet, q('1')], acts)
    expect([s.at, s.phase, s.log.length]).toEqual([1, 'hint', 1])
  })
  it('is done at once when there is nothing to do', () => {
    expect(start([]).phase).toBe('done')
  })
})

describe('answers', () => {
  const pick = q('1') as Extract<Step, { t: 'pick' }>
  const type: Step = { ...pick, t: 'type', q: {}, ok: ['あ', 'a'], show: 'a' }
  const tiles: Step = { ...pick, t: 'tiles', q: {}, tiles: ['です。', 'ねこ'], ok: 'ねこです', show: 'ねこです。' }
  it('judges each kind of question', () => {
    expect(judge(pick, 0)).toBe(true)
    expect(judge(pick, 1)).toBe(false)
    expect(judge(type, ' A ')).toBe(true)
    expect(judge(type, 'i')).toBe(false)
    expect(judge(tiles, [1, 0])).toBe(true)
    expect(judge(tiles, [0, 1])).toBe(false)
  })
  it('lets a step be left without a score', () => {
    const s = act(start([q('1'), q('2')]), 'skip')
    expect([s.at, s.phase, s.log.length]).toEqual([1, 'ask', 0])
  })
})

describe('what a finished lesson writes down', () => {
  it('writes one lesson line and one review line per item and skill', () => {
    const s = run([q('1'), q('2'), q('3', '1')], ['ok', 'next', 'bad', 'ok', 'next', 'bad', 'ok', 'next'])
    expect(results(s, 'u01l01')).toEqual([
      { kind: 'review', item: '1', skill: 'read', grade: 3, data: {} },
      { kind: 'review', item: '2', skill: 'read', grade: 1, data: {} },
      { kind: 'lesson', item: 'u01l01', data: { pass: false, right: 1, all: 3 } },
    ])
  })
  it('passes a lesson with nothing to score', () => {
    expect(results(run([meet], ['next']), 'x').at(-1)?.data.pass).toBe(true)
  })
})

describe('moving a tile', () => {
  it('puts it before the tile it was dropped on', () => expect(drop([1, 2, 3], 3, 1)).toEqual([3, 1, 2]))
  it('adds a new one at the end', () => expect(drop([1, 2], 5, null)).toEqual([1, 2, 5]))
  it('adds a new one in the middle', () => expect(drop([1, 2], 5, 2)).toEqual([1, 5, 2]))
  it('moves one to the end', () => expect(drop([1, 2, 3], 1, null)).toEqual([2, 3, 1]))
  it('leaves the order alone when dropped on itself', () => expect(drop([1, 2, 3], 2, 2)).toEqual([1, 2, 3]))
})

describe('dropping on the far half of a tile', () => {
  it('puts it after that tile', () => expect(drop([1, 2, 3], 1, 2, true)).toEqual([2, 1, 3]))
  it('puts it last after the last tile', () => expect(drop([1, 2], 1, 2, true)).toEqual([2, 1]))
})
