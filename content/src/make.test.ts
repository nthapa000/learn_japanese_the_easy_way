import { mkdtempSync, readFileSync, writeFileSync } from 'node:fs'
import { tmpdir } from 'node:os'
import { join, resolve } from 'node:path'
import { gzipSync } from 'node:zlib'
import { describe, expect, it } from 'vitest'
import { load, make, read } from './make.ts'
import { Vocab } from './shapes.ts'
import type { UnitFile, Word } from './types.ts'

const d = load(resolve(import.meta.dirname, '..'))
const { index, files } = make(d)
const unit = (n: number) => JSON.parse(files[index.files[`unit-${n}`]!]!) as UnitFile

describe('the bundles', () => {
  it('gives every unit one file of 60 KB or less', () => {
    for (const u of index.units)
      expect(gzipSync(files[index.files[`unit-${u.n}`]!]!).length, `unit ${u.n}`).toBeLessThan(60_000)
  })
  it('keeps every word, kanji, grammar point and lesson', () => {
    const all = index.units.map((u) => unit(u.n))
    expect(all.flatMap((u) => u.words)).toHaveLength(744)
    expect(all.flatMap((u) => u.kanji)).toHaveLength(103)
    expect(all.flatMap((u) => u.gram)).toHaveLength(102)
    expect(all.flatMap((u) => u.lessons)).toHaveLength(305)
  })
  it('ends units 1 to 32 with a task made of what is already taught', () => {
    for (let n = 1; n <= 32; n++) {
      const u = unit(n)
      expect(u.lessons.at(-1)!.kind, `unit ${n}`).toBe('use')
      expect(index.units[n - 1]!.lessons.at(-1)!.id).toBe(u.lessons.at(-1)!.id)
      for (const [q, at] of u.use!.asks) expect(u.use!.lines[at], q).toBeDefined()
    }
    expect(unit(33).use).toBeNull()
  })
  it('cannot be solved by tapping from the top', () => {
    const asks = Array.from({ length: 32 }, (_, i) => unit(i + 1).use!.asks)
    const inPlace = asks.flatMap((a) => a.filter(([, at], i) => at === i))
    expect(inPlace.length).toBeLessThan(asks.flat().length / 2)
    // no unit's answers run one line after the next, down the screen
    expect(asks.flatMap((a, n) => (a.every(([, at], i) => at === a[0]![1] + i) ? [n + 1] : []))).toEqual([])
  })
  it('refuses a task that uses something not taught yet', () => {
    const late = d.use.map((t) => (t.u === 1 ? { ...t, lines: ['v0700', ...t.lines.slice(1)] } : t))
    expect(() => make({ ...d, use: late })).toThrow(/unit 1: v0700/)
  })
  it('shows no kanji in the first eight units', () => {
    for (let n = 1; n <= 8; n++)
      expect(
        unit(n)
          .words.map((w) => w.w)
          .join(''),
      ).not.toMatch(/[一-龥]/)
  })
  it('names files by their content', () => {
    const again = make(d)
    expect(again.index.v).toBe(index.v)
    const other = make({ ...d, vocab: d.vocab.map((v, i) => (i ? v : { ...v, meaning: 'changed' })) })
    expect(other.index.files['unit-1']).not.toBe(index.files['unit-1'])
    expect(other.index.files['unit-2']).toBe(index.files['unit-2'])
  })
})

describe('scenes', () => {
  it('gives units 1 to 32 a talk where the learner has a line', () => {
    for (let n = 1; n <= 32; n++) {
      const t = unit(n).talk
      expect(t, `unit ${n}`).not.toBeNull()
      expect(t!.lines.map((l) => l.who)).toContain(t!.me)
      expect(new Set(t!.q.opts).size).toBe(3)
    }
  })
  it('asks in English in units 1 to 4, before the kana are taught', () => {
    for (let n = 1; n <= 4; n++) expect(unit(n).talk!.q.en).toBeTruthy()
  })
})

describe('Hindi', () => {
  it('is added to a line, and dropped when its English has changed', () => {
    const w = d.vocab[0]!
    const with_ = make({
      ...d,
      hindi: { [w.id]: { en: w.meaning, hi: 'सुप्रभात' }, v0002: { en: 'an older line', hi: 'x' } },
    })
    const words = JSON.parse(with_.files[with_.index.files['words']!]!) as Word[]
    expect(words[0]!.hi).toBe('सुप्रभात')
    expect(words[1]!.hi).toBeUndefined()
    expect(with_.index.hindi).toBe(true)
  })
})

describe('a broken file', () => {
  const dir = mkdtempSync(join(tmpdir(), 'pack-'))
  const bad = (change: object) => {
    writeFileSync(join(dir, 'v.json'), JSON.stringify([{ ...d.vocab[0], ...change }]))
    return () => read(dir, 'v.json', Vocab.array())
  }
  it('stops the build and says where', () => {
    expect(bad({ kana: '漢字' })).toThrow('v.json at 0.kana: a reading may not hold kanji')
    expect(bad({ meaning: undefined })).toThrow('0.meaning')
  })
})

describe('Hindi in the pack', () => {
  // a Hindi prompt must not give away more than the English one does, such as the word asked for
  it('has no Japanese that its English line has not', () => {
    const book = JSON.parse(readFileSync(resolve(import.meta.dirname, '../hindi.json'), 'utf8')) as Record<
      string,
      { en: string; hi: string }
    >
    const ja = (t: string) => t.match(/[぀-ヿ一-龥]+/g) ?? []
    expect(Object.keys(book).filter((k) => ja(book[k]!.hi).some((w) => !book[k]!.en.includes(w)))).toEqual([])
  })
})
