// "My doubts": what the learner asked to look at again, worked out from the log
import type { UnitFile } from '@n5/content'
import { live, sortEvs, type Ev } from './events.ts'

// newest first. A later line for the same item wins, and clearing is a line too
export function doubts(evs: readonly Ev[]): string[] {
  const kept = new Set<string>()
  for (const e of sortEvs(live(evs))) {
    if (e.kind !== 'setting' || !e.item || typeof e.data.doubt !== 'boolean') continue
    // taken out first, so that keeping it again moves it to the top
    kept.delete(e.item)
    if (e.data.doubt) kept.add(e.item)
  }
  return [...kept].reverse()
}

export interface NoteRef {
  of: 'kana' | 'word' | 'kanji' | 'gram'
  item: string
  u: UnitFile
}
const LISTS = [
  ['kana', 'kana'],
  ['word', 'words'],
  ['kanji', 'kanji'],
  ['gram', 'gram'],
] as const

// the kind of note an item has and the unit that holds it. Talk lines and exam questions have none
export function noteOf(units: readonly UnitFile[], item: string): NoteRef | null {
  for (const u of units) for (const [of, list] of LISTS) if (u[list].some((x) => x.id === item)) return { of, item, u }
  return null
}
