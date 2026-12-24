// change the form, and find the star
import type { Quest, UnitFile } from '@n5/content'
import type { Ask } from './lesson.ts'
import { mix, seeded, type Rnd } from './rnd.ts'

export type Forms = UnitFile['forms'][number]
type Kind = 'verb' | 'i_adjective' | 'na_adjective'
interface Want {
  kinds: Kind[]
  keys: string[]
  from?: string // the form the learner starts from, the dictionary form if not given
}
const verb = (...keys: string[]): Want => ({ kinds: ['verb'], keys })
const adj = (kinds: Kind[], ...keys: string[]): Want => ({ kinds, keys, from: 'plain' })
const I: Kind[] = ['i_adjective']
const NA: Kind[] = ['na_adjective']

// which forms each grammar point practises
export const FORMS: Record<string, Want> = {
  masu: verb('masu', 'masen'),
  mashita: verb('mashita', 'masendeshita'),
  i_adj: adj(I, 'negative'),
  na_adj: adj(NA, 'negative'),
  i_adj_past: adj(I, 'past', 'past_negative'),
  na_adj_past: adj(NA, 'past', 'past_negative'),
  tai: verb('tai'),
  te_kudasai: verb('te'),
  te_sequence: verb('te'),
  te_iru_now: verb('te'),
  te_mo_ii: verb('te'),
  nai_de_kudasai: verb('nai'),
  nakereba: verb('nakereba'),
  nakute_mo_ii: verb('nakute_mo_ii'),
  dictionary_form: { kinds: ['verb'], keys: ['dictionary'], from: 'masu' },
  ta_form: verb('ta'),
  tari: verb('tari'),
  plain_form: verb('nai', 'ta', 'nakatta'),
  naru: adj([...I, ...NA], 'adverb'),
  kute_de: adj([...I, ...NA], 'te'),
}

const LABEL: Record<string, string> = {
  masu: 'polite ます form',
  masen: 'polite negative, ません',
  mashita: 'polite past, ました',
  masendeshita: 'polite past negative',
  negative: 'polite negative',
  past: 'polite past',
  past_negative: 'polite past negative',
  te: 'て form',
  ta: 'た form',
  nai: 'ない form',
  nakatta: 'plain past negative, なかった',
  tai: 'たい form, want to',
  tari: 'たり form',
  nakereba: 'have to form, なければなりません',
  nakute_mo_ii: 'do not have to form',
  dictionary: 'dictionary form',
  adverb: 'form used before a verb',
}

// pairs that say the same thing, so either may be typed
const SAME: [RegExp, string][] = [
  [/じゃ/, 'では'],
  [/では/, 'じゃ'],
  [/くないです$/, 'くありません'],
  [/くありません$/, 'くないです'],
  [/くなかったです$/, 'くありませんでした'],
  [/くありませんでした$/, 'くなかったです'],
  [/(じゃ|では)ありませんでした$/, '$1なかったです'],
  [/(じゃ|では)ありません$/, '$1ないです'],
  [/なければなりません$/, 'なくてはいけません'],
  [/なければなりません$/, 'なければいけません'],
  [/なければなりません$/, 'なくてはなりません'],
]
export function spellings(form: string): string[] {
  const all = [form]
  for (const s of all)
    for (const [from, to] of SAME) {
      const t = s.replace(from, to)
      if (!all.includes(t)) all.push(t)
    }
  return all
}

const mark = ([w, k]: [string, string]) => (w === k || !/[一-龥々]/.test(w) ? w : `{${w}|${k}}`)

// n typed questions on different words the learner knows
export function formAsks(
  gram: string,
  pool: { forms?: readonly Forms[]; words: readonly { id: string; en: string; hi?: string }[] },
  r: Rnd,
  n: number,
): Extract<Ask, { t: 'type' }>[] {
  const want = FORMS[gram]
  if (!want) return []
  const from = want.from ?? 'dictionary'
  const can = (pool.forms ?? []).filter(
    (f) => want.kinds.includes(f.type as Kind) && f.f[from] && want.keys.some((k) => f.f[k]),
  )
  return mix(can, r)
    .slice(0, n)
    .map((f, i) => {
      const keys = want.keys.filter((k) => f.f[k])
      const key = keys[i % keys.length]!
      const [w, k] = f.f[key]!
      const other = key === 'negative' ? (f.alt ?? []) : []
      const word = pool.words.find((x) => x.id === f.id)
      return {
        t: 'type',
        id: `f${i}-${gram}`,
        item: gram,
        skill: 'recall',
        recall: true,
        ask: `Change to the ${LABEL[key]}`,
        q: {
          m: mark(f.f[from]!),
          ...(word && { en: word.en }),
          ...(word?.hi && { hi: word.hi, of: word.id }),
        },
        ok: [...new Set([w, k, ...other].flatMap(spellings))],
        show: mark([w, k]),
      }
    })
}

// the exam's own layout: four blanks, one with a star, and the piece that belongs there
export function starSteps(qs: readonly Quest[], seed: string): Extract<Ask, { t: 'star' }>[] {
  const r = seeded(seed)
  return qs
    .filter((q) => q.type === 'find_the_star')
    .map((q) => {
      const text = (t?: { text: string; markup?: string | undefined }) => t?.markup ?? t?.text ?? ''
      const chunks = q.chunks!.map(text)
      const right = chunks[q.order![q.star_position! - 1]!]!
      const opts = mix(chunks, r)
      return {
        t: 'star',
        id: q.id,
        item: q.id,
        skill: 'read',
        recall: false,
        ask: 'Which piece goes on the star?',
        q: {},
        before: text(q.lead),
        after: text(q.tail),
        star: q.star_position! - 1,
        opts,
        ans: opts.indexOf(right),
        show: q.order!.reduce((all, i) => `${all} ${chunks[i]!}`, text(q.lead)) + ` ${text(q.tail)}`,
        why: q.why,
      }
    })
}
