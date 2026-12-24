import { toHiragana, toKatakana } from 'wanakana'

export type Miss = 'particle' | 'form' | 'long' | 'tsu' | 'order' | 'word'
export type Result = { ok: true } | { ok: false; miss: Miss; near: string; say: string }

const ROW: Record<string, string> = {}
for (const [v, row] of Object.entries({
  あ: 'あかさたなはまやらわがざだばぱゃぁ',
  い: 'いきしちにひみりぎじぢびぴぃ',
  う: 'うくすつぬふむゆるぐずづぶぷゅぅ',
  え: 'えけせてねへめれげぜでべぺぇ',
  お: 'おこそとのほもよろをごぞどぼぽょぉ',
}))
  for (const c of row) ROW[c] = v

const hira = (s: string) => s.replace(/[ァ-ヶ]/g, (c) => String.fromCharCode(c.charCodeAt(0) - 96))

// romaji is read word by word, so "hon o" stays ほん お. The mark in kin'en keeps ん apart
const roman = (s: string, to: (r: string) => string) =>
  s
    .normalize('NFKC')
    .toLowerCase()
    .replaceAll('’', "'")
    .replaceAll('tch', 'cch')
    .replace(/[a-z][a-z'-]*/g, (r) => to(r.replaceAll('-', 'ー').replace(/nn$/, 'n')))

// what the learner sees under the box: the same reading of romaji that is checked
export const asKana = (s: string, katakana = false) => roman(s, katakana ? toKatakana : toHiragana)

// width, spaces, marks, romaji and katakana fold together. A long mark ー is left as typed
const flat = (s: string) => hira(roman(s, toHiragana)).replace(/[\s、。.,!?「」・~〜']/g, '')
// ー becomes the vowel it holds
function long(s: string): string {
  let out = ''
  for (const c of s) out += c === 'ー' ? (ROW[out.at(-1) ?? ''] ?? 'ー') : c
  return out
}
export const clean = (s: string) => long(flat(s))

// spelled by ear: は as wa, へ as e, を as o, づ as zu
const ear = (s: string) => s.replace(/[はへをぢづ]/g, (c) => ({ は: 'わ', へ: 'え', を: 'お', ぢ: 'じ', づ: 'ず' })[c]!)

const isLong = (a: string, b: string) => {
  const v = ROW[a]
  return !!v && 'あいうえお'.includes(b) && (b === v || (v === 'お' && b === 'う') || (v === 'え' && b === 'い'))
}
export const short = (s: string) => {
  let out = ''
  for (const c of s) if (!isLong(out.at(-1) ?? '', c)) out += c
  return out
}
// katakana has no right way in romaji: コーヒー may be typed koohii or kouhii
const TWIN: Record<string, string> = { お: 'う', え: 'い' }
const SAID: Record<string, string> = { は: 'わ', へ: 'え' }
const SAME: Record<string, string> = { を: 'お', ぢ: 'じ', づ: 'ず' }

// は and へ sound different only as particles: at the end of a word group, or in では, には, とは, へも and へは.
// はは is mother
function particles(raw: string): Set<number> {
  const g = raw.trim().split(/\s+/).map(flat).filter(Boolean)
  const out = new Set<number>()
  let at = 0
  for (const x of g) {
    if (x !== 'はは' && (x.length > 1 || g.length > 1)) out.add(at + x.length - 1)
    for (const m of x.matchAll(/(?<=[でにと])は|へ(?=[もは])/g)) out.add(at + m.index)
    at += x.length
  }
  return out
}

// the same answer, letter for letter, allowing only what sounds alike
function fits(got: string, raw: string): boolean {
  const as = flat(raw)
  const want = long(as)
  if (got.length !== want.length) return false
  const ends = particles(raw)
  return [...want].every((w, i) => {
    const g = got[i]!
    return g === w || SAME[w] === g || (ends.has(i) && SAID[w] === g) || (as[i] === 'ー' && TWIN[w] === g)
  })
}

const PARTS = ['から', 'まで', 'より', 'は', 'が', 'を', 'に', 'で', 'と', 'へ', 'も', 'の', 'や']
const ENDS =
  /(ませんでした|くなかったです|じゃありませんでした|ではありませんでした|じゃありません|ではありません|じゃないです|なかった|くないです|かったです|ましょう|ました|ません|でした|たいです|ください|います|ます|です|ない|たい|って|んで|った|んだ|して|した|いて|いた|て|た|る|う|く|す|つ|む|ぶ|ぬ|ぐ|い)$/

// the part that differs, once the equal start and end are taken away
function diff(a: string, b: string): [string, string, string] {
  let i = 0
  while (i < a.length && i < b.length && a[i] === b[i]) i++
  let j = 0
  while (j < a.length - i && j < b.length - i && a.at(-1 - j) === b.at(-1 - j)) j++
  return [a.slice(i, a.length - j), b.slice(i, b.length - j), a.slice(0, i)]
}

function dist(a: string, b: string): number {
  let row = Array.from({ length: b.length + 1 }, (_, i) => i)
  for (let i = 1; i <= a.length; i++) {
    const next = [i]
    for (let j = 1; j <= b.length; j++)
      next[j] = Math.min(row[j]! + 1, next[j - 1]! + 1, row[j - 1]! + (a[i - 1] === b[j - 1] ? 0 : 1))
    row = next
  }
  return row[b.length]!
}

function kindOf(got: string, want: string): Miss {
  const g = ear(got)
  const w = ear(want)
  // only a は or へ written by ear where it is no particle
  if (g === w) return 'word'
  if (short(g) === short(w)) return 'long'
  if (g.replaceAll('っ', '') === w.replaceAll('っ', '')) return 'tsu'
  if (g.length === w.length && [...g].sort().join() === [...w].sort().join()) return 'order'
  const [x, y, head] = diff(got, want)
  const part = (s: string) => s === '' || PARTS.includes(s)
  if (head && part(x) && part(y) && want.length > 3) return 'particle'
  // the same start with another ending
  const eg = got.match(ENDS)?.[0]
  const ew = want.match(ENDS)?.[0]
  const stem = (s: string, e?: string) => s.slice(0, s.length - (e?.length ?? 0))
  if (
    eg &&
    ew &&
    eg !== ew &&
    stem(got, eg)[0] === stem(want, ew)[0] &&
    head.length >= Math.max(1, stem(want, ew).length - 1)
  )
    return 'form'
  return 'word'
}

const SAY: Record<Miss, (near: string, got: string) => string> = {
  particle: (n) => `Look at the small word that joins the parts: ${n}`,
  form: (n) => `Right word, other ending: ${n}`,
  long: (n) => `Hold the long sound for its full beat: ${n}`,
  tsu: (n) => `Stop for one beat at the small っ: ${n}`,
  order: (n) => `Right words, other order: ${n}`,
  word: (n) => `The answer is ${n}`,
}

// ok lists every right answer, best one first. name can tell what the learner typed instead
export function check(input: string, ok: readonly string[], name?: (kana: string) => string | undefined): Result {
  const got = clean(input)
  const all = ok.map((o) => ({ raw: o, c: clean(o) }))
  if (got && all.some((a) => fits(got, a.raw))) return { ok: true }
  const best = all.reduce((a, b) => (dist(got, b.c) < dist(got, a.c) ? b : a))
  const miss = got ? kindOf(got, best.c) : 'word'
  const other = miss === 'word' && got ? name?.(got) : undefined
  return {
    ok: false,
    miss,
    near: ok[0]!,
    say: other ? `That is "${other}". You need ${ok[0]!}` : SAY[miss](best.raw, got),
  }
}
