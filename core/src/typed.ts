// the other ways a typed sentence is right, built from the sentence. What was typed is never rewritten
import { spellings } from './forms.ts'
import { bits } from './ja.ts'

// kanji a keyboard offers for words the course writes in kana. A list, never a lookup by reading
const KANJI: [RegExp, string][] = [
  [/かばん/g, '{鞄|かばん}'],
  [/ください/g, '{下さい|ください}'],
  [/たばこ/g, '{煙草|たばこ}'],
  [/ほしい/g, '{欲しい|ほしい}'],
  [/おなか/g, '{お腹|おなか}'],
  [/すぎ(?=ます|ました)/g, '{過ぎ|すぎ}'],
]

const SWAP: [RegExp, string][] = [
  // へ marks only where to, and に does that too. The other way is safe at 家 alone: a time takes no へ
  [/へ(?= |行|来|帰)/, 'に'],
  [/(家|いえ) ?に(?= ?(帰|かえ))/, '$1へ'],
  [/^どうして/, 'なぜ'],
]

// 七月五日 is typed 7月5日 as often
const TENS = '一二三四五六七八九'
export const digits = (s: string) =>
  s.replace(/([一二三]?十[一二三四五六七八九]?|[一二三四五六七八九])(?=[月日])/g, (n) => {
    const [ten, one] = n.includes('十') ? n.split('十') : ['', n]
    const tens = n.includes('十') ? (ten ? TENS.indexOf(ten) + 1 : 1) : 0
    return String(tens * 10 + (one ? TENS.indexOf(one) + 1 : 0))
  })

export function swaps(said: readonly string[]): string[] {
  // a set grows while it is walked, so swaps stack
  const all = new Set(said)
  for (const s of all) for (const [a, b] of SWAP) all.add(s.replace(a, b))
  // the endings are compared without the full stop
  return [...new Set([...all, ...[...all].map(digits)].flatMap((s) => spellings(s.replace(/。$/, ''))))]
}

// marks the listed kana words, outside the marks a sentence already has
export const marked = (m: string) =>
  bits(m)
    .map((b) => (b.r ? `{${b.t}|${b.r}}` : KANJI.reduce((t, [a, to]) => t.replace(a, to), b.t)))
    .join('')

// some words in kanji and some in kana: each in its own place, kanji only where it was typed
export function mixed(marks: readonly string[], got: string): string[] {
  return swaps(
    marks.flatMap((m) =>
      bits(m).reduce(
        (all, b) => {
          const opts = !b.r ? [b.t] : got.includes(b.t) ? [b.t, b.r] : [b.r]
          return all.flatMap((s) => opts.map((o) => s + o))
        },
        [''],
      ),
    ),
  )
}
