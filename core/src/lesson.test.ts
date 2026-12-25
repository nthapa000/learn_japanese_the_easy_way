import type { LessonRow, UnitFile, Word } from '@n5/content'
import { resolve } from 'node:path'
import { describe, expect, it } from 'vitest'
import { load, make } from '../../content/src/make.ts'
import { check, clean } from './check.ts'
import type { Skill } from './events.ts'
import { plain } from './ja.ts'
import {
  checkLesson,
  gapOf,
  newLesson,
  reviewAsk,
  tilesOf,
  wordMark,
  type Ask,
  type Pool,
  type Step,
} from './lesson.ts'
import { seeded } from './rnd.ts'

const { index, files } = make(load(resolve(import.meta.dirname, '../../content')))
const units = index.units.map((u) => JSON.parse(files[index.files[`unit-${u.n}`]!]!) as UnitFile)
const poolOf = (n: number): Pool => {
  const up = units.slice(0, n)
  return {
    words: up.flatMap((u) => u.words),
    kana: new Set(units.slice(0, n - 1).flatMap((u) => u.kana.map((k) => k.ch))),
  }
}
const rows = units.flatMap((u) => u.lessons.filter((l) => l.kind === 'new').map((l) => ({ l, u })))
const built = rows.map(({ l, u }) => ({ l, u, steps: newLesson(l, u, poolOf(u.n)) }))
const asks = (s: Step[]) => s.filter((x): x is Ask => x.t !== 'meet')
const itemsOf = (l: LessonRow, u: UnitFile) => [
  ...l.kana.map((c) => u.kana.find((k) => k.ch === c)!.id),
  ...l.words,
  ...l.kanji.map((c) => `k_${c}`),
  ...l.gram,
]
const byId = new Map(units.flatMap((u) => u.words).map((w) => [w.id, w] as [string, Word]))

describe('all 188 new lessons', () => {
  it('build', () => expect(built).toHaveLength(188))
  it('meet every item once, before any question about it', () => {
    for (const { l, u, steps } of built)
      for (const i of itemsOf(l, u)) {
        const at = steps.findIndex((s) => s.t === 'meet' && s.item === i)
        expect(at, `${l.id} ${i}`).toBeGreaterThanOrEqual(0)
        expect(
          steps.findIndex((s) => s.t !== 'meet' && s.item === i),
          `${l.id} ${i}`,
        ).toBeGreaterThan(at)
      }
  })
  it('make the learner recall every item twice', () => {
    for (const { l, u, steps } of built)
      for (const i of itemsOf(l, u)) {
        const k = u.kana.find((x) => x.id === i)
        const n = asks(steps).filter((s) => s.item === i && s.recall).length
        expect(n, `${l.id} ${i}`).toBeGreaterThanOrEqual(k?.kind === 'mark' ? 1 : 2)
      }
  })
  it('leave two steps between two recalls of one item', () => {
    let near = 0
    let all = 0
    for (const { steps } of built)
      steps.forEach((s, i) => {
        if (s.t === 'meet' || s.t === 'echo' || !s.recall) return
        all++
        if (steps.slice(Math.max(0, i - 2), i).some((x) => x.item === s.item)) near++
      })
    // only the shortest lessons run out of other things to ask
    expect(near / all).toBeLessThan(0.02)
  })
  it('stay short enough to finish in one sitting', () => {
    for (const { l, steps } of built) expect(steps.length, l.id).toBeLessThanOrEqual(56)
  })
  it('come out the same from the same seed, and different from another', () => {
    const { l, u } = rows[60]!
    expect(newLesson(l, u, poolOf(u.n))).toEqual(newLesson(l, u, poolOf(u.n)))
    expect(newLesson(l, u, poolOf(u.n), 'x')).not.toEqual(newLesson(l, u, poolOf(u.n)))
  })
})

const everyAsk = [
  ...built.flatMap((b) => asks(b.steps)),
  ...units.slice(0, 32).flatMap((u) => checkLesson(u, poolOf(u.n), `check${u.n}`)),
]

