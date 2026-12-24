// the first ten minutes: a short kana check for a learner who can already read
import type { UnitFile } from '@n5/content'
import type { Ev } from './events.ts'
import { mix, seeded } from './rnd.ts'

export interface KanaQ {
  ch: string
  opts: string[]
  ans: number
}

const EACH = 5
const PASS = 8

// basic signs only, five of each script, mixed
export function kanaCheck(units: readonly UnitFile[], seed: string): KanaQ[] {
  const r = seeded(seed)
  const all = units.flatMap((u) => u.kana).filter((k) => k.kind === 'basic')
  const some = (script: string) =>
    mix(
      all.filter((k) => k.script === script),
      r,
    ).slice(0, EACH)
  return mix([...some('hiragana'), ...some('katakana')], r).map((k) => {
    const other = mix([...new Set(all.map((x) => x.ro).filter((ro) => ro !== k.ro))], r).slice(0, 2)
    const opts = mix([k.ro, ...other], r)
    return { ch: k.ch, opts, ans: opts.indexOf(k.ro) }
  })
}

export const knowsKana = (right: number) => right >= PASS

// every lesson of these units counts as finished. `out` keeps them from paying points
export const testOut = (units: readonly UnitFile[]): Pick<Ev, 'kind' | 'item' | 'data'>[] =>
  units.flatMap((u) => u.lessons.map((l) => ({ kind: 'lesson', item: l.id, data: { pass: true, out: true } })))
