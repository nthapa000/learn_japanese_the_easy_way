import { toRomaji } from 'wanakana'

// {漢字|かんじ} is kanji with its reading. A space marks the end of a word group.
export interface Bit {
  t: string
  r?: string
}

const MARK = /\{([^|{}]+)\|([^{}]+)\}/g

export function bits(m: string): Bit[] {
  const out: Bit[] = []
  let i = 0
  for (const x of m.matchAll(MARK)) {
    if (x.index > i) out.push({ t: m.slice(i, x.index) })
    out.push({ t: x[1]!, r: x[2]! })
    i = x.index + x[0].length
  }
  if (i < m.length) out.push({ t: m.slice(i) })
  return out
}

// how it is written, and how it is read
export const plain = (m: string) => m.replace(MARK, '$1').replaceAll(' ', '')
export const kana = (m: string) => m.replace(MARK, '$2').replaceAll(' ', '')

// the reading with its word spaces, which show where a particle ends
export const spaced = (m: string) => m.replace(MARK, '$2')

// は, へ and を as particles sound like wa, e and o. A particle ends its group and is never
// inside a reading mark, and a group that is only はは means mother
const END = /([はへ])(?=[。、？！?!」…]*$)/
const sound = (g: string) =>
  kana(/^はは(?![ぁ-ん])/.test(g) ? g : g.replace(END, (x) => (x === 'は' ? 'わ' : 'え')))
    // ん before a particle would be written with an apostrophe, as if inside one word
    .replace(/([んン])を/g, '$1 お')
    .replace(/([んン])え(?=[。、？！?!」…]*$)/, '$1 え')
    .replaceAll('を', 'お')

// sounds borrowed from other languages. wanakana reads the small kana as one of its own
const LOAN = {
  ふぁ: 'fa',
  ふぃ: 'fi',
  ふぇ: 'fe',
  ふぉ: 'fo',
  ふゅ: 'fyu',
  てぃ: 'ti',
  でぃ: 'di',
  てゅ: 'tyu',
  でゅ: 'dyu',
  とぅ: 'tu',
  どぅ: 'du',
  うぃ: 'wi',
  うぇ: 'we',
  うぉ: 'wo',
  いぇ: 'ye',
  ゔぁ: 'va',
  ゔぃ: 'vi',
  ゔぇ: 've',
  ゔぉ: 'vo',
  つぁ: 'tsa',
  つぃ: 'tsi',
  つぇ: 'tse',
  つぉ: 'tso',
}

// a small っ doubles the letter, which wanakana only does for its own pairs
const DOUBLED = Object.fromEntries(Object.entries(LOAN).map(([k, v]) => [`っ${k}`, v[0] + v]))

// the dot between two names is a gap, and three of them trail off
const latinOf = (g: string) =>
  toRomaji(g.replaceAll('・・・', '…').replaceAll('・', ' '), { customRomajiMapping: { ...LOAN, ...DOUBLED } })

// reading help for the first scenes, worked out from the kana
export const romaji = (m: string) =>
  groups(m)
    .map((g) => latinOf(sound(g)).replace(/([.,!?])(?=[\w‘“])/g, '$1 '))
    .join(' ')

// word groups, each still with its marks
export const groups = (m: string) => m.split(' ').filter(Boolean)

// one sign alone may be the question itself, and an unread kanji cannot be written
export const latin = (m: string) =>
  /^[ぁ-ヿ][ゃゅょャュョ]?$/.test(plain(m)) || !/[ぁ-ヿ]/.test(kana(m)) || /[一-龥々]/.test(kana(m)) ? '' : romaji(m)

export interface Run {
  t: string
  lang?: 'ja' | 'hi'
}

// Japanese punctuation, kana and kanji; or Devanagari words with the spaces between them
const SCRIPT = /([\u3001-\u30ff\u3400-\u9fff]+)|([\u0900-\u097f]+(?: +[\u0900-\u097f]+)*)/g

// a font and a screen reader go by the language, so a mixed line names each part
export function byScript(s: string): Run[] {
  const out: Run[] = []
  let i = 0
  for (const x of s.matchAll(SCRIPT)) {
    if (x.index > i) out.push({ t: s.slice(i, x.index) })
    out.push({ t: x[0], lang: x[1] ? 'ja' : 'hi' })
    i = x.index + x[0].length
  }
  if (i < s.length) out.push({ t: s.slice(i) })
  return out
}