describe('no question has two right answers', () => {
  it('gives each choice its own text', () => {
    for (const q of everyAsk) {
      if (q.t === 'pick') {
        const t = q.opts.map((o) => o.en ?? clean(plain(o.m!)))
        expect(new Set(t).size, `${q.item} ${t}`).toBe(q.opts.length)
        expect(q.opts.length, `${q.item} ${q.ask}`).toBeGreaterThanOrEqual(2)
        expect(q.opts[q.ans]!.id.length).toBeGreaterThan(0)
      }
      if (q.t === 'part') {
        expect(new Set(q.opts).size).toBe(q.opts.length)
        expect(q.opts.length).toBeGreaterThanOrEqual(3)
      }
    }
  })
  it('never offers a word with the same meaning as a wrong option', () => {
    for (const q of everyAsk) {
      if (q.t !== 'pick' || !byId.has(q.item)) continue
      const w = byId.get(q.item)!
      for (const o of q.opts) if (o.id !== w.id) expect(w.same, `${w.en} / ${o.id}`).not.toContain(o.id)
    }
  })
  it('puts the right answer in every place about equally often', () => {
    const n = [0, 0, 0]
    for (const q of everyAsk) if (q.t === 'pick' && q.opts.length === 3) n[q.ans]!++
    for (const x of n) expect(x / (n[0]! + n[1]! + n[2]!)).toBeGreaterThan(0.28)
  })
})

it('accepts the shown answer of every typed question and tile set', () => {
  for (const q of everyAsk) {
    if (q.t === 'type') for (const o of q.ok) expect(check(o, q.ok).ok, o).toBe(true)
    if (q.t === 'tiles') {
      expect(q.tiles.length).toBeLessThanOrEqual(9)
      // every letter of the answer is on the tiles, with at most one tile left over
      const left = q.tiles.filter((t) => !q.show.replace(/[。、 ]/g, '').includes(t.replace(/ /g, '')))
      expect(left.length, q.show).toBeLessThanOrEqual(1)
      const have = [...plain(q.tiles.filter((t) => !left.includes(t)).join(''))].sort().join('')
      expect(have, q.show).toBe([...q.ok].sort().join(''))
      expect(plain(q.tiles.join('')), 'starts in the wrong order').not.toBe(q.ok)
    }
  }
})

it('asks to type only kana that were taught', () => {
  for (const { l, u, steps } of built) {
    const known = new Set([...poolOf(u.n).kana, ...l.kana].join(''))
    for (const s of asks(steps))
      if (s.t === 'type' && byId.has(s.item))
        for (const c of byId.get(s.item)!.k)
          if (c !== '〜') expect(known.has(c), `${l.id} ${byId.get(s.item)!.k}`).toBe(true)
  }
})

describe('pieces', () => {
  it('cuts a sentence at a real particle, not at とても', () => {
    for (const s of units.flatMap((u) => u.sents)) {
      const g = gapOf(s, seeded(s.id))
      if (g) expect(plain(g.before + g.opts[g.ans]! + g.after), s.id).toBe(plain(s.m))
    }
    expect(gapOf({ id: 's', g: 'x', en: '', words: [], m: 'とても {暑|あつ}いです。' }, seeded('a'))).toBeNull()
  })
  it('does not offer から between two days, which can be said too', () => {
    const s = units.flatMap((u) => u.sents).find((s) => plain(s.m).includes('土曜日と日曜日'))!
    for (let i = 0; i < 40; i++) {
      const g = gapOf(s, seeded(`${i}`))!
      if (g.opts[g.ans] === 'と') expect(g.opts).not.toContain('から')
    }
  })
  it('never makes more than eight tiles', () => expect(tilesOf('{a|a} b c d e f g h i j。')).toHaveLength(8))
  it('covers each kind of item in the unit check', () => {
    const k = checkLesson(units[8]!, poolOf(9), 'a')
    expect(k).toHaveLength(10)
    expect(new Set(k.map((q) => q.t)).size).toBeGreaterThanOrEqual(3)
  })
})

it('can ask about every item again on a later day', () => {
  for (const u of units.slice(0, 32))
    for (const i of [
      ...u.kana.filter((k) => k.kind !== 'mark').map((k) => k.id),
      ...u.words.map((w) => w.id),
      ...u.kanji.map((k) => k.id),
      ...u.gram.map((g) => g.id),
    ])
      for (const s of ['recall', 'hear', 'read'] as Skill[])
        expect(reviewAsk(i, s, u, poolOf(u.n), 'day'), `${i} ${s}`).not.toBeNull()
})

