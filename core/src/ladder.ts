// a line missed by ear, taken again in five steps
import type { UnitFile } from '@n5/content'
import type { Ev } from './events.ts'
import { wordMark, type Step } from './lesson.ts'

export const RUNGS = ['slow', 'normal', 'read', 'again', 'aloud'] as const
export type Rung = (typeof RUNGS)[number]

export interface Heard {
  item: string
  snd: string
  m: string // Japanese, with furigana marks
  en?: string
  hi?: string
}

// only a question that is scored as listening and has a sound
export const byEar = (s: Step) => s.t !== 'meet' && s.t !== 'echo' && s.skill === 'hear' && !!s.q.snd

// the words come from the course, by the name of the clip
export function ladderOf(units: readonly UnitFile[], s: Step): Heard | null {
  if (!byEar(s) || s.t === 'meet' || s.t === 'echo') return null
  const snd = s.q.snd!
  const got = (m: string, x: { en: string; hi?: string }): Heard => ({
    item: s.item,
    snd,
    m,
    en: x.en,
    ...(x.hi && { hi: x.hi }),
  })
  for (const u of units) {
    // two scripts share a sound, so a sign is found by the item
    const k = u.kana.find((x) => x.id === s.item)
    if (k) return got(k.ch, { en: k.ro })
    // -b is the second voice
    const w = u.words.find((x) => x.id === snd.replace(/-b$/, ''))
    if (w) return got(wordMark(w), w)
    const l = u.sents.find((x) => x.id === snd) ?? u.talk?.lines.find((x) => x.id === snd)
    if (l) return got(l.m, l)
  }
  return null
}

// replay counts it only on a day with no answer of its own (sched.ts)
export const ladderLine = (item: string): Pick<Ev, 'kind' | 'item' | 'skill' | 'grade' | 'data'> => ({
  kind: 'review',
  item,
  skill: 'hear',
  grade: 2,
  data: { ladder: true },
})
