import { addDays, gapDays, live, type Ev } from './events.ts'
import type { CardS } from './sched.ts'

export interface Streak {
  days: number
  today: boolean // has today been counted yet
  frozen: string[] // missed days that a freeze covered
}
const WORK = new Set(['review', 'lesson', 'scene', 'exam'])

// a day counts with any finished work. Two missed days in seven are forgiven, and a pause costs nothing
export function streak(evs: readonly Ev[], today: string): Streak {
  const on = new Set(evs.filter((e) => WORK.has(e.kind)).map((e) => e.day))
  const paused = pauses(evs)
  const frozen: string[] = []
  let days = on.has(today) ? 1 : 0
  let d = addDays(today, -1)
  // freezes at the end of the run do not count as days, so they wait until a real day follows
  let open: string[] = []
  for (; ; d = addDays(d, -1)) {
    if (on.has(d)) {
      days++
      frozen.push(...open)
      open = []
    } else if (!paused(d)) {
      const week = [...frozen, ...open].filter((f) => gapDays(d, f) < 7).length
      if (week >= 2) break
      open.push(d)
    }
    if (gapDays(d, today) > 4000 || !later(on, d)) break
  }
  return { days, today: on.has(today), frozen: frozen.sort() }
}
// the new count if work done now would add a day to a run, else 0
export function streakUp(evs: readonly Ev[], today: string): number {
  // a ladder is written during a lesson, so it must not count that day before the lesson does
  const s = streak(
    evs.filter((e) => !(e.data.ladder && e.day === today)),
    today,
  )
  return !s.today && s.days ? s.days + 1 : 0
}
const later = (on: Set<string>, d: string) => [...on].some((x) => x < d)

// setting lines "pause" and "resume" mark a break, for exams or travel
function pauses(evs: readonly Ev[]) {
  const marks = evs
    .filter((e) => e.kind === 'setting' && (e.data.pause === true || e.data.pause === false))
    .sort((a, b) => (a.at < b.at ? -1 : 1))
  return (day: string) => {
    let off = false
    for (const m of marks) if (m.day <= day) off = m.data.pause === true
    return off
  }
}

// points pay for remembering what was due, much less for repeating something easy
export function points(evs: readonly Ev[]): number {
  let n = 0
  const seen = new Set<string>()
  for (const e of live(evs)) {
    if (e.kind === 'review' && (e.grade ?? 0) > 1) n += e.data.due ? 10 : 4
    if ((e.kind === 'lesson' || e.kind === 'scene') && e.data.pass !== false && !e.data.out) {
      // a short play pays as a repeat, and leaves the first time for the full one
      const first = !e.data.short && !seen.has(`${e.kind}${e.item}`)
      if (!e.data.short) seen.add(`${e.kind}${e.item}`)
      n += first ? 20 : 5
    }
  }
  return n
}

export interface Bar {
  known: number // recalled after a gap of seven days or more
  met: number
  all: number
}
type All = { signs: string[]; words: string[]; kanji: string[]; gram: string[] }
export type BarName = 'signs' | 'words' | 'kanji' | 'gram' | 'hear'
// the items behind a bar: remembered, met but not yet, and the rest
export interface Split {
  known: string[]
  learning: string[]
  left: string[]
}

// known means it survived a week, not that it was seen once
export function split(cards: Iterable<CardS>, all: All): Record<BarName, Split> {
  const best = new Map<string, number>()
  const ears = new Map<string, number>()
  for (const c of cards) {
    best.set(c.item, Math.max(best.get(c.item) ?? 0, c.held))
    if (c.skill === 'hear' && c.reps) ears.set(c.item, c.held)
  }
  const of = (ids: string[], m = best): Split => ({
    known: ids.filter((i) => (m.get(i) ?? 0) >= 7),
    learning: ids.filter((i) => m.has(i) && m.get(i)! < 7),
    left: ids.filter((i) => !m.has(i)),
  })
  return {
    signs: of(all.signs),
    words: of(all.words),
    kanji: of(all.kanji),
    gram: of(all.gram),
    hear: of([...all.signs, ...all.words], ears),
  }
}

// the same lists as numbers, so a count can never differ from what it opens
export function bars(cards: Iterable<CardS>, all: All): Record<BarName, Bar> {
  return Object.fromEntries(
    Object.entries(split(cards, all)).map(([k, s]) => [
      k,
      {
        known: s.known.length,
        met: s.known.length + s.learning.length,
        all: s.known.length + s.learning.length + s.left.length,
      },
    ]),
  ) as Record<BarName, Bar>
}

// which lessons are finished, and what comes next
export function finished(evs: readonly Ev[]): Set<string> {
  return new Set(evs.filter((e) => e.kind === 'lesson' && e.item && e.data.pass !== false).map((e) => e.item!))
}
export function nextLesson(order: readonly string[], done: ReadonlySet<string>): string | null {
  // after a test-out the learner goes on from there, not back to the holes
  let last = -1
  order.forEach((id, i) => done.has(id) && (last = i))
  return order.slice(last + 1).find((id) => !done.has(id)) ?? order.find((id) => !done.has(id)) ?? null
}
