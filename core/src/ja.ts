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
  kana(/^はは(?![ぁ-ん])/.test(g) ? g : g.replace(END, (x) => (x === 'は' ? 'わ' : 'え'))).replaceAll('を', 'お')

// reading help for the first scenes, worked out from the kana
export const romaji = (m: string) =>
  groups(m)
    .map((g) => toRomaji(sound(g)).replace(/([.,!?])(?=\w)/g, '$1 '))
    .join(' ')

// word groups, each still with its marks
export const groups = (m: string) => m.split(' ').filter(Boolean)

// one sign alone may be the question itself, and an unread kanji cannot be written
export const latin = (m: string) =>
  /^.[ゃゅょャュョ]?$/.test(plain(m)) || !/[ぁ-ヿ]/.test(kana(m)) || /[一-龥々]/.test(kana(m)) ? '' : romaji(m)
