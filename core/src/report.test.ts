import type { Quest, Word } from '@n5/content'
import { describe, expect, it } from 'vitest'
import { newSit, type Sit } from './paper.ts'
import { paperSteps, report, standing, weak } from './report.ts'

const t = (text: string) => ({ text, markup: text, kana: text })
const q = (id: string, paper: Quest['paper'], extra: Partial<Quest>): Quest => ({
  id,
  paper,
  part: 'x',
  type: 'choose_reading',
  why: `why ${id}`,
  prompt: t('[本]です'),
  options: [t('ほん'), t('もと'), t('ぽん')],
  ...extra,
})
const qs = [
  q('a', 'Vocabulary', {}),
  q('b', 'Vocabulary', { type: 'choose_word', prompt: t('[みず]を'), options: [t('水'), t('木'), t('氷')] }),
  q('c', 'Listening', { type: 'dialogue_reply', prompt: t('どうも'), options: [t('はい'), t('いいえ'), t('では')] }),
]
// the right or a wrong choice for each question, as the sitting shuffled them
const sat = (right: Record<string, boolean>): Sit => {
  const s = newSit(7)
  for (const n of [0, 2])
    for (const step of paperSteps(qs, 'x1', s.k, n))
      if (step.t === 'pick' && step.id in right) s.ans[step.id] = right[step.id] ? step.ans : (step.ans + 1) % 3
  return { ...s, n: 3 }
}

describe('the score report', () => {
  it('scales each of the two sections to its own maximum', () => {
    const r = report(qs, sat({ a: true, b: false, c: true }), 'x1')
    expect(r.sections.map((s) => [s.right, s.of, s.score, s.max])).toEqual([
      [1, 2, 60, 120],
      [1, 1, 60, 60],
    ])
    expect(r.total).toBe(120)
  })

  it('lists what was wrong or left empty, with the answer and the reason', () => {
    const r = report(qs, sat({ a: false, c: true }), 'x1')
    expect(r.wrong.map((w) => [w.id, w.n, w.answer, w.why])).toEqual([
      ['a', 1, 'ほん', 'why a'],
      ['b', 2, '水', 'why b'],
    ])
    expect(r.wrong[0]!.yours).toBeTruthy()
    expect(r.wrong[0]!.yours).not.toBe('ほん')
    expect(r.wrong[1]!.yours).toBeUndefined()
  })

  it('calls it clear, close or not yet, with room either side of the pass marks', () => {
    expect(standing(120, 60)).toBe('pass')
    expect(standing(73, 25)).toBe('pass')
    expect(standing(60, 24)).toBe('close') // above 80 in all, but not by much
    expect(standing(50, 30)).toBe('close')
    expect(standing(30, 40)).toBe('close') // one section a little under its mark
    expect(standing(25, 60)).toBe('no') // one section far under
    expect(standing(40, 20)).toBe('no')
  })

  it('picks the course words behind the wrong word questions', () => {
    const w = (id: string, w: string, k: string) => ({ id, w, k }) as Word
    const words = [w('v1', '本', 'ほん'), w('v2', '水', 'みず'), w('v3', '木', 'き')]
    const r = report(qs, sat({ a: false, b: false }), 'x1')
    expect(weak(r.wrong, words)).toEqual(['v1', 'v2'])
    expect(weak(report(qs, sat({ a: true, b: true }), 'x1').wrong, words)).toEqual([])
  })
})
