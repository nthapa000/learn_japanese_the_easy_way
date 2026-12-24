import type { UnitFile } from '@n5/content'
import { resolve } from 'node:path'
import { describe, expect, it } from 'vitest'
import { load, make } from '../../content/src/make.ts'
import { kana, plain } from './ja.ts'
import { splitter } from './words.ts'

const { index, files } = make(load(resolve(import.meta.dirname, '../../content')))
const units = index.units.map((u) => JSON.parse(files[index.files[`unit-${u.n}`]!]!) as UnitFile)
const split = splitter(units)
const words = new Map(units.flatMap((u) => u.words).map((w) => [w.id, w]))
// each tappable piece with the reading of its first word
const tapped = (m: string) =>
  split(m)
    .flat()
    .flatMap((p) => (p.ids.length ? [`${plain(p.m)}=${words.get(p.ids[0]!)!.k}`] : []))

describe('the words of a sentence', () => {
  it('leaves the particles alone', () => {
    expect(tapped('{私|わたし}は パンを {食|た}べます。')).toEqual(['私=わたし', 'パン=パン', '食べます=たべる'])
  })
  it('knows a verb or adjective in another form', () => {
    expect(tapped('{食|た}べて ください。')[0]).toBe('食べて=たべる')
    expect(tapped('{行|い}きたいです。')[0]).toBe('行きたい=いく')
  })
  it('takes the longest word', () => {
    expect(tapped('こんばんは。')).toEqual(['こんばんは=こんばんは'])
  })
  it('does not take a kanji for a word that is read another way', () => {
    for (const x of tapped('{二人|ふたり}です。')) expect(x).not.toMatch(/^二=/)
  })
  it('gives nothing for a single kana', () => {
    expect(tapped('と が に は を')).toEqual([])
  })
  it('does not read いけません as a pond', () => {
    expect(tapped('いけません。')).toEqual([])
  })
  it('loses and adds nothing, over every line of the course', () => {
    const all = units.flatMap((u) => [...u.sents, ...(u.talk?.lines ?? [])])
    let hit = 0
    for (const s of all) {
      const out = split(s.m)
      expect(out.map((g) => g.map((p) => p.m).join('')).join(' ')).toBe(s.m.split(' ').filter(Boolean).join(' '))
      expect(
        kana(
          out
            .flat()
            .map((p) => p.m)
            .join(''),
        ),
      ).toBe(kana(s.m))
      hit += Number(out.flat().some((p) => p.ids.length))
    }
    // nearly every line has something to tap
    expect(hit / all.length).toBeGreaterThan(0.95)
  })
})
