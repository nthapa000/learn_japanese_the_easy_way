// finds the course's words inside a sentence, so each can be tapped. Nothing is guessed:
// a piece is a word only when its reading, and its kanji if it has any, match the word list
import type { UnitFile } from '@n5/content'
import { bits, groups } from './ja.ts'

export interface Piece {
  m: string // still with its furigana marks
  ids: string[] // the words it may be, none for particles and the rest
}
interface Spelled {
  id: string
  t: string // how it is written
}
// one letter, or one kanji word with its reading, which is never cut
interface Cell {
  t: string
  r: string
  kanji: boolean
}

const KANJI = /[一-鿿々]/
// small words that are also the reading of a noun: に is "two", は is "tooth", いけ(ません) is "pond"
const SMALL = new Set('から まで より です でした では だ ます ました ある いけ'.split(' '))
// what may follow a word written in kana, or it was only the start of a longer one
const AFTER =
  /^(から|まで|より|では|じゃ|です|でし|だ|は|が|を|に|で|と|も|の|へ|や|か|ね|よ|な|し|さん|ます|まし|ませ|い|て|ぐらい|くらい|ごろ|ずつ|[、。？！?!」』）…〜,.])/

function spellings(units: readonly UnitFile[]): Map<string, Spelled[]> {
  const out = new Map<string, Spelled[]>()
  const add = (k: string, t: string, id: string) => {
    const key = k.replaceAll('〜', '')
    if (!key) return
    const list = out.get(key) ?? []
    out.set(key, [...list, { id, t: t.replaceAll('〜', '') }])
  }
  for (const u of units) {
    for (const w of u.words) {
      add(w.k, w.w, w.id)
      if (w.h) add(w.k, w.h, w.id)
    }
    // the other forms of verbs and adjectives, and the stem that たい and ながら follow
    for (const f of u.forms)
      for (const [name, [t, k]] of Object.entries(f.f)) {
        add(k, t, f.id)
        if (name === 'masu' && f.type === 'verb') add(k.slice(0, -2), t.slice(0, -2), f.id)
      }
  }
  return out
}

const cells = (g: string): Cell[] =>
  bits(g).flatMap((b): Cell[] =>
    b.r ? [{ t: b.t, r: b.r, kanji: true }] : [...b.t].map((c) => ({ t: c, r: c, kanji: false })),
  )
const mark = (cs: Cell[]) => cs.map((c) => (c.kanji ? `{${c.t}|${c.r}}` : c.t)).join('')

export function splitter(units: readonly UnitFile[]) {
  const dict = spellings(units)

  // the longest word at the start, with its length in cells
  const first = (cs: Cell[]): { n: number; ids: string[] } | null => {
    for (let n = cs.length; n > 0; n--) {
      const head = cs.slice(0, n)
      const t = head.map((c) => c.t).join('')
      const r = head.map((c) => c.r).join('')
      const all = dict.get(r)
      if (!all) continue
      const same = all.filter((x) => x.t === t)
      let hits = same
      if (head.some((c) => c.kanji)) {
        // 友だち stands for 友達: every kanji written must be in the word
        if (!hits.length) hits = all.filter((x) => [...t].every((c) => !KANJI.test(c) || x.t.includes(c)))
      } else {
        const rest = cs.slice(n)
        if (t.length < 2 || SMALL.has(t)) continue
        if (rest.length && !AFTER.test(rest.map((c) => c.t).join(''))) continue
        if (!hits.length) hits = all
      }
      if (hits.length) return { n, ids: [...new Set(hits.map((x) => x.id))] }
    }
    return null
  }

  const group = (g: string): Piece[] => {
    let cs = cells(g)
    const out: Piece[] = []
    const lead = cs.findIndex((c) => !/[「『（(]/.test(c.t))
    if (lead > 0) {
      out.push({ m: mark(cs.slice(0, lead)), ids: [] })
      cs = cs.slice(lead)
    }
    for (;;) {
      const hit = first(cs)
      if (!hit) break
      out.push({ m: mark(cs.slice(0, hit.n)), ids: hit.ids })
      cs = cs.slice(hit.n)
      // a second word only where it cannot be a particle: another kanji, or する after its noun
      if (!cs.length || !(cs[0]!.kanji || /^(し[まてた]|する)/.test(cs.map((c) => c.t).join('')))) break
    }
    if (cs.length) out.push({ m: mark(cs), ids: [] })
    return out
  }

  // one list of pieces for each word group of the sentence
  return (m: string): Piece[][] => groups(m).map(group)
}
