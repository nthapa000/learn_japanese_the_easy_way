import type { Talk, UnitFile } from '@n5/content'
import { resolve } from 'node:path'
import { describe, expect, it } from 'vitest'
import { load, make } from '../../content/src/make.ts'
import { addDays, type Ev } from './events.ts'
import { plain } from './ja.ts'
import { beat, sceneDue, startScene, step, takes } from './scene.ts'

const { index, files } = make(load(resolve(import.meta.dirname, '../../content')))
const scenes = index.scenes.map((s) => JSON.parse(files[index.files[s.id]!]!) as Talk)
const talks = index.units.slice(0, 32).map((u) => (JSON.parse(files[index.files[`unit-${u.n}`]!]!) as UnitFile).talk!)
const all = [...scenes, ...talks]

// plays a whole scene, answering by the rule given
function robot(t: Talk, answer: (n: number) => boolean) {
  let s = startScene(t)
  let n = 0
  while (!s.done && n < 500) {
    const b = beat(s)!
    s = step(s, b.k === 'line' ? undefined : answer(n))
    n++
  }
  return { s, n }
}

describe('the robot player', () => {
  it('has all 43 scenes and 32 unit talks', () => expect([scenes.length, talks.length]).toEqual([43, 32]))
  it('finishes every scene when always right', () => {
    for (const t of all) {
      const { s } = robot(t, () => true)
      expect(s.done, t.id).toBe(true)
      expect(s.right, t.id).toBe(s.tried)
    }
  })
  it('finishes every scene when always wrong, and is never stuck', () => {
    for (const t of all) {
      const { s, n } = robot(t, () => false)
      expect(s.done, t.id).toBe(true)
      expect(s.right, t.id).toBe(0)
      // each missed beat came back twice, no more
      expect(n, t.id).toBeLessThanOrEqual(takes(t).reduce((a, k) => a + k.beats.length * 3, 0))
    }
  })
  it('finishes with mixed answers', () => {
    for (const t of all) expect(robot(t, (n) => n % 3 !== 0).s.done, t.id).toBe(true)
  })
})

describe('the takes', () => {
  it('offer three different lines, one of them right', () => {
    for (const t of all)
      for (const b of takes(t)[1]!.beats) {
        if (b.k !== 'choose') continue
        expect(new Set(b.opts.map((o) => plain(o.m))).size, b.id).toBe(b.opts.length)
        expect(b.opts.length, b.id).toBeGreaterThanOrEqual(2)
        expect(b.opts[b.ans]).toBe(b.line)
      }
  })
  it('build one sentence at a time, and show the rest of the line around it', () => {
    for (const t of all)
      for (const b of takes(t)[2]!.beats)
        if (b.k === 'build') {
          // nothing from two sentences is glued into one tile
          for (const x of b.tiles) expect(plain(x), t.id).not.toMatch(/[。？！?]./)
          expect(b.rest === '' || b.rest.includes('___'), t.id).toBe(true)
        }
    const amit = takes(scenes.find((x) => x.id === 'c_s01')!)[2]!.beats.find((b) => b.k === 'build')!
    expect(amit.k === 'build' && plain(amit.rest)).toContain('___')
  })
  it('asks the question once, even when the first answer was wrong', () => {
    let s = startScene(scenes[0]!)
    while (beat(s)!.k !== 'ask') s = step(s)
    s = step(s, false)
    expect([s.takes[s.t]!.name, s.tried, s.right]).toEqual(['choose', 1, 0])
  })
  it('build each line from its own words', () => {
    for (const t of all)
      for (const b of takes(t)[2]!.beats)
        if (b.k === 'build') expect([...plain(b.tiles.join(''))].sort().join('')).toBe([...b.ok].sort().join(''))
  })
  it('ask the question with the right answer in it', () => {
    for (const t of all) {
      const b = takes(t)[0]!.beats.at(-1)!
      expect(b.k === 'ask' && b.opts[b.ans]).toBe(t.q.opts[0])
    }
  })
})

describe('coming back', () => {
  const D0 = '2026-12-24'
  const play = (day: string, n: number): Ev => ({
    id: String(n),
    dev: 'a',
    kind: 'scene',
    item: 'c_s01',
    data: {},
    at: `${day}T10:00:00Z`,
    day,
    cv: '1',
  })
  it('returns after 1, 3 and 7 days, then rests', () => {
    const e = [play(D0, 1)]
    expect(sceneDue(e, 'c_s01')).toEqual({ plays: 1, due: addDays(D0, 1) })
    e.push(play(addDays(D0, 1), 2))
    expect(sceneDue(e, 'c_s01').due).toBe(addDays(D0, 4))
    e.push(play(addDays(D0, 5), 3))
    expect(sceneDue(e, 'c_s01').due).toBe(addDays(D0, 12))
    e.push(play(addDays(D0, 12), 4))
    expect(sceneDue(e, 'c_s01')).toEqual({ plays: 4, due: null })
  })
  it('lets an extra play today change nothing', () => {
    expect(sceneDue([play(D0, 1), play(D0, 2)], 'c_s01')).toEqual({ plays: 1, due: addDays(D0, 1) })
  })
  it('knows a scene never played', () => expect(sceneDue([], 'c_s01')).toEqual({ plays: 0, due: null }))
})
