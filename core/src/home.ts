import type { IndexFile } from '@n5/content'
import type { Ev } from './events.ts'
import { session } from './review.ts'
import { replay } from './sched.ts'
import { finished, nextLesson, streak } from './score.ts'

export type LessonState = 'done' | 'next' | 'open' | 'locked' | 'soon'
type Row = IndexFile['units'][number]['lessons'][number]
// scenes, games and exams have no screen yet, so they never hold a learner back
const BUILT = new Set<Row['kind']>(['new', 'check'])
// the one exam part with a screen so far
export const STAR_ROW = 'u34l02'
const built = (l: Row) => BUILT.has(l.kind) || l.id === STAR_ROW

// the unit of the next lesson, or the last one when none is left
export function reached(ix: IndexFile, evs: readonly Ev[]): number {
  const order = ix.units.flatMap((u) => u.lessons.filter(built).map((l) => l.id))
  const at = nextLesson(order, finished(evs))
  return at ? ix.units.find((u) => u.lessons.some((l) => l.id === at))!.n : ix.units.length
}

export function home(ix: IndexFile, evs: readonly Ev[], today: string, daily?: number) {
  const done = finished(evs)
  const order = ix.units.flatMap((u) => u.lessons.filter(built).map((l) => l.id))
  const at = nextLesson(order, done)
  const limit = at ? order.indexOf(at) : order.length
  const state = (l: Row): LessonState => {
    if (!built(l)) return 'soon'
    if (done.has(l.id)) return 'done'
    if (l.id === at) return 'next'
    return order.indexOf(l.id) < limit ? 'open' : 'locked'
  }

  const worlds: { name: string; units: Unit[] }[] = []
  let before = ''
  for (const u of ix.units) {
    const lessons = u.lessons.map((l) => ({ ...l, state: state(l) }))
    // a unit with nothing built is coming: no lesson anywhere would unlock it
    const soon = lessons.every((l) => l.state === 'soon')
    const shut = !soon && lessons.every((l) => l.state === 'locked' || l.state === 'soon')
    const unit: Unit = { n: u.n, title: u.title, lessons, soon, ...(shut && { why: `Finish ${before} to open this.` }) }
    if (!soon) before = u.title
    const w = worlds.at(-1)
    if (w?.name === u.world) w.units.push(unit)
    else worlds.push({ name: u.world, units: [unit] })
  }

  const cards = [...replay(evs, today).values()]
  return {
    worlds,
    next: at ? ix.units.flatMap((u) => u.lessons).find((l) => l.id === at)! : null,
    due: session(evs, today, daily).cards.length,
    // remembered means it came back right after a week or more
    known: new Set(cards.filter((c) => c.held >= 7).map((c) => c.item)).size,
    total: ix.units.reduce((n, u) => n + u.size.reduce((a, b) => a + b, 0), 0),
    days: streak(evs, today).days,
    fresh: !done.size,
  }
}

interface Unit {
  n: number
  title: string
  soon: boolean
  why?: string
  lessons: (Row & { state: LessonState })[]
}
