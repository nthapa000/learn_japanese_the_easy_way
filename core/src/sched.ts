import { createEmptyCard, fsrs, type Card, type Grade as FGrade, type State } from 'ts-fsrs'
import { addDays, gapDays, live, sortEvs, type Ev, type Grade, type Skill } from './events.ts'

// 90% recall target, never more than 45 days, and no same-day steps: the lesson does those
const F = fsrs({ request_retention: 0.9, maximum_interval: 45, enable_short_term: false, enable_fuzz: false })

export interface CardS {
  key: string
  item: string
  skill: Skill
  due: string // a day, not a time: reviews open in the morning
  last: string
  first: string
  gap: number // days given at the last review
  held: number // longest wait it has come back right from, gone once it is forgotten
  reps: number
  lapses: number
  ok: number // days it was right
  c: Card
  added?: true // put in by the learner and not yet asked
  hard?: string // the last day of "this one is hard"
}
export const keyOf = (item: string, skill: Skill) => `${item}:${skill}`

const noon = (day: string) => new Date(`${day}T12:00:00Z`)

export function review(old: CardS | undefined, item: string, skill: Skill, grade: Grade, day: string): CardS {
  // a second answer on the same day changes nothing, the first one is the honest one
  if (old && old.last >= day) return old
  const c = F.next(old?.c ?? createEmptyCard(noon(day)), noon(day), grade as FGrade).card
  const due = c.due.toISOString().slice(0, 10)
  return {
    key: keyOf(item, skill),
    item,
    skill,
    due,
    last: day,
    first: old?.first ?? day,
    gap: gapDays(day, due),
    // a word put in by hand was never learned, so its first wait proves nothing
    held: grade > 1 && old && !old.added ? Math.max(old.held, gapDays(old.last, day)) : 0,
    reps: c.reps,
    lapses: c.lapses,
    ok: (old?.ok ?? 0) + (grade > 1 ? 1 : 0),
    c,
  }
}

// how long "this one is hard" lasts
const HARD = 30
// half the wait, rounded up. Only the due day moves, so the memory of the card is not touched
const half = (c: CardS) => addDays(c.last, Math.ceil(c.gap / 2))

export type Cards = Map<string, CardS>
// the due day of a card that will not be asked again
export const NEVER = '9999-12-31'

// for words, skills open in turn: otherwise daily reviews grow four times as fast
const NEXT: Partial<Record<Skill, Skill>> = { read: 'hear', hear: 'recall' }
const BEFORE: Partial<Record<Skill, Skill>> = { hear: 'read', recall: 'hear' }
const OPENS = 2 // days right before the next skill opens
const isWord = (item: string) => /^v\d/.test(item)

// a card nobody has answered yet, first due tomorrow
function opened(item: string, skill: Skill, day: string): CardS {
  const due = addDays(day, 1)
  const c = createEmptyCard(noon(due))
  return {
    key: keyOf(item, skill),
    item,
    skill,
    due,
    last: day,
    first: day,
    gap: 1,
    held: 0,
    reps: 0,
    lapses: 0,
    ok: 0,
    c,
  }
}

// all cards come from the log, so a lost snapshot costs nothing
export function replay(evs: readonly Ev[], today: string, from: Cards = new Map()): Cards {
  const out: Cards = new Map(from)
  // an answer dated ahead comes from a wrong clock and would hide the card for years
  const last = addDays(today, 1)
  const known = new Set<string>()
  for (const e of sortEvs(live(evs))) {
    if (e.kind === 'setting' && e.item && e.data.known) known.add(e.item)
    // asked for by the learner: a card from tomorrow, unless one is there already
    if (e.kind === 'setting' && e.item && e.data.add && e.day <= last) {
      const item = e.item
      // after "I know this" its old day has mostly passed, so it is given tomorrow
      if (known.delete(item))
        for (const [k, c] of out) if (c.item === item) out.set(k, { ...c, due: addDays(e.day, 1) })
      // words and kanji are read first, grammar is produced, as in lessons
      const skill = /^(v\d|k_)/.test(item) ? 'read' : 'recall'
      if (![...out.values()].some((c) => c.item === item))
        out.set(keyOf(item, skill), { ...opened(item, skill, e.day), added: true })
      // missed in a unit check: back tomorrow, however long it had been given
      const next = addDays(e.day, 1)
      if (e.data.soon) for (const [k, c] of out) if (c.item === item && c.due > next) out.set(k, { ...c, due: next })
    }
    // hard: back sooner for a month, never on the day it was marked. false takes the mark off
    if (e.kind === 'setting' && e.item && typeof e.data.hard === 'boolean' && e.day <= last)
      for (const [k, c] of out) {
        if (c.item !== e.item) continue
        if (e.data.hard) {
          const next = addDays(e.day, 1)
          const soon = half(c) > next ? half(c) : next
          out.set(k, { ...c, hard: addDays(e.day, HARD), due: c.due < soon ? c.due : soon })
        } else if (c.hard) {
          const full = addDays(c.last, c.gap)
          const rest = { ...c, due: c.due > full ? c.due : full }
          delete rest.hard
          out.set(k, rest)
        }
      }
    // skipped: the same card, a day later
    if (e.kind === 'setting' && e.item && e.data.later) {
      const next = addDays(e.day, 1)
      for (const [k, c] of out) if (c.item === e.item && c.due < next) out.set(k, { ...c, due: next })
    }
    if (e.kind !== 'review' || !e.item || !e.skill || !e.grade || e.day > last) continue
    const k = keyOf(e.item, e.skill)
    const before = isWord(e.item) ? BEFORE[e.skill] : undefined
    if (before && !out.has(k)) continue
    const old = out.get(k)
    const card = review(old, e.item, e.skill, e.grade, e.day)
    const hard = old?.hard
    // a second answer in a day gives the old card back, and that one may have been skipped
    if (card !== old && hard) {
      card.hard = hard
      if (e.day <= hard) card.due = half(card)
    }
    out.set(k, card)
    const next = isWord(e.item) ? NEXT[e.skill] : undefined
    if (next && card.ok >= OPENS && !out.has(keyOf(e.item, next)))
      out.set(keyOf(e.item, next), { ...opened(e.item, next, e.day), ...(card.hard && { hard: card.hard }) })
  }
  // marked as known by the learner: never due, and not counted as remembered
  for (const [k, c] of out) if (known.has(c.item)) out.set(k, { ...c, due: NEVER })
  return out
}

// how likely the learner still knows it today, 0 to 1
export const chance = (c: CardS, day: string) => F.retrievability(c.c, noon(day))

export interface Tried {
  right: boolean // on the first try
  hint: boolean
  ms: number
}
// the learner is never asked to grade. usual is their own middle time for this kind of question
export function grade(t: Tried, usual: number): Grade {
  if (!t.right) return 1
  return t.hint || t.ms > usual * 2.5 ? 2 : 3
}

export type { State }
