import { describe, expect, it } from 'vitest'
import { PAPERS, answer, begin, flag, go, hand, hear, late, newSit, over } from './paper.ts'

const MIN = 60_000
const started = () => begin(newSit(5), 1000)

describe('sitting a mock exam', () => {
  it('has three papers of 20, 40 and 30 minutes', () => {
    expect(PAPERS.map((p) => p.min)).toEqual([20, 40, 30])
  })

  it('starts the clock only when a paper is begun', () => {
    expect(newSit(5).end).toBe(0)
    expect(started().end).toBe(1000 + 20 * MIN)
    // pressing begin again does not give more time
    expect(begin(started(), 9000).end).toBe(1000 + 20 * MIN)
  })

  it('takes an answer, and lets it be changed', () => {
    const s = answer(answer(started(), 'a', 1, 2000), 'a', 3, 3000)
    expect(s.ans).toEqual({ a: 3 })
  })

  it('takes nothing before a paper starts or after its time', () => {
    expect(answer(newSit(5), 'a', 1, 2000).ans).toEqual({})
    const s = answer(started(), 'a', 1, 1000 + 20 * MIN)
    expect(s.ans).toEqual({})
    expect(s).toMatchObject({ n: 1, end: 0 })
  })

  it('rests between papers, with no clock', () => {
    const s = hand(answer(flag(started(), 'a'), 'a', 1, 2000))
    expect(s).toMatchObject({ n: 1, end: 0, at: 0, flags: [], ans: { a: 1 } })
    expect(late(s, 1e12)).toBe(s)
  })

  it('is over after the third paper', () => {
    let s = newSit(5)
    for (let i = 0; i < 3; i++) s = hand(begin(s, i))
    expect(over(s)).toBe(true)
    expect(begin(s, 9).end).toBe(0)
    expect(hand(s)).toBe(s)
  })

  it('flags and unflags a question', () => {
    const s = flag(started(), 'a')
    expect(s.flags).toEqual(['a'])
    expect(flag(s, 'a').flags).toEqual([])
  })

  it('goes back and forth on paper, and only forward by ear', () => {
    expect(go(go(started(), 4), 1).at).toBe(1)
    const ear = begin(hand(begin(hand(started()), 2000)), 3000)
    expect(ear.n).toBe(2)
    expect(go(go(ear, 4), 1).at).toBe(4)
  })

  it('remembers what has been played', () => {
    const s = hear(hear(started(), 'a'), 'a')
    expect(s.heard).toEqual(['a'])
  })
})

describe('one paper on its own', () => {
  it('is over when that paper is in', () => {
    const s = newSit(5, 1)
    expect(s.n).toBe(1)
    expect(begin(s, 0).end).toBe(40 * MIN)
    expect(over(hand(begin(s, 0)))).toBe(true)
  })
})
