import { describe, expect, it } from 'vitest'
import type { Gram, Sent, Talk, UnitFile } from '@n5/content'
import { checkLesson, newLesson, replies, type Ask, type Pool, type Step } from './lesson.ts'
import { restore, results } from './player.ts'
import { seeded } from './rnd.ts'

const line = (n: number, who: string, m: string) => ({ id: `t-${n}`, who, m, en: `line ${n}` })
const talk: Talk = {
  id: 't',
  title: 'T',
  place: '',
  can: '',
  field: '',
  from: 1,
  me: 'a',
  roles: [],
  lines: [line(1, 'a', 'いち'), line(2, 'b', 'に'), line(3, 'a', 'さん'), line(4, 'a', 'し'), line(5, 'b', 'ご')],
  q: { m: '', opts: [] },
  phrases: [],
  tip: '',
  words: [],
}
const gram = (id: string): Gram => ({
  id,
  u: 9,
  pat: `pat ${id}`,
  en: `rule ${id}`,
  form: '',
  tip: '',
  border: false,
  sents: [],
  refs: [],
})
const sent = (id: string, g: string): Sent => ({
  id,
  m: '{私|わたし}は {学生|がくせい}です。',
  en: `en ${id}`,
  g,
  words: [],
})
const unit: UnitFile = {
  use: null,
  n: 9,
  world: '',
  title: '',
  can: '',
  kana: [],
  words: [],
  kanji: [],
  gram: [gram('g1'), gram('g2'), gram('g3')],
  sents: [sent('s1', 'g1'), sent('s2', 'g1')],
  lessons: [{ id: 'u09l01', u: 9, n: 1, kind: 'new', title: '', kana: [], words: [], kanji: [], gram: ['g1'] }],
  talk,
  strokes: {},
  forms: [],
}
const pool: Pool = { words: [], kana: new Set(), gram: unit.gram }
const lesson = () => newLesson(unit.lessons[0]!, unit, pool)
type Pick = Extract<Ask, { t: 'pick' }>

describe('hear it and reply', () => {
  const all = replies(unit, seeded('a'))
  it('asks only where someone else speaks next', () => {
    expect(all.map((q) => q.q.snd).sort()).toEqual(['t-1', 't-2', 't-4'])
  })
  it('has the next line as the answer, never the line heard as a choice', () => {
    for (const q of all as Pick[]) {
      const n = Number(q.q.snd!.slice(2))
      expect(q.opts[q.ans]!.id).toBe(`t-${n + 1}`)
      expect(q.opts).toHaveLength(3)
      expect(q.opts.map((o) => o.id)).not.toContain(q.q.snd)
    }
  })
  it('is in the unit check, scored but with no review card', () => {
    const q = checkLesson(unit, pool, 'x').find((s) => s.ask.includes('reply'))!
    expect(q.once).toBe(true)
  })
})

describe('say it with the voice', () => {
  it('comes once in a lesson with a sentence, after the point is met', () => {
    const steps = lesson()
    const echo = steps.filter((s) => s.t === 'echo')
    expect(echo).toHaveLength(1)
    expect(steps.indexOf(echo[0]!)).toBeGreaterThan(steps.findIndex((s) => s.t === 'meet'))
  })
  it('is never marked', () => {
    const s = lesson().filter((x) => x.t === 'echo')
    expect(restore(s, ['ok']).phase).toBe('ask')
    expect(restore(s, ['skip']).log).toEqual([])
  })
})

describe('which rule was it', () => {
  const q = () => lesson().find((s): s is Ask => s.t !== 'meet' && s.t !== 'match' && 'then' in s && !!s.then)!
  const two = (s: Step): Step[] => [s, { t: 'meet', id: 'm', of: 'kana', item: 'x' }]
  it('follows a missed grammar question, with the right rule among three', () => {
    const p = restore(two(q()), ['bad', 'ok', 'next'])
    const f = p.steps[p.at] as Pick
    expect(f.ask).toBe('Which rule was it?')
    expect(f.opts).toHaveLength(3)
    expect(f.opts[f.ans]).toMatchObject({ pat: 'pat g1', en: 'rule g1' })
  })
  it('never offers a rule the sentence also uses', () => {
    const all = [gram('g1'), { ...gram('g2'), pat: 'A は B です' }, gram('g3'), gram('g4')]
    for (const seed of ['a', 'b', 'c', 'd', 'e']) {
      const steps = newLesson(unit.lessons[0]!, { ...unit, gram: all }, { ...pool, gram: all }, seed)
      for (const s of steps)
        if ('then' in s && s.then?.t === 'pick') expect(s.then.opts.map((o) => o.pat)).not.toContain('A は B です')
    }
  })
  it('does not call it a rule about another particle', () => {
    const u = { ...unit, gram: [{ ...gram('g1'), pat: 'ここ / そこ' }, gram('g2'), gram('g3')] }
    const steps = newLesson(unit.lessons[0]!, u, { ...pool, gram: u.gram })
    expect(steps.some((s) => s.t === 'part')).toBe(true)
    for (const s of steps) if (s.t === 'part') expect(s.then).toBeUndefined()
  })
  it('does not follow a right answer', () => {
    const p = restore(two(q()), ['ok', 'next'])
    expect(p.steps[p.at]!.t).toBe('meet')
  })
  it('is not scored and not asked again', () => {
    const p = restore(two(q()), ['bad', 'ok', 'next', 'bad', 'bad'])
    expect(p.log).toHaveLength(1)
    expect(p.steps).toHaveLength(3)
    expect(results(p, 'l').filter((r) => r.kind === 'review')).toHaveLength(1)
  })
  it('also follows when the question was missed twice', () => {
    const p = restore(two(q()), ['bad', 'bad', 'next'])
    expect(p.steps[p.at]!.id).toContain('rule')
  })
})
