import type { Sent } from '@n5/content'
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
