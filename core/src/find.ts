// search over words, kanji and grammar points: in kana, kanji, romaji and English
import type { UnitFile } from '@n5/content'
import { asKana, clean, short } from './check.ts'

export interface Found {
  kind: 'word' | 'kanji' | 'grammar'
  id: string
  u: number
  title: string
  read: string // empty when the title already says it
  en: string
  hi?: string
  gloss: string
}
interface Entry extends Found {
  keys: string[] // Japanese, folded
  thin: string[] // the same with long sounds cut, for "kohi"
  forms: string[] // other forms of a verb or adjective, matched from the start only
  senses: string[] // each meaning on its own
  said: string // the words of the meanings, with a space round each
}

const JA = /[ぁ-ヿ一-鿿々]/
const KANA = /^[ぁ-ゖー]+$/

const fold = (ja: (string | undefined)[]) => [...new Set(ja.flatMap((x) => (x ? [clean(x)] : [])).filter(Boolean))]

function entry(f: Omit<Found, 'gloss'>, ja: (string | undefined)[], other: string[] = []): Entry {
  const keys = fold(ja)
  const en = f.en.toLowerCase()
  const senses = en
    .replace(/\([^)]*\)/g, '')
    .split(/[,;/]/)
    .map((s) => s.trim())
  const gloss = f.hi ? `${en} ${f.hi}` : en
  // cut into words once, not at every letter typed
  const said = ` ${gloss.split(/[^\p{L}\p{M}\p{N}]+/u).join(' ')} `
  return { ...f, gloss, keys, thin: keys.map(short), forms: fold(other), senses, said }
}

function entries(units: readonly UnitFile[]): Entry[] {
  return units.flatMap((u) => [
    ...u.words.map((w) => {
      const hi = w.hi && { hi: w.hi }
      const read = w.w === w.k ? '' : w.k
      const other = Object.values(u.forms.find((f) => f.id === w.id)?.f ?? {}).flat()
      return entry({ kind: 'word', id: w.id, u: u.n, title: w.w, read, en: w.en, ...hi }, [w.w, w.k, w.h], other)
    }),
    ...u.kanji.map((k) => {
      // "い.きる" and "-り" are searched without their marks
      const said = [...k.on, ...k.kun].map((x) => x.replace(/[.-]/g, ''))
      const read = said.slice(0, 3).join('、')
      return entry({ kind: 'kanji', id: k.id, u: u.n, title: k.ch, read, en: k.en.join(', ') }, [k.ch, ...said])
    }),
    ...u.gram.map((g) => {
      // the A and B of a pattern are not romaji, but the point's name is
      const pats = g.pat.replace(/[A-Za-z]+/g, '').split(/[/・]/)
      const name = asKana(g.id.replaceAll('_', ''))
      return entry({ kind: 'grammar', id: g.id, u: u.n, title: g.pat, read: '', en: g.en }, [
        ...pats,
        KANA.test(name) ? name : '',
      ])
    }),
  ])
}

// on a tie the word comes before the kanji, and the kanji before the rule
const KIND = { word: 0, kanji: 1, grammar: 2 }

const best = (keys: string[], test: (k: string) => boolean) => keys.some(test)

function byKana(e: Entry, k: string, half: boolean): number {
  if (!half && best(e.keys, (x) => x === k)) return 95
  // just under the word itself: した is "under" before it is "did"
  if (!half && best(e.forms, (x) => x === k)) return 92
  // one letter of kana is inside half the course, one kanji is not
  const long = k.length > 1
  if (best(e.keys, (x) => x.startsWith(k))) return long ? 65 : 30
  if (long && best(e.keys, (x) => x.includes(k))) return 40
  // never from the middle, or every verb would answer to "ます"
  if (k.length > 2 && best(e.forms, (x) => x.startsWith(k))) return 50
  const t = short(k)
  if (!half && t.length > 1 && best(e.thin, (x) => x === t)) return 55
  return !long && /[一-鿿]/.test(k) && best(e.keys, (x) => x.includes(k)) ? 25 : 0
}

function byMeaning(e: Entry, q: string): number {
  if (e.senses.some((s) => s === q || s === `to ${q}`)) return 90
  // only from the start of a word: "eat" is not found in "weather"
  if (e.said.includes(` ${q} `)) return 70
  return q.length > 1 && e.said.includes(` ${q}`) ? 45 : 0
}

// the units are read once, then each search is only a pass over the list
export function finder(units: readonly UnitFile[]) {
  const all = entries(units)
  return (typed: string): Found[] => {
    // a full stop or question mark at the end is not part of what is looked for
    const q = typed
      .normalize('NFKC')
      .toLowerCase()
      .replace(/[\s.,?!。、]+$/, '')
      .trim()
    if (!clean(q)) return []
    let score: (e: Entry) => number
    if (JA.test(q)) {
      const k = clean(q)
      score = (e) => byKana(e, k, false)
    } else {
      // "tab" is half of "taberu": the letter left over takes each vowel in turn
      // "shimbun" is how しんぶん is often written
      const r = q.replace(/m(?=[bp])/g, 'n')
      const half = /[a-z]$/.test(clean(r))
      const reads = (half ? [...'aiueo'].map((v) => clean(r + v)) : [clean(r)]).filter((k) => KANA.test(k))
      score = (e) => Math.max(byMeaning(e, q), ...reads.map((k) => byKana(e, k, half)))
    }
    return all
      .map((e) => [score(e), e] as const)
      .filter(([n]) => n > 0)
      .sort(([a, x], [b, y]) => b - a || KIND[x.kind] - KIND[y.kind] || x.title.length - y.title.length || x.u - y.u)
      .map(([, e]) => e)
  }
}
