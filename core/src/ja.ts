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

// word groups, each still with its marks
export const groups = (m: string) => m.split(' ').filter(Boolean)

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
