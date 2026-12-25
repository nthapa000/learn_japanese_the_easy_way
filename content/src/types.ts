import type { z } from 'zod'
import type { Counters, Question } from './shapes.ts'

// what the app loads. Short names, because these files travel to phones
export interface Word {
  id: string
  u: number
  w: string // how it is written in N5 texts
  k: string // kana
  h?: string // the dictionary's spelling, where the course writes it another way
  en: string
  hi?: string
  pos: string
  vg?: string
  pitch?: string
  same: string[] // ids with the same meaning: never a wrong option for each other
  twin?: string[] // words that differ by one sound
}
export interface KanaC {
  id: string
  ch: string
  ro: string
  script: 'hiragana' | 'katakana'
  kind: string
  hint: string
  like: string[]
  same: string[]
}
export interface KanjiC {
  id: string
  ch: string
  en: string[]
  on: string[]
  kun: string[]
  hint: string
  ex: string[]
}
export interface Gram {
  id: string
  u: number
  pat: string
  en: string
  form: string
  tip: string
  border: boolean
  sents: string[]
  refs: { source: string; where: string; url: string }[]
  hi?: { ja: string; hi: string; same: boolean; note: string }
}
export interface Sent {
  id: string
  m: string
  en: string
  hi?: string
  g: string
  words: string[]
}
export interface Line {
  id: string
  who: string
  m: string
  en: string
  hi?: string
  fair?: string[] // other lines that answer this one as well as the next does
}
export interface Phrase {
  id: string
  m: string
  en: string
  hi?: string
  note?: string
}
export interface Talk {
  id: string
  title: string
  place: string
  can: string
  field: string
  from: number
  me: string
  roles: { ja: string; en: string; f: boolean }[]
  lines: Line[]
  q: { m: string; en?: string; opts: string[] } // the right option is first
  phrases: Phrase[]
  tip: string
  change?: string
  words: { id: string; m: string; en: string }[]
  // what the scene rests on, shown after the curtain
  goals?: { can: string; source: string; where: string; url: string }[]
  gram?: Pick<Gram, 'pat' | 'en' | 'refs'>[]
}
export interface LessonRow {
  id: string
  u: number
  n: number
  kind: 'new' | 'story' | 'check' | 'exam' | 'use'
  title: string
  kana: string[]
  words: string[]
  kanji: string[]
  gram: string[]
}
// the task that ends a unit: read a few lines and pick the one a situation calls for
export interface UseTask {
  title: string
  lines: { id: string; m: string; en: string; hi?: string }[]
  asks: [string, number][] // the situation, and which line answers it
}
export interface UnitFile {
  n: number
  world: string
  title: string
  can: string
  kana: KanaC[]
  words: Word[]
  kanji: KanjiC[]
  gram: Gram[]
  sents: Sent[]
  lessons: LessonRow[]
  talk: Talk | null
  use: UseTask | null
  strokes: Record<string, string[]>
  // alt: other ways to write the negative, all of them right
  forms: {
    id: string
    w: string
    k: string
    type: string
    f: Record<string, [string, string]>
    alt?: string[]
    h?: string // the dictionary's spelling, where the course writes it another way
  }[]
}
export interface IndexFile {
  v: string // changes when any content changes
  hindi: boolean
  units: {
    n: number
    world: string
    title: string
    can: string
    lessons: Pick<LessonRow, 'id' | 'n' | 'kind' | 'title'>[]
    size: [number, number, number, number]
  }[]
  // easy: a survival scene, open in part from unit 1
  scenes: { id: string; title: string; place: string; can: string; field: string; from: number; easy?: true }[]
  exams: { id: string; title: string }[]
  // name to file: the file name changes with its content, so it can be kept for ever
  files: Record<string, string>
}
export type Quest = z.infer<typeof Question>
export interface TillFile {
  counters: z.infer<typeof Counters>
  hundreds: Record<string, string>
  thousands: Record<string, string>
}
export interface ExamFile {
  id: string
  title: string
  qs: Quest[]
}
