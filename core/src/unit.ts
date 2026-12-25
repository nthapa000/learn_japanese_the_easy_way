// the unit check after its lessons, and the same questions as a way to skip a unit or a world
import type { IndexFile, UnitFile } from '@n5/content'
import type { Ev } from './events.ts'
import { checkLesson, type Ask, type Pool } from './lesson.ts'
import { results, type Play } from './player.ts'
import { mix, seeded } from './rnd.ts'
import { testOut } from './start.ts'

export const testId = (from: number, to: number) => `out-${from}-${to}`
export function testSpan(id: string): [number, number] | null {
  const m = /^out-(\d+)-(\d+)$/.exec(id)
  return m && Number(m[1]) <= Number(m[2]) ? [Number(m[1]), Number(m[2])] : null
}

// one unit, or one whole world. Anything wider would let ten questions skip the course
export function testName(ix: IndexFile, from: number, to: number): string | null {
  const has = ix.units.filter((u) => u.lessons.some((l) => l.kind === 'check'))
  const first = has.find((u) => u.n === from)
  if (!first) return null
  if (from === to) return first.title
  const world = has.filter((u) => u.world === first.world)
  return world[0]!.n === from && world.at(-1)!.n === to ? first.world : null
}

// the units of a span as one, so a world is asked like a unit
export function joined(units: readonly UnitFile[]): UnitFile {
  const last = units.at(-1)!
  return {
    ...last,
    kana: units.flatMap((u) => u.kana),
    words: units.flatMap((u) => u.words),
    kanji: units.flatMap((u) => u.kanji),
    gram: units.flatMap((u) => u.gram),
    sents: units.flatMap((u) => u.sents),
    // lines of two conversations would not answer each other
    talk: units.length === 1 ? last.talk : null,
  }
}

export function testCheck(units: readonly UnitFile[], pool: Pool, seed: string): Ask[] {
  const u = joined(units)
  // where signs are what is taught, reading them is what is tested: the words are not known yet
  const signs = !u.gram.length && u.kana.length > 0
  // shuffled, or the form questions would always be about the first point
  const gram = mix(u.gram, seeded(`${seed}g`))
  const asked = signs ? { ...u, words: [], kanji: [], sents: [], talk: null } : { ...u, gram }
  return checkLesson(asked, pool, seed)
}

// a reply heard in a conversation is scored but has no card, so nothing of it comes back
export const comesBack = (log: Play['log']) => log.some((l) => !l.right && !l.once)

type Line = Pick<Ev, 'kind' | 'item' | 'skill' | 'grade' | 'data'>

const holds = (u: UnitFile, i: string) => [u.kana, u.words, u.kanji, u.gram].some((l) => l.some((x) => x.id === i))

// what a finished check writes. `test` is a test-out of these units
export function checkLines(p: Play, id: string, units: readonly UnitFile[], test: boolean): Line[] {
  const all = results(p, id)
  const end = all.pop()!
  // lessons are graded on the first answer. A check may ask one point twice, and either miss counts
  const bad = new Set(p.log.filter((l) => !l.right && !l.once).map((l) => `${l.item}:${l.skill}`))
  for (const l of all) if (bad.has(`${l.item}:${l.skill}`)) l.grade = 1
  const missed = all.filter((l) => l.grade === 1)
  // a miss is in reviews from tomorrow, even where its own line makes no card
  const back = [...new Set(missed.map((l) => l.item!))].map((item) => ({
    kind: 'setting' as const,
    item,
    data: { add: true, soon: true, u: units.find((u) => holds(u, item))?.n ?? 0 },
  }))
  if (!test) return [...all, end, ...back]
  // only misses: a card for something never taught, from a unit not reached, could not be shown
  return [...missed, ...back, { ...end, data: { ...end.data, out: true } }, ...(end.data.pass ? testOut(units) : [])]
}