describe('a review never shows its own answer', () => {
  it('asks every word to be read, with a real choice', () => {
    for (const u of units)
      for (const w of u.words) {
        const q = reviewAsk(w.id, 'read', u, poolOf(u.n), 'x')
        expect(q?.t, w.id).toBe('pick')
        if (q?.t !== 'pick') continue
        expect(q.opts.length, w.id).toBeGreaterThan(1)
        expect(q.opts[q.ans]!.m, w.id).not.toBe(q.q.m)
        // hearing it would answer a reading question
        expect(q.q.snd, w.id).toBeUndefined()
      }
  })
  it('files the meaning question of a new word under read', () => {
    const seen = built
      .flatMap((b) => asks(b.steps))
      .filter((a) => a.item.startsWith('v') && a.ask === 'What does it mean?')
    expect(seen.length).toBeGreaterThan(700)
    expect(new Set(seen.map((a) => a.skill))).toEqual(new Set(['read']))
  })
})

describe('what a lesson must not do', () => {
  it('never asks for a clip for a sound mark, which has none', () => {
    for (const { steps } of built) for (const s of asks(steps)) expect(s.q.snd ?? '', s.id).not.toMatch(/mark|small/)
  })
  it('offers three kanji even in a unit with few', () => {
    for (const { l, u } of rows.filter((x) => x.l.kanji.length)) {
      const pool = { ...poolOf(u.n), kanji: units.slice(0, u.n).flatMap((x) => x.kanji) }
      for (const s of asks(newLesson(l, u, pool)))
        if (s.t === 'pick' && s.item.startsWith('k_')) expect(s.opts, l.id).toHaveLength(3)
    }
  })
})

describe('tiles and particle blanks', () => {
  const sets = everyAsk.filter((q) => q.t === 'tiles')
  const spare = (q: (typeof sets)[number]) =>
    q.tiles.filter((t) => !q.show.replace(/[。、 ]/g, '').includes(t.replace(/ /g, '')))
  // a spare tile needs a particle that follows a kanji or katakana word, as the blank does
  it('adds one tile that does not belong when the sentence has a particle to get wrong', () => {
    const src = new Map(units.flatMap((u) => u.sents).map((x) => [x.m, x]))
    const has = sets.filter((q) => gapOf(src.get(q.show)!, seeded('a')))
    expect(has.length).toBeGreaterThan(100)
    for (const q of has) expect(spare(q), q.show).toHaveLength(1)
  })
  it('never offers は or も beside に or で, which a topic can replace', () => {
    for (const s of units.flatMap((u) => u.sents))
      for (let i = 0; i < 20; i++) {
        const g = gapOf(s, seeded(s.id + i))
        const a = g?.opts[g.ans]
        if (a === 'に' || a === 'で') expect(g!.opts, s.m).not.toEqual(expect.arrayContaining(['は']))
        if (a === 'に' || a === 'で') expect(g!.opts, s.m).not.toContain('も')
      }
  })
})

describe('particle choices', () => {
  const parts = everyAsk.filter((q) => q.t === 'part')
  it('gives four where four can be fair', () =>
    expect(parts.filter((q) => q.opts.length === 4).length / parts.length).toBeGreaterThan(0.6))
  it('still asks about は', () => expect(parts.some((q) => q.opts[q.ans] === 'は')).toBe(true))
})

it('never offers が where へ is the answer', () => {
  for (const s of units.flatMap((u) => u.sents))
    for (let i = 0; i < 40; i++) {
      const g = gapOf(s, seeded(s.id + i))
      if (g?.opts[g.ans] === 'へ') expect(g.opts, s.m).not.toContain('が')
    }
})

