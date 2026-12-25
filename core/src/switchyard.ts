// the particle switchyard: set the switch to the particle that fits, and the sentence goes through
import type { Sent, UnitFile } from '@n5/content'
import { live, type Ev } from './events.ts'
import { ROUND } from './forge.ts'
import { maker, type Ask } from './lesson.ts'
import { mix, seeded } from './rnd.ts'

export const SWITCH_UNIT = 9
export type Part = Extract<Ask, { t: 'part' }>

// for the home screen, which has no unit files
export const switchOpen = (evs: readonly Ev[]) =>
  live(evs).some((e) => e.kind === 'lesson' && Number(/^u(\d+)l/.exec(e.item ?? '')?.[1]) >= SWITCH_UNIT)

// sentences of the rules met up to the furthest lesson taken, so skipping ahead keeps the earlier ones
export function switchSents(units: readonly UnitFile[], taken: ReadonlySet<string>): Sent[] {
  const lessons = units.flatMap((u) => u.lessons)
  const far = lessons.reduce((m, l, i) => (taken.has(l.id) ? i : m), -1)
  const met = new Set(lessons.slice(0, far + 1).flatMap((l) => l.gram))
  return units.flatMap((u) => u.sents).filter((s) => met.has(s.g))
}

// the lesson's own particle question. None of them leaves a review card
export function switchSteps(sents: readonly Sent[], seed: string, n = ROUND): Part[] {
  const r = seeded(seed)
  // the question needs nothing from the unit or the words met
  const { gq } = maker({} as UnitFile, { words: [], kana: new Set() }, r)
  const by = new Map<string, Part[]>()
  for (const s of mix(sents, r)) {
    const q = gq.part(s) as Part | null
    if (!q) continue
    const p = q.opts[q.ans]!
    by.set(p, [...(by.get(p) ?? []), q])
  }
  // a turn for each particle, or は would fill the round
  const queues = mix([...by.values()], r)
  const out: Part[] = []
  while (out.length < n && queues.some((q) => q.length))
    for (const q of queues) {
      const x = out.length < n ? q.pop() : undefined
      if (x) out.push(x)
    }
  return mix(out, r).map((q, i) => ({ ...q, id: `g${i}`, once: true }))
}

// the sentence as it sounds with that choice in the gap
export const saidAs = (s: Part, i: number) => `${s.before}${s.opts[i]} ${s.after}`
