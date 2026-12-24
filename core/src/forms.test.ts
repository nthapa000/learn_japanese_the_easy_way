import type { ExamFile, UnitFile } from '@n5/content'
import { resolve } from 'node:path'
import { describe, expect, it } from 'vitest'
import { load, make } from '../../content/src/make.ts'
import { check } from './check.ts'
import { FORMS, formAsks, formsOf, spellings, starSteps } from './forms.ts'
import { home } from './home.ts'
import { checkLesson, newLesson, reviewAsk, type Pool } from './lesson.ts'
import { act, judge, results, start } from './player.ts'
import { seeded } from './rnd.ts'

const { index, files } = make(load(resolve(import.meta.dirname, '../../content')))
const units = index.units.map((u) => JSON.parse(files[index.files[`unit-${u.n}`]!]!) as UnitFile)
const poolAt = (n: number): Pool => ({
  words: units.slice(0, n).flatMap((x) => x.words),
  kana: new Set(units.slice(0, n).flatMap((x) => x.lessons.flatMap((l) => l.kana))),
  forms: units.slice(0, n).flatMap((x) => x.forms),
})
const unitWith = (g: string) => units.find((u) => u.gram.some((x) => x.id === g))!

describe('change the form', () => {
  it('has a question for every grammar point that asks for one', () => {
    for (const g of Object.keys(FORMS)) {
      const u = unitWith(g)
      expect(formAsks(g, poolAt(u.n), seeded(g), 2).length, g).toBeGreaterThan(0)
    }
  })
  it('accepts the form in kanji or kana, and not the word it started from', () => {
    for (const q of formAsks('te_kudasai', poolAt(unitWith('te_kudasai').n), seeded('a'), 3)) {
      expect(q.ok.length).toBeGreaterThan(0)
      for (const a of q.ok) expect(check(a, q.ok).ok).toBe(true)
      expect(check(q.q.m!.replace(/\{[^|]*\|([^}]*)\}/g, '$1'), q.ok).ok).toBe(false)
    }
  })
  it('accepts every right spelling of a negative', () => {
    expect(spellings('きれいじゃありません')).toEqual(
      expect.arrayContaining(['きれいではありません', 'きれいじゃないです', 'きれいではないです']),
    )
    expect(spellings('おおきくなかったです')).toContain('おおきくありませんでした')
    expect(spellings('いかなければなりません')).toContain('いかなくてはいけません')
    expect(spellings('おきて')).toEqual(['おきて'])
  })
  it('is met in the lessons and unit checks of its grammar', () => {
    const u = unitWith('te_kudasai')
    const form = (s: { id: string }) => /^f\d/.test(s.id)
    const row = u.lessons.find((l) => l.kind === 'new' && l.gram.includes('te_kudasai'))!
    expect(newLesson(row, u, poolAt(u.n)).some(form)).toBe(true)
    const test = u.lessons.find((l) => l.kind === 'check')!
    expect(checkLesson(u, poolAt(u.n), test.id).some(form)).toBe(true)
  })
})

describe('what the form questions accept', () => {
  const all = units.flatMap((u) => u.forms)
  const answers = (word: string, gram: string) => {
    const f = all.filter((x) => x.f.dictionary?.[1] === word || x.f.plain?.[1] === word)
    return formAsks(gram, { forms: f, words: [] }, seeded('a'), 1)[0]!.ok
  }
  it('takes the kanji spelling of a word the course writes in kana', () => {
    expect(check('美味しくないです', answers('おいしい', 'i_adj')).ok).toBe(true)
    expect(check('出来て', answers('できる', 'te_kudasai')).ok).toBe(true)
  })
  it('takes "do not have to" with or without です', () => {
    expect(spellings('たべなくてもいいです')).toEqual(
      expect.arrayContaining(['たべなくてもいい', 'たべなくてもよいです']),
    )
  })
})

describe('words not yet taught', () => {
  it('are never asked about in a new lesson', () => {
    const bad: string[] = []
    const taken: UnitFile['lessons'] = []
    for (const u of units)
      for (const row of u.lessons) {
        taken.push(row)
        if (row.kind !== 'new') continue
        const known = new Set(taken.flatMap((l) => l.words))
        const pool = { ...poolAt(u.n), forms: formsOf(units.slice(0, u.n), taken) }
        for (const s of newLesson(row, u, pool)) {
          if (!/^f\d/.test(s.id) || s.t !== 'type') continue
          const word = pool.words.find((w) => s.q.en === w.en && known.has(w.id))
          if (!word) bad.push(`${row.id} ${s.q.m}`)
        }
      }
    expect(bad).toEqual([])
  })
})

describe('forms in reviews, and the star on the home map', () => {
  it('sometimes brings the form back for a grammar card', () => {
    const u = unitWith('te_kudasai')
    const asks = Array.from({ length: 30 }, (_, i) => reviewAsk('te_kudasai', 'recall', u, poolAt(u.n), `s${i}`)!)
    expect(asks.some((q) => q.ask.startsWith('Change to'))).toBe(true)
  })
  it('opens the star part and leaves the other exam parts for later', () => {
    const rows = home(index, [], '2026-12-25')
      .worlds.flatMap((w) => w.units)
      .find((x) => x.n === 34)!.lessons
    expect(rows.find((l) => l.id === 'u34l02')!.state).not.toBe('soon')
    expect(rows.find((l) => l.id === 'u34l01')!.state).toBe('soon')
  })
})

describe('find the star', () => {
  const x0 = JSON.parse(files[index.files['x0']!]!) as ExamFile
  const steps = starSteps(x0.qs, 'u34l02')
  it('asks which piece lands on the star', () => {
    expect(steps).toHaveLength(4)
    for (const s of steps) {
      const q = x0.qs.find((x) => x.id === s.item)!
      expect(s.opts).toHaveLength(4)
      expect(s.opts[s.ans]).toBe(q.chunks![q.answer_chunk!]!.markup)
      expect(judge(s, s.ans)).toBe(true)
    }
  })
  it('counts toward the score but leaves no review card', () => {
    let p = start(steps)
    while (p.phase !== 'done') p = act(act(p, 'ok'), 'next')
    const r = results(p, 'u34l02')
    expect(r).toEqual([{ kind: 'lesson', item: 'u34l02', data: { pass: true, right: 4, all: 4 } }])
  })
})
