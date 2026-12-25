import type { Line, Phrase, Talk } from '@n5/content'
import { addDays, sortEvs, type Ev } from './events.ts'
import { plain } from './ja.ts'
import { tilesOf } from './lesson.ts'
import { mix, seeded } from './rnd.ts'

export type Beat =
  | { k: 'line'; id: string; line: Line }
  | { k: 'ask'; id: string; opts: string[]; ans: number }
  | { k: 'choose'; id: string; line: Line; opts: Line[]; ans: number }
  | { k: 'build'; id: string; line: Line; tiles: string[]; ok: string; rest: string }
  | { k: 'say'; id: string; line: Line }
  | { k: 'phrase'; id: string; p: Phrase }
export type TakeName = 'watch' | 'choose' | 'build' | 'memory' | 'encore'
export interface Take {
  name: TakeName
  beats: Beat[]
}

const END = /[。？！?]/
// one sentence is built. The one with the most words, and the rest of the line stays on show
function cut(m: string) {
  const all = m.match(/[^。？！?]+[。？！?]?/g)!.map((x) => x.trim())
  const words = (x: string) => x.split(' ').length
  const one = all.reduce((a, b) => (words(b) > words(a) ? b : a))
  return { one, rest: all.length > 1 ? m.replace(one, ' ___ ').trim() : '' }
}

// four takes, each with less help than the one before, then the key phrases alone
export function takes(t: Talk, seed = t.id): Take[] {
  const r = seeded(seed)
  const mine = (l: Line) => l.who === t.me
  const run = (name: TakeName, f: (l: Line) => Beat): Take => ({
    name,
    beats: t.lines.map((l) => (mine(l) ? f(l) : { k: 'line', id: `${name}-${l.id}`, line: l })),
  })
  const right = t.q.opts[0]!
  const opts = mix(t.q.opts, r)
  const out: Take[] = [
    {
      name: 'watch',
      beats: [
        ...t.lines.map((l): Beat => ({ k: 'line', id: `watch-${l.id}`, line: l })),
        { k: 'ask', id: 'ask', opts, ans: opts.indexOf(right) },
      ],
    },
    run('choose', (l) => {
      const seen = new Set([plain(l.m)])
      // the learner's own other lines are the best wrong choices, then the partner's
      const bad = [
        ...mix(
          t.lines.filter((x) => mine(x)),
          r,
        ),
        ...mix(
          t.lines.filter((x) => !mine(x)),
          r,
        ),
      ]
        .filter((x) => !seen.has(plain(x.m)) && x.en !== l.en && seen.add(plain(x.m)))
        .slice(0, 2)
      const o = mix([l, ...bad], r)
      return { k: 'choose', id: `choose-${l.id}`, line: l, opts: o, ans: o.indexOf(l) }
    }),
    run('build', (l) => {
      const { one, rest } = cut(l.m)
      const tiles = tilesOf(one).map((x) => x.replace(END, ''))
      // one word has nothing to put in order, so it is said instead
      if (tiles.length < 2) return { k: 'say', id: `build-${l.id}`, line: l }
      let m = mix(tiles, r)
      if (m.join() === tiles.join()) m = [...tiles.slice(1), tiles[0]!]
      return { k: 'build', id: `build-${l.id}`, line: l, tiles: m, ok: plain(one).replace(/[。、？！?]/g, ''), rest }
    }),
    run('memory', (l) => ({ k: 'say', id: `memory-${l.id}`, line: l })),
  ]
  if (t.phrases.length)
    out.push({ name: 'encore', beats: mix(t.phrases, r).map((p) => ({ k: 'phrase', id: p.id, p })) })
  return out
}

export interface SceneS {
  takes: Take[]
  t: number
  i: number
  again: Beat[] // missed beats, asked once more at the end of the take
  back: Record<string, number>
  right: number
  tried: number
  done: boolean
}
// n cuts the play short, for a scene that is only half open
export const startScene = (t: Talk, seed?: string, n?: number): SceneS => ({
  takes: takes(t, seed).slice(0, n),
  t: 0,
  i: 0,
  again: [],
  back: {},
  right: 0,
  tried: 0,
  done: false,
})

const beatsNow = (s: SceneS) => [...s.takes[s.t]!.beats, ...s.again]
export const beat = (s: SceneS): Beat | undefined => (s.done ? undefined : beatsNow(s)[s.i])

// ok is undefined for a line that only plays. A missed line comes back twice at most
export function step(s: SceneS, ok?: boolean): SceneS {
  const b = beat(s)
  if (!b) return s
  const n = { ...s, back: { ...s.back }, again: [...s.again] }
  if (ok !== undefined) {
    const first = !n.back[b.id]
    if (first) {
      n.tried++
      if (ok) n.right++
    }
    // the question shows its answer before moving on, so it is not asked again
    if (!ok && b.k !== 'ask' && (n.back[b.id] ?? 0) < 2) {
      n.back[b.id] = (n.back[b.id] ?? 0) + 1
      n.again.push(b)
    }
  }
  n.i++
  if (n.i >= beatsNow(n).length) {
    n.t++
    n.i = 0
    n.again = []
    n.back = {}
    n.done = n.t >= n.takes.length
  }
  return n
}

const RETURN = [1, 3, 7]
// after the first full play, a scene comes back 1, 3 and 7 days later
export function sceneDue(evs: readonly Ev[], id: string): { plays: number; due: string | null } {
  let plays = 0
  let due: string | null = null
  for (const e of sortEvs(evs)) {
    // a short play sets no replay days
    if (e.kind !== 'scene' || e.item !== id || e.data.short) continue
    // playing early is welcome, but only a play that was due moves the plan on
    if (plays > 0 && (due === null || e.day < due)) continue
    due = plays < RETURN.length ? addDays(e.day, RETURN[plays]!) : null
    plays++
  }
  return { plays, due }
}
