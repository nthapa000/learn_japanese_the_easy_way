import type { UnitFile } from '@n5/content'
import { resolve } from 'node:path'
import { describe, expect, it } from 'vitest'
import { load, make } from '../../content/src/make.ts'
import { finder } from './find.ts'

const { index, files } = make(load(resolve(import.meta.dirname, '../../content')))
const units = index.units.map((u) => JSON.parse(files[index.files[`unit-${u.n}`]!]!) as UnitFile)
const find = finder(units)
const top = (q: string, n = 5) =>
  find(q)
    .slice(0, n)
    .map((x) => x.title)
const word = (k: string) => units.flatMap((u) => u.words).find((w) => w.k === k)!

describe('search', () => {
  it('finds a word by kana, in either kana', () => {
    expect(top('たべる', 1)).toEqual(['食べる'])
    expect(top('タベル', 1)).toEqual(['食べる'])
  })
  it('finds a word by kanji, even one the course writes in kana', () => {
    expect(top('食べる', 1)).toEqual(['食べる'])
    const w = units.flatMap((u) => u.words).find((x) => x.h && x.u <= 8)!
    expect(find(w.h!).map((x) => x.id)).toContain(w.id)
  })
  it('finds a word by romaji, long vowels spelled or not, and half typed', () => {
    expect(top('taberu', 1)).toEqual(['食べる'])
    expect(top('tabe')).toContain('食べる')
    expect(top('tab')).toContain('食べる')
    const id = word('コーヒー').id
    for (const q of ['koohii', 'kohi'])
      expect(
        find(q)
          .slice(0, 5)
          .map((x) => x.id),
        q,
      ).toContain(id)
  })
  it('finds a verb or adjective by another of its forms', () => {
    for (const q of ['食べます', 'tabemasu', 'たべて', 'tabemas']) expect(top(q), q).toContain('食べる')
    expect(top('nomimasu', 1)).toEqual(['飲む'])
    expect(top('おおきかった', 1)).toEqual(['大きい'])
    // the word itself comes before a form that is spelled the same: した is "under" and "did"
    expect(top('した', 1)).toEqual(['下'])
    // an ending alone is not a search for every verb
    expect(find('ました').length).toBeLessThan(10)
  })
  it('takes a question mark, and m before b as people type it', () => {
    expect(top('to eat?', 1)).toEqual(['食べる'])
    expect(top('water.', 1)).toEqual(top('water', 1))
    expect(top('shimbun', 1)).toEqual(['新聞'])
  })
  it('finds by English, the closest meaning first', () => {
    expect(top('to eat', 1)).toEqual(['食べる'])
    expect(find('Eat').map((x) => x.title)).toContain('食べる')
    expect(find('water')[0]!.gloss).toMatch(/water/)
  })
  it('finds kanji and grammar points', () => {
    expect(find('食').map((x) => `${x.kind} ${x.title}`)).toContain('kanji 食')
    expect(find('person').some((x) => x.kind === 'kanji' && x.title === '人')).toBe(true)
    expect(find('てください').some((x) => x.kind === 'grammar')).toBe(true)
    expect(find('tekudasai').some((x) => x.kind === 'grammar')).toBe(true)
  })
  it('gives nothing for nothing', () => {
    for (const q of ['', '   ', '。', 'qqqqzz']) expect(find(q), q).toEqual([])
  })
  it('answers well within 50 ms', () => {
    const t = performance.now()
    for (const q of ['a', 'い', 'taberu', 'to', '日', 'ka', 'the']) find(q)
    expect((performance.now() - t) / 7).toBeLessThan(25)
  })
})
