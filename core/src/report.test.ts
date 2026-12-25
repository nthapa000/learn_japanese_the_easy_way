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

  it('counts only the paper that was sat, when it was one', () => {
    const s = { ...newSit(7, 2), n: 3 }
    const r = report(qs, s, 'x0')
    expect(r.one).toEqual({ name: 'Listening', right: 0, of: 1 })
    expect(r.wrong.map((w) => w.id)).toEqual(['c'])
  })

  it('says which blank, shows where the star stood, and what was heard first', () => {
    const extra = [
      q('g', 'Grammar and Reading', { type: 'particle_slot', prompt: undefined, passage: t('A (1) B (2)'), gap: 2 }),
      q('s', 'Grammar and Reading', {
        type: 'find_the_star',
        prompt: undefined,
        options: undefined,
        lead: t('あそこで'),
        chunks: [t('本を'), t('よんで'), t('いる'), t('人が')],
        tail: t('田中さんです。'),
        order: [0, 1, 2, 3],
        star_position: 3,
      }),
      q('h', 'Listening', {
        type: 'listen_for_task',
        setting: t('きっさてんで'),
        script: [{ ...t('コーヒーを'), who: 'man' }],
      }),
    ]
    const r = report(extra, { ...newSit(7), n: 3 }, 'x1')
    const by = Object.fromEntries(r.wrong.map((w) => [w.id, w]))
    expect(by.g!.line).toBe('Blank (2)')
    expect(by.s!.line).toContain('(   ) (   ) ★ (   )')
    expect(by.s!.full).toContain('本を よんで')
    expect(by.h!.script[0]).toBe('きっさてんで')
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
    const w = (id: string, w: string, k: string) => ({ id, w, k, u: 9 }) as Word
    const words = [w('v1', '本', 'ほん'), w('v2', '水', 'みず'), w('v3', '木', 'き')]
    const r = report(qs, sat({ a: false, b: false }), 'x1')
    // the unit goes with it, or reviews would not load a word not yet reached
    expect(weak(r.wrong, words)).toEqual([
      { item: 'v1', u: 9 },
      { item: 'v2', u: 9 },
    ])
    expect(weak(report(qs, sat({ a: true, b: true }), 'x1').wrong, words)).toEqual([])
  })
})
