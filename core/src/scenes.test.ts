import type { Talk } from '@n5/content'
import { resolve } from 'node:path'
import { describe, expect, it } from 'vitest'
import { load, make } from '../../content/src/make.ts'
import type { Ev } from './events.ts'
import { reached } from './home.ts'
import { romaji } from './ja.ts'
import { beat, sceneDue, startScene, step } from './scene.ts'
import { points } from './score.ts'
import { findScenes, firstSet, gateOf, groupOf } from './scenes.ts'

const { index, files } = make(load(resolve(import.meta.dirname, '../../content')))
const talk = (id: string) => JSON.parse(files[index.files[id]!]!) as Talk

let n = 0
const ev = (kind: Ev['kind'], item: string, data: Ev['data'] = {}): Ev => ({
  id: String(++n).padStart(4, '0'),
  dev: 'a',
  kind,
  item,
  data,
  at: '2026-12-24T10:00:00Z',
  day: '2026-12-24',
  cv: '1',
})
const lastOf = (unit: number) => index.units[unit - 1]!.lessons.findLast((l) => l.kind === 'new')!.id

describe('the unit a learner has reached', () => {
  it('is 1 at the start', () => expect(reached(index, [])).toBe(1))
  it('is the unit of the next lesson', () => {
    const l = index.units[8]!.lessons[0]!.id
    expect(reached(index, [ev('lesson', l, { pass: true })])).toBe(9)
  })
  it('is the last unit once nothing is left', () => {
    const all = index.units.flatMap((u) => u.lessons.map((l) => ev('lesson', l.id, { pass: true })))
    expect(reached(index, all)).toBe(36)
  })
  it('lets every scene open for somebody who reached unit 31', () => {
    const unit = reached(index, [ev('lesson', lastOf(31), { pass: true })])
    for (const s of index.scenes) expect(gateOf(s, unit, []), s.id).toBe('all')
  })
})

describe('what is open', () => {
  const easy = index.scenes.filter((s) => s.easy)
  it('has six survival scenes, all from daily life', () => {
    expect(easy.length).toBe(6)
    for (const s of easy) expect(groupOf(s.field)).toBe('daily')
  })
  it('gives a newcomer those six in two takes and shuts the rest', () => {
    const got = index.scenes.map((s) => gateOf(s, 1, []))
    expect(got.filter((g) => g === 'two').length).toBe(6)
    expect(got.filter((g) => g === 'shut').length).toBe(37)
  })
  it('opens all four takes at the unit in the pack, not one before', () => {
    for (const s of index.scenes) {
      expect(gateOf(s, s.from, []), s.id).toBe('all')
      expect(gateOf(s, s.from - 1, []), s.id).toBe(s.easy ? 'two' : 'shut')
    }
  })
  it('keeps a scene open that was once played through', () => {
    const s = index.scenes.find((x) => !x.easy)!
    expect(gateOf(s, 1, [ev('scene', s.id, { pass: true })])).toBe('all')
  })
  it('sorts the other jobs together', () => {
    const many = index.scenes.map((s) => groupOf(s.field))
    expect(['daily', 'software', 'jobs'].map((g) => many.filter((x) => x === g).length)).toEqual([16, 15, 12])
  })
})

describe('the set the list opens on', () => {
  const at = (unit: number) => index.scenes.map((s) => ({ ...s, gate: gateOf(s, unit, []) }))
  it('is the chosen one when something in it can be played', () => {
    expect(firstSet(at(9), 'software')).toBe('software')
    expect(firstSet(at(31), 'jobs')).toBe('jobs')
  })
  it('is daily life when the chosen one is all shut, or none was chosen', () => {
    expect(firstSet(at(1), 'software')).toBe('daily')
    expect(firstSet(at(1), 'jobs')).toBe('daily')
    expect(firstSet(at(31), '')).toBe('daily')
  })
})

describe('the short play', () => {
  it('leaves the first-play points for the full play', () => {
    const short = ev('scene', 'c_d03', { pass: true, short: true })
    expect(points([short])).toBe(5)
    expect(points([short, ev('scene', 'c_d03', { pass: true })])).toBe(25)
  })
  it('is takes 1 and 2 only, and ends', () => {
    for (const s of index.scenes.filter((x) => x.easy)) {
      let p = startScene(talk(s.id), s.id, 2)
      expect(p.takes.map((t) => t.name)).toEqual(['watch', 'choose'])
      for (let i = 0; i < 200 && !p.done; i++) p = step(p, beat(p)!.k === 'line' ? undefined : false)
      expect(p.done, s.id).toBe(true)
    }
  })
  it('sets no replay days and is not counted as a play', () => {
    const short = ev('scene', 'c_d03', { pass: true, short: true })
    expect(sceneDue([short], 'c_d03')).toEqual({ plays: 0, due: null })
    expect(sceneDue([short, ev('scene', 'c_d03', { pass: true })], 'c_d03').plays).toBe(1)
    expect(
      gateOf(
        index.scenes.find((s) => s.id === 'c_d03')!,
        1,
        [short],
      ),
    ).toBe('two')
  })
})

describe('search', () => {
  const ids = (q: string) => findScenes(index.scenes, q).map((s) => s.id)
  it('looks at the title, the place and the aim, in any case', () => {
    expect(ids('CONVENIENCE')).toContain('c_d03')
    expect(ids('konbini')).toContain('c_d03')
    expect(ids('pay')).toContain('c_d03')
  })
  it('wants every word, in any order', () => expect(ids('store convenience')).toEqual(['c_d03']))
  it('gives all for an empty box and none for nonsense', () => {
    expect(ids('  ').length).toBe(43)
    expect(ids('zzzz')).toEqual([])
  })
})

describe('romaji help', () => {
  it('reads the kana, one word group at a time', () => expect(romaji('お{弁当|べんとう}')).toBe('obentou'))
  it('says the particles as they sound', () => {
    expect(romaji('{駅|えき}は どこですか。')).toBe('ekiwa dokodesuka.')
    expect(romaji('こちらへ どうぞ。')).toBe('kochirae douzo.')
    expect(romaji('お{茶|ちゃ}を')).toBe('ochao')
    expect(romaji('では、')).toBe('dewa,')
    expect(romaji('こんにちは。')).toBe('konnichiwa.')
    expect(romaji('〜は')).toBe('~wa')
  })
  it('leaves a sound that is no particle alone', () => {
    expect(romaji('はは')).toBe('haha')
    expect(romaji('ははは')).toBe('hahawa')
    expect(romaji('{歯|は}。')).toBe('ha.')
    expect(romaji('はい。')).toBe('hai.')
  })
  it('spaces what follows a mark, and keeps English words', () => {
    expect(romaji('はい。あ、かさ!')).toBe('hai. a, kasa!')
    expect(romaji('Python と Go が')).toBe('Python to Go ga')
  })
  it('spaces an opening quote after a stop', () => {
    expect(romaji('ます。「{改札|かいさつ}」は')).toBe('masu. ‘kaisatsu’wa')
  })
  it('leaves no kana in any line of a survival scene', () => {
    for (const s of index.scenes.filter((x) => x.easy)) {
      const t = talk(s.id)
      for (const m of [...t.lines.map((l) => l.m), ...t.words.map((w) => w.m), t.q.m, ...t.q.opts])
        expect(romaji(m), m).not.toMatch(/[ぁ-ヿ一-龥]/)
    }
  })
})