describe('match pairs and sound-alike words', () => {
  const matches = built.flatMap((b) => b.steps.filter((s) => s.t === 'match').map((s) => ({ ...b, s })))

  it('gives a lesson at most one set of five pairs, with nothing twice on either side', () => {
    expect(matches.length).toBeGreaterThan(50)
    for (const { l, s } of matches) {
      expect(built.find((b) => b.l.id === l.id)!.steps.filter((x) => x.t === 'match')).toHaveLength(1)
      expect(s.pairs).toHaveLength(5)
      expect(new Set(s.pairs.map((p) => p.m)).size).toBe(5)
      expect(new Set(s.pairs.map((p) => p.en)).size).toBe(5)
      expect([...s.right].sort()).toEqual([0, 1, 2, 3, 4])
    }
  })

  it('asks which of two sound-alike words was said, in one of two voices', () => {
    const asked = built.flatMap((b) => asks(b.steps).filter((s) => s.id.startsWith('tw')))
    expect(asked.length).toBeGreaterThan(8)
    const voices = new Set<string>()
    for (const s of asked) {
      expect(s.t).toBe('pick')
      if (s.t !== 'pick') continue
      const right = s.opts[s.ans]!
      expect(s.opts).toHaveLength(2)
      expect(byId.get(right.id)!.twin).toContain(s.opts[1 - s.ans]!.id)
      expect([right.id, `${right.id}-b`]).toContain(s.q.snd)
      voices.add(s.q.snd!.endsWith('-b') ? 'b' : 'a')
    }
    expect(voices.size).toBe(2)
  })

  // the words behind a set of pairs; a set of signs has none
  const wordsOf = (u: UnitFile, pairs: { m: string; en: string }[]) =>
    pairs.flatMap((p) => {
      const all = units.slice(0, u.n).flatMap((x) => x.words)
      return all.find((w) => wordMark(w) === p.m && w.en === p.en) ?? []
    })

  it('never puts two words with a shared meaning, reading or spelling side by side', () => {
    const senses = (en: string) =>
      en
        .toLowerCase()
        .replace(/\([^)]*\)/g, '')
        .split(/[,;/]/)
        .map((x) => x.trim())
    for (const { l, u, s } of matches) {
      const ws = wordsOf(u, s.pairs)
      for (const [i, a] of ws.entries())
        for (const b of ws.slice(i + 1)) {
          const at = `${l.id} ${a.w} ${a.en} / ${b.w} ${b.en}`
          expect(a.same, at).not.toContain(b.id)
          expect(a.w, at).not.toBe(b.w)
          expect(clean(a.k), at).not.toBe(clean(b.k))
          expect(
            senses(a.en).filter((x) => senses(b.en).includes(x)),
            at,
          ).toEqual([])
        }
    }
  })

  it('fills up only with words already taught', () => {
    for (const { l, u, s } of matches) {
      const later = u.lessons.slice(u.lessons.findIndex((x) => x.id === l.id) + 1).flatMap((x) => x.words)
      for (const w of wordsOf(u, s.pairs)) expect(later, `${l.id} ${w.w}`).not.toContain(w.id)
    }
  })
})

describe('writing from memory', () => {
  it('says which script is wanted', () => {
    for (const { l, u, steps } of built)
      for (const s of steps) {
        if (s.t !== 'trace' || s.guide) continue
        const k = u.kana.find((x) => x.id === s.item)
        if (k) expect(s.q.en, `${l.id} ${k.ch}`).toContain(k.script)
      }
  })
})

describe('a learner who reads Hindi only', () => {
  const same = (xs: (string | undefined)[]) => {
    const had = xs.filter(Boolean)
    return new Set(had).size < had.length
  }
  it('is never offered two choices or pairs that read the same', () => {
    const bad = built.flatMap(({ l, steps }) =>
      steps.flatMap((s) =>
        (s.t === 'pick' && same(s.opts.map((o) => o.hi))) || (s.t === 'match' && same(s.pairs.map((p) => p.hi)))
          ? [`${l.id} ${s.id}`]
          : [],
      ),
    )
    expect(bad).toEqual([])
  })
  // "evening" has two words; with one Hindi for both, the English has to tell them apart
  it('is not asked to type a word from Hindi that two words share', () => {
    const bad = built.flatMap(({ l, u, steps }) =>
      steps.flatMap((s) => {
        if (s.t !== 'type' || !s.q.hi || s.sent) return []
        const n = poolOf(u.n).words.filter((w) => w.hi === s.q.hi).length
        return n > 1 ? [`${l.id} ${s.q.hi}`] : []
      }),
    )
    expect(bad).toEqual([])
  })
})
