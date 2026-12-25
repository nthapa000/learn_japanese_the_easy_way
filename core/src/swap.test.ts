// "I can't listen now" and "I can't speak now"
import type { KanaC, Sent, Talk, UnitFile, Word } from '@n5/content'
import { describe, expect, it } from 'vitest'
import { checkLesson, newLesson, reviewAsk, type Ask, type Pool, type Step } from './lesson.ts'
import { act, restore, start, undone } from './player.ts'

const sign = (ro: string, ch: string): KanaC => ({
  id: `h_${ro}`,
  ch,
  ro,
  script: 'hiragana',
  kind: 'basic',
  hint: '',
  like: [],
  same: [],
})
const word = (id: string, w: string, en: string, twin?: string[]): Word => ({
  id,
  u: 9,
  w,
  k: w,
  en,
  pos: 'n',
  same: [],
  ...(twin && { twin }),
})
const sent = (id: string, m: string): Sent => ({ id, m, en: `en ${id}`, g: 'g1', words: [] })
const line = (n: number, who: string, m: string) => ({ id: `t-${n}`, who, m, en: `line ${n}` })
const talk = {
  lines: [line(1, 'a', 'いち'), line(2, 'b', 'に'), line(3, 'a', 'さん'), line(4, 'b', 'よん')],
} as Talk
const words = [word('v1', 'かさ', 'umbrella', ['v2']), word('v2', 'かざ', 'two'), word('v3', 'ねこ', 'cat')]
const unit: UnitFile = {
  use: null,
  n: 9,
  world: '',
  title: '',
  can: '',
  kana: [sign('a', 'あ'), sign('i', 'い'), sign('u', 'う')],
  words,
  kanji: [],
  gram: [{ id: 'g1', u: 9, pat: 'p', en: 'r', form: '', tip: '', border: false, sents: [], refs: [] }],
  sents: [sent('s1', 'わたし は がくせい です。'), sent('s2', 'あなた は せんせい です。')],
  lessons: [{ id: 'u09l01', u: 9, n: 1, kind: 'new', title: '', kana: ['あ'], words: ['v1'], kanji: [], gram: ['g1'] }],
  talk,
  strokes: {},
  forms: [],
}
const pool: Pool = { words, kana: new Set(['か', 'さ', 'ざ', 'ね', 'こ']), gram: unit.gram }
const lesson = () => newLesson(unit.lessons[0]!, unit, pool)
const noEar = (s: Step) => ('noEar' in s ? s.noEar : undefined)
// needs ears: nothing to go on but the sound, or a voice to copy
const heard = (s: Step) => s.t === 'echo' || /hear/i.test(s.t === 'meet' ? '' : s.ask)

describe('a question that needs ears', () => {
  const all = [...lesson(), ...checkLesson(unit, pool, 'x', 30)]
  it('always carries one that does not', () => {
    const need = all.filter(heard)
    expect(need.length).toBeGreaterThan(3)
    for (const s of need) {
      const b = noEar(s) as Ask
      expect(b, s.id).toBeDefined()
      expect(heard(b)).toBe(false)
      expect(b.t === 'match' ? '' : b.q.snd).toBeUndefined()
      expect(b.id).not.toBe(s.id)
    }
  })
  it('is scored as what it now tests, not as listening', () => {
    for (const s of all.filter(heard)) expect((noEar(s) as Ask).skill, s.id).not.toBe('hear')
  })
  it('leaves the others alone', () => {
    for (const s of all.filter((s) => !heard(s))) expect(noEar(s), s.id).toBeUndefined()
  })
  it('asks for the sign by its sound written in latin letters', () => {
    const s = all.find((s) => s.item === 'h_a' && heard(s))!
    expect(noEar(s)).toMatchObject({ t: 'pick', q: { en: 'a' } })
  })
})

describe('speaking', () => {
  it('can be swapped for building a sentence, which is practice only', () => {
    const s = lesson().find((s) => s.t === 'echo')!
    const b = 'noVoice' in s ? s.noVoice! : undefined
    expect(b?.t).toMatch(/tiles|part/)
    expect(b).toMatchObject({ free: true })
  })
})

describe('the swap', () => {
  const steps = lesson()
  const at = steps.findIndex(heard)
  const to = () =>
    restore(
      steps,
      steps.slice(0, at).map((s) => (s.t === 'meet' ? 'next' : 'skip')),
    )
  it('changes this question and every later one that needs ears', () => {
    const p = act(to(), 'noEar')
    expect(p.at).toBe(at)
    expect(p.phase).toBe('ask')
    expect(p.steps.slice(at).some(heard)).toBe(false)
    expect(p.steps).toHaveLength(steps.length)
  })
  it('reaches later questions from one that needs no ears, as after an undo', () => {
    const p = act(start(steps), 'noEar')
    expect(p.steps.some(heard)).toBe(false)
    expect(p.at).toBe(0)
  })
  it('is not taken back with the answers before it', () => {
    expect(undone(['ok', 'next', 'bad', 'noEar', 'ok'], 2)).toEqual(['ok', 'next', 'noEar'])
    expect(undone(['ok', 'next'], 0)).toEqual([])
  })
  it('does nothing where there is nothing to swap, or after an answer', () => {
    const spoken = start(steps.filter((s) => !heard(s)))
    expect(act(spoken, 'noEar')).toBe(spoken)
    const done = act(to(), steps[at]!.t === 'echo' ? 'skip' : 'ok')
    expect(act(done, 'noEar')).toBe(done)
  })
})

describe('in reviews', () => {
  it('is practice only, so the listening card stays due', () => {
    const q = reviewAsk('h_a', 'hear', unit, pool, 's')!
    expect(q.noEar).toMatchObject({ free: true })
    expect(q.noEar!.id).not.toBe(q.id)
  })
})
