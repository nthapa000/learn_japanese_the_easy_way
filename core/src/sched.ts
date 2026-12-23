import { createEmptyCard, fsrs, type Card, type Grade as FGrade, type State } from 'ts-fsrs'
import { gapDays, sortEvs, type Ev, type Grade, type Skill } from './events.ts'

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
  reps: number
  lapses: number
  c: Card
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
    reps: c.reps,
    lapses: c.lapses,
    c,
  }
}

export type Cards = Map<string, CardS>

// all cards come from the log, so a lost snapshot costs nothing
export function replay(evs: readonly Ev[], from: Cards = new Map()): Cards {
  const out: Cards = new Map(from)
  for (const e of sortEvs(evs)) {
    if (e.kind !== 'review' || !e.item || !e.skill || !e.grade) continue
    const k = keyOf(e.item, e.skill)
    out.set(k, review(out.get(k), e.item, e.skill, e.grade, e.day))
  }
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
