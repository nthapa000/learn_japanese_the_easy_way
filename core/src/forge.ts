// the て form forge: a verb goes into the furnace of its group, then its ending is changed
import type { UnitFile, Word } from '@n5/content'
import { live, type Ev } from './events.ts'
import { formAsks, formsOf, type Forms } from './forms.ts'
import type { Ask } from './lesson.ts'
import { mix, seeded } from './rnd.ts'

export const FURNACES = [
  { id: 'godan', en: 'Group 1', sub: 'godan' },
  { id: 'ichidan', en: 'Group 2', sub: 'ichidan' },
  { id: 'irregular', en: 'Group 3', sub: 'irregular' },
] as const

const GRAM = 'te_kudasai' // the first lesson that teaches the form
export const FORGE_UNIT = 21
export const ROUND = 6

// for the home screen, which has no unit files. A word added by hand does not open it
export const forgeOpen = (evs: readonly Ev[]) =>
  live(evs).some((e) => e.kind === 'lesson' && Number(/^u(\d+)l/.exec(e.item ?? '')?.[1]) >= FORGE_UNIT)

// verbs met up to the furthest lesson taken, so skipping ahead by a test keeps the earlier ones
export function forgeForms(units: readonly UnitFile[], taken: ReadonlySet<string>): Forms[] {
  const lessons = units.flatMap((u) => u.lessons)
  const teach = lessons.findIndex((l) => l.gram.includes(GRAM))
  const far = lessons.reduce((m, l, i) => (taken.has(l.id) ? i : m), -1)
  if (teach < 0 || far < teach) return []
  return formsOf(units, lessons.slice(0, far + 1)).filter((f) => f.type === 'verb' && f.f.te)
}

// two steps for each verb: the furnace, then the form. None of them leaves a review card
export function forgeSteps(forms: readonly Forms[], words: readonly Word[], seed: string, n = ROUND): Ask[] {
  const r = seeded(seed)
  const word = new Map(words.map((w) => [w.id, w]))
  const queues = FURNACES.map((f) =>
    mix(
      forms.filter((x) => word.get(x.id)?.vg === f.id),
      r,
    ),
  )
  // する and くる are the only irregular ones, so one in a round is enough
  queues[2] = queues[2]!.slice(0, 1)
  const picked: Forms[] = []
  // a turn for each furnace, so every one gets used
  while (picked.length < n && queues.some((q) => q.length))
    for (const q of queues) {
      const f = picked.length < n ? q.pop() : undefined
      if (f) picked.push(f)
    }
  return mix(picked, r).flatMap((f, i): Ask[] => {
    const type = formAsks(GRAM, { forms: [f], words }, r, 1)[0]!
    const vg = word.get(f.id)!.vg
    const furnace: Ask = {
      t: 'pick',
      id: `g${i}-furnace`,
      item: f.id,
      skill: 'recall',
      recall: false,
      once: true,
      ask: 'Which furnace does this verb go in?',
      q: type.q,
      opts: FURNACES.map((x) => ({ id: x.id, en: `${x.en}, ${x.sub}` })),
      ans: FURNACES.findIndex((x) => x.id === vg),
    }
    return [furnace, { ...type, id: `g${i}-te`, once: true }]
  })
}
