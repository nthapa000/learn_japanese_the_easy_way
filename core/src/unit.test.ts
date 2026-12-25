import type { UnitFile } from '@n5/content'
import { resolve } from 'node:path'
import { describe, expect, it } from 'vitest'
import { load, make } from '../../content/src/make.ts'
import type { Ev } from './events.ts'
import { checkLesson, reviewAsk, type Ask, type Pool } from './lesson.ts'
import { act, start, type Play } from './player.ts'
import { replay } from './sched.ts'
import { finished, nextLesson, points } from './score.ts'
import { checkLines, comesBack, testCheck, testId, testName, testSpan } from './unit.ts'

const { index, files } = make(load(resolve(import.meta.dirname, '../../content')))
const units = index.units.map((u) => JSON.parse(files[index.files[`unit-${u.n}`]!]!) as UnitFile)
const span = (from: number, to: number) => units.slice(from - 1, to)
const poolOf = (n: number): Pool => {
  const up = units.slice(0, n)
  return {
    words: up.flatMap((u) => u.words),
    kana: new Set(up.flatMap((u) => u.kana.map((k) => k.ch))),
    kanji: up.flatMap((u) => u.kanji),
  }
}
// the first `bad` questions are missed. A missed one comes back once, and is then got right
const sit = (steps: Ask[], bad: number): Play => {
  let p = start(steps)
  while (p.phase !== 'done') {
    const miss = p.at < bad
    while (p.phase === 'ask' || p.phase === 'hint') p = act(p, miss ? 'bad' : 'ok')
    p = act(p, 'next')
  }
  return p
}

const DAY = '2026-12-24'
const log = (lines: ReturnType<typeof checkLines>): Ev[] =>
  lines.map((e, i) => ({
    ...e,
    id: `e${String(i).padStart(3, '0')}`,
    dev: 'd',
    at: `${DAY}T10:00:00.${String(i).padStart(3, '0')}Z`,
    day: DAY,
    cv: 'v',
  }))

describe('a test-out id', () => {
  it('names the units it covers', () => {
    expect(testId(5, 8)).toBe('out-5-8')
    expect(testSpan('out-5-8')).toEqual([5, 8])
    expect(testSpan('u01l05')).toBeNull()
    expect(testSpan('out-8-5')).toBeNull()
  })
})

describe('what can be tested out of', () => {
  it('is any unit with a check, or a whole world of them', () => {
    expect(testName(index, 9, 9)).toBe(units[8]!.title)
    expect(testName(index, 5, 8)).toBe('Katakana Market')
    expect(testName(index, 29, 32)).toBe('Lighthouse')
  })
  it('is nothing else', () => {
    for (const [a, b] of [
      [1, 32],
      [5, 7],
      [33, 33],
      [99, 99],
    ] as const)
      expect(testName(index, a, b), `${a}-${b}`).toBeNull()
  })
})

describe('what is asked', () => {
  it('is ten questions for a unit check', () => expect(checkLesson(units[8]!, poolOf(9), 'a')).toHaveLength(10))
  it('is ten questions for any unit or world, the same for the same seed', () => {
    for (const [a, b] of [
      [1, 1],
      [9, 9],
      [13, 16],
      [29, 32],
    ] as const) {
      const q = testCheck(span(a, b), poolOf(b), 'x')
      expect(q, `${a}-${b}`).toHaveLength(10)
      expect(testCheck(span(a, b), poolOf(b), 'x')).toEqual(q)
    }
  })
  it('asks only signs where a span teaches signs and no grammar', () => {
    for (const [a, b] of [
      [1, 4],
      [5, 8],
      [1, 1],
    ] as const) {
      const signs = new Set(span(a, b).flatMap((u) => u.kana.map((k) => k.id)))
      for (const q of testCheck(span(a, b), poolOf(b), 'x')) expect(signs.has(q.item), q.item).toBe(true)
    }
  })
  it('takes a world from more than one of its units', () => {
    const at = (i: string) => span(9, 12).find((u) => u.words.some((w) => w.id === i))?.n
    const got = new Set(testCheck(span(9, 12), poolOf(12), 'x').map((q) => at(q.item)))
    got.delete(undefined)
    expect(got.size).toBeGreaterThan(1)
  })
})

