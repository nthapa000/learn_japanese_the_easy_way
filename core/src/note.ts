import type { Gram, Sent } from '@n5/content'
import type { Step } from './lesson.ts'
import type { Play } from './player.ts'

// the recording of the sentence a step asks about
const asked = (s: Step) => ('snd' in s && s.snd) || ('q' in s && s.q.snd) || ''

// two sentences for a note, leaving out any that a later question still asks about
export function examples(sents: Sent[], p?: Play): Sent[] {
  if (!p) return sents.slice(0, 2)
  const now = p.steps[p.at]
  const later = new Set(p.steps.slice(p.at + 1).map(asked))
  if (now) later.delete(asked(now))
  return sents.filter((s) => !later.has(s.id)).slice(0, 2)
}

export interface Point {
  g: Gram
  ex: Sent[]
}
type Unit = { gram: Gram[]; sents: Sent[] }

// the point and two sentences that use it, from the unit that teaches it
export function pointOf(u: Unit, id: string, p?: Play): Point | null {
  const g = u.gram.find((x) => x.id === id)
  if (!g) return null
  const sents = u.sents.filter((x) => x.g === id)
  return { g, ex: examples(sents, p) }
}

// the note for the question just answered. Before that it would give the answer away
export function noteFor(units: Unit[], p: Play | null | undefined): Point | null {
  if (p?.phase !== 'right' && p?.phase !== 'wrong') return null
  const s = p.steps[p.at]
  if (!s || s.t === 'meet') return null
  for (const u of units) {
    const found = pointOf(u, s.item, p)
    if (found) return found
  }
  return null
}
