import { check } from './check.ts'
import type { Ev, Skill } from './events.ts'
import { plain } from './ja.ts'
import { PASS, type Ask, type Step } from './lesson.ts'

export type Act = 'ok' | 'bad' | 'next' | 'skip' | 'noEar' | 'noVoice'
export type Phase = 'ask' | 'hint' | 'right' | 'wrong' | 'done'
export interface Play {
  steps: Step[]
  at: number
  phase: Phase
  // the first try at each question, which is what reviews are planned from
  // once: scored, with no review card to follow
  log: { item: string; skill: Skill; right: boolean; once?: true }[]
}

export const start = (steps: Step[]): Play => ({ steps, at: 0, phase: steps.length ? 'ask' : 'done', log: [] })
const again = (s: Step) => s.id.endsWith('~')

// taking answers back keeps the swaps: the learner still cannot listen
export const undone = (acts: readonly Act[], from: number) => [
  ...acts.slice(0, from),
  ...acts.slice(from).filter((a) => a === 'noEar' || a === 'noVoice'),
]

// an act that does not fit the moment changes nothing, so a double tap is harmless
export function act(p: Play, a: Act): Play {
  const s = p.steps[p.at]
  if (!s || p.phase === 'done') return p
  // the swap is an act like any other, so a lesson opened again keeps it
  if (a === 'noEar' || a === 'noVoice') {
    const other = (x: Step) =>
      a === 'noEar' ? ('noEar' in x ? x.noEar : undefined) : 'noVoice' in x ? x.noVoice : undefined
    // the one on screen may need no ears, as after an undo, while later ones do
    if (p.phase !== 'ask' || !p.steps.slice(p.at).some(other)) return p
    const swap = (x: Step): Step => {
      const o = other(x)
      // a repeat stays a repeat, so it is not scored twice
      return !o ? x : again(x) ? { ...o, id: `${o.id}~` } : o
    }
    return { ...p, steps: [...p.steps.slice(0, p.at), ...p.steps.slice(p.at).map(swap)] }
  }
  const open = p.phase === 'ask' || p.phase === 'hint'
  // skip leaves a step that cannot be judged yet, without a score
  if (a === 'next' || a === 'skip') {
    if (a === 'next' && open && s.t !== 'meet') return p
    const at = p.at + 1
    return { ...p, at, phase: at < p.steps.length ? 'ask' : 'done' }
  }
  if (!open || s.t === 'meet' || s.t === 'echo') return p
  const log =
    p.phase === 'ask' && !again(s) && !s.free
      ? [
          ...p.log,
          {
            item: s.item,
            skill: s.skill,
            right: a === 'ok',
            ...((s.t === 'star' || s.once) && { once: true as const }),
          },
        ]
      : p.log
  if (a === 'ok') return { ...p, log, phase: 'right' }
  if (p.phase === 'ask') {
    // the first miss brings its follow-up right behind it
    const steps = s.then ? [...p.steps.slice(0, p.at + 1), s.then, ...p.steps.slice(p.at + 1)] : p.steps
    return { ...p, steps, log, phase: 'hint' }
  }
  // missed twice: shown now, asked once more at the end
  const bare = { ...s, then: undefined }
  const steps = again(s) || s.free ? p.steps : [...p.steps, { ...bare, id: `${s.id}~` }]
  return { ...p, steps, phase: 'wrong' }
}

// the saved answers rebuild the lesson exactly, because its questions come from its id
export const restore = (steps: Step[], acts: readonly Act[]) => acts.reduce(act, start(steps))

export const score = (p: Play) => ({ right: p.log.filter((l) => l.right).length, all: p.log.length })

// the choice for pick and particle, the typed text, or the tile numbers in order
export function judge(s: Ask, a: number | string | number[]): boolean {
  if (s.t === 'pick' || s.t === 'part' || s.t === 'star') return a === s.ans
  if (s.t === 'type') {
    const ok = [...s.ok, ...(s.also ?? [])]
    // some words in kanji and some in kana: compared again with each kanji read
    const read = s.reads?.reduce((t, [w, k]) => t.replaceAll(w, k), String(a))
    return check(String(a), ok).ok || (read !== undefined && check(read, ok).ok)
  }
  if (s.t !== 'tiles' || !Array.isArray(a)) return false
  const got = plain(a.map((i) => s.tiles[i]).join(' ')).replace(/[。、]/g, '')
  return got === s.ok || !!s.also?.includes(got)
}

// the answer as words, to keep or to explain
export const given = (s: Ask, a: number | string | number[]) =>
  s.t === 'tiles' && Array.isArray(a) ? a.map((i) => s.tiles[i]).join(' ') : String(a)

// one line on what went wrong, when there is more to say than the answer itself
export function whyWrong(s: Ask, a: number | string | number[]): string | undefined {
  if (s.t !== 'type' && s.t !== 'tiles') return
  const r = check(given(s, a), s.t === 'type' ? s.ok : [s.ok])
  // inside one word a letter left out is a typo, not a particle
  if (r.ok || r.miss === 'word') return
  return r.miss === 'particle' && s.t === 'type' && !s.sent ? undefined : r.say
}

export function results(p: Play, lesson: string): Pick<Ev, 'kind' | 'item' | 'skill' | 'grade' | 'data'>[] {
  // one review line for each item and skill, from the first time it was asked
  const first = new Map<string, Play['log'][number]>()
  for (const l of p.log) if (!l.once && !first.has(`${l.item}:${l.skill}`)) first.set(`${l.item}:${l.skill}`, l)
  const { right, all } = score(p)
  return [
    ...[...first.values()].map((l) => ({
      kind: 'review' as const,
      item: l.item,
      skill: l.skill,
      grade: l.right ? (3 as const) : (1 as const),
      data: {},
    })),
    { kind: 'lesson' as const, item: lesson, data: { pass: !all || right / all >= PASS, right, all } },
  ]
}

// tile i goes in front of tile `at`, behind it with `after`, or to the end. Used by dragging
export function drop(val: readonly number[], i: number, at: number | null, after = false): number[] {
  if (i === at) return [...val]
  const out = val.filter((x) => x !== i)
  const k = at === null ? -1 : out.indexOf(at)
  out.splice(k < 0 ? out.length : k + Number(after), 0, i)
  return out
}
