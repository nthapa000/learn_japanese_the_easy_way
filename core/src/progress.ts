// what the progress page lists, all worked out from the log
import { addDays, type Ev } from './events.ts'
import { sceneDue } from './scene.ts'
import { chance, NEVER, type CardS } from './sched.ts'

// writing waits for the pad, so reviews never ask it
const asked = (c: CardS) => c.skill !== 'write' && c.due !== NEVER

// words coming up in seven days, today included. A late one is due today
export function dueWeek(cards: Iterable<CardS>, today: string): { day: string; items: string[] }[] {
  const first = new Map<string, string>()
  const end = addDays(today, 6)
  for (const c of cards) {
    if (!/^v\d/.test(c.item) || !asked(c) || c.due > end) continue
    const day = c.due < today ? today : c.due
    if (day < (first.get(c.item) ?? NEVER)) first.set(c.item, day)
  }
  const days = [...new Set(first.values())].sort()
  return days.map((day) => ({ day, items: [...first].flatMap(([i, d]) => (d === day ? [i] : [])).sort() }))
}

const missed = (c: CardS) => c.held === 0 && c.ok < c.reps

// the memory that would fade soonest. Not the chance today: that is full again right after a miss
export function weakest(cards: Iterable<CardS>, today: string, has: (item: string) => boolean): CardS[] {
  const sorted = [...cards]
    .filter((c) => c.reps && asked(c) && has(c.item))
    .map((c) => ({ c, p: chance(c, today) }))
    .sort(
      (a, b) =>
        // a word missed last time leads: a long known one stays stable even after a miss
        Number(missed(b.c)) - Number(missed(a.c)) ||
        a.c.c.stability - b.c.c.stability ||
        b.c.lapses - a.c.lapses ||
        a.p - b.p ||
        (a.c.key < b.c.key ? -1 : 1),
    )
  const seen = new Set<string>()
  return sorted.flatMap(({ c }) => (seen.has(c.item) || seen.size === 10 ? [] : (seen.add(c.item), [c])))
}

// by heart means the whole replay plan is done: the first play, then 1, 3 and 7 days on
export function byHeart(evs: readonly Ev[], ids: readonly string[]) {
  const heart: string[] = []
  const going: { id: string; due: string }[] = []
  const left: string[] = []
  for (const id of ids) {
    const { plays, due } = sceneDue(evs, id)
    if (!plays) left.push(id)
    else if (due) going.push({ id, due })
    else heart.push(id)
  }
  return { heart, going, left }
}