describe('after a test-out', () => {
  const s = span(9, 9)
  const qs = testCheck(s, poolOf(9), 'x')
  const order = units.flatMap((u) => u.lessons.filter((l) => l.kind === 'new' || l.kind === 'check').map((l) => l.id))

  it('passes at eight of ten, marks the lessons done and pays no points', () => {
    const evs = log(checkLines(sit(qs, 2), 'out-9-9', s, true))
    const done = finished(evs)
    for (const l of s[0]!.lessons) expect(done.has(l.id), l.id).toBe(true)
    expect(nextLesson(order, done)).toBe('u10l01')
    expect(points(evs.filter((e) => e.kind === 'lesson'))).toBe(0)
  })
  it('sends every miss to reviews, and nothing else', () => {
    for (const bad of [2, 5]) {
      const cards = [...replay(log(checkLines(sit(qs, bad), 'out-9-9', s, true)), DAY).values()]
      // a reply has no card to follow
      const missed = new Set(
        qs
          .slice(0, bad)
          .filter((q) => !('once' in q && q.once))
          .map((q) => q.item),
      )
      expect(new Set(cards.map((c) => c.item))).toEqual(missed)
      for (const c of cards) expect(c.due, c.key).toBe('2026-12-25')
    }
  })
  // nothing has been taken yet, and the reviews still have to be able to ask
  it('can ask every one of those misses, with no lesson taken', () => {
    const none: Pool = { words: poolOf(32).words, kana: new Set(), kanji: poolOf(32).kanji }
    for (const [a, b] of [
      [1, 4],
      [9, 9],
      [13, 16],
      [29, 32],
    ] as const)
      for (const seed of ['p', 'q', 'r']) {
        const x = span(a, b)
        const lines = checkLines(sit(testCheck(x, poolOf(b), seed), 10), testId(a, b), x, true)
        for (const c of replay(log(lines), '2026-12-25').values()) {
          const u = x.find(
            (y) =>
              [...y.words, ...y.kana, ...y.kanji].some((i) => i.id === c.item) || y.sents.some((z) => z.g === c.item),
          )
          const q = u && reviewAsk(c.item, c.skill, u, none, `${c.key}:${seed}`)
          expect(q && q.t !== 'trace' && q.t !== 'match', `${a}-${b} ${c.key}`).toBe(true)
        }
      }
  })
  it('marks nothing done at seven of ten', () => {
    const done = finished(log(checkLines(sit(qs, 3), 'out-9-9', s, true)))
    expect(done.size).toBe(0)
  })
  it('says which unit each miss is from, so that reviews can load it', () => {
    const lines = checkLines(sit(qs, 10), 'out-9-9', s, true)
    for (const e of lines.filter((e) => e.data.add)) expect(e.data.u).toBe(9)
  })
})

describe('after a unit check', () => {
  it('brings a missed card back tomorrow, even one that was not due for weeks', () => {
    const q = checkLesson(units[8]!, poolOf(9), 'a')
    const word = q.find((x) => x.item.startsWith('v'))!
    const early: Ev[] = ['2026-10-01', '2026-10-05', '2026-10-20', '2026-12-01'].map((day, i) => ({
      id: `a${i}`,
      dev: 'd',
      at: `${day}T10:00:00.000Z`,
      day,
      cv: 'v',
      kind: 'review',
      item: word.item,
      skill: 'read',
      grade: 3,
      data: {},
    }))
    expect(replay(early, DAY).get(`${word.item}:read`)!.due > '2026-12-25').toBe(true)
    // missed at a skill that has not opened yet, so the line itself makes no card
    const lines = checkLines(sit([{ ...word, skill: 'recall' }], 1), 'u09l09', [units[8]!], false)
    expect(replay([...early, ...log(lines)], DAY).get(`${word.item}:read`)!.due).toBe('2026-12-25')
  })
  it('does not mark other lessons', () => {
    const q = checkLesson(units[8]!, poolOf(9), 'a')
    const lines = checkLines(sit(q, 0), 'u09l09', [units[8]!], false)
    expect(lines.filter((e) => e.kind === 'lesson').map((e) => e.item)).toEqual(['u09l09'])
    expect(lines.at(-1)!.data.out).toBeUndefined()
  })
})

describe('the promise on the result screen', () => {
  it('is made only for a miss that gets a card', () => {
    const miss: Play['log'][number] = { item: 'a', skill: 'hear', right: false }
    expect(comesBack([miss])).toBe(true)
    expect(comesBack([{ ...miss, once: true }])).toBe(false)
    expect(comesBack([{ ...miss, right: true }])).toBe(false)
  })
})

describe('one point asked twice in a check', () => {
  it('goes to reviews when either answer is wrong', () => {
    const log: Play['log'] = [
      { item: units[8]!.gram[0]!.id, skill: 'recall', right: true },
      { item: units[8]!.gram[0]!.id, skill: 'recall', right: false },
    ]
    const p: Play = { ...start([]), phase: 'done', log }
    for (const test of [false, true]) {
      const lines = checkLines(p, 'x', span(9, 9), test)
      expect(lines.filter((l) => l.kind === 'review').map((l) => l.grade)).toEqual([1])
      expect(lines.filter((l) => l.data.soon)).toHaveLength(1)
    }
  })
})
