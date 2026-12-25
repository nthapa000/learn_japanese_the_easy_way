// loads the lesson files. Their names change with their content, so index.json is asked first
import type { ExamFile, IndexFile, LessonRow, TillFile, UnitFile, Word } from '@n5/content'
import { EXAM_ROWS, formsOf, joined, testName, testSpan, type Pool } from '@n5/core'

export const unitOf = (lesson: string) => Number(/^u(\d+)l/.exec(lesson)?.[1] ?? 0)

export interface LessonData {
  row: LessonRow
  u: UnitFile
  pool: Pool
}

// units are in order and end with the one this lesson is in
export function lessonData(units: UnitFile[], id: string): LessonData | null {
  const u = units.at(-1)
  const at = u?.lessons.findIndex((l) => l.id === id) ?? -1
  if (!u || at < 0) return null
  const before = [...units.slice(0, -1).flatMap((x) => x.lessons), ...u.lessons.slice(0, at)]
  return {
    row: u.lessons[at]!,
    u,
    pool: {
      words: units.flatMap((x) => x.words),
      kana: new Set(before.flatMap((l) => l.kana)),
      kanji: units.flatMap((x) => x.kanji),
      gram: units.flatMap((x) => x.gram),
      forms: formsOf(units, [...before, u.lessons[at]!]),
    },
  }
}

async function json<T>(url: string): Promise<T> {
  const r = await fetch(url)
  if (!r.ok) throw new Error(`could not load ${url}`)
  return (await r.json()) as T
}

export const index = () => json<IndexFile>('/c/index.json')

type Loaded = LessonData & {
  v: string
  exam?: ExamFile['qs']
  span?: UnitFile[] // the units a test-out asks about
}

export async function loadLesson(id: string): Promise<Loaded | null> {
  const ix = await index()
  const span = testSpan(id)
  if (span) return loadTest(ix, id, ...span)
  const n = unitOf(id)
  if (!ix.units.some((x) => x.n === n)) return null
  const units = await Promise.all(
    ix.units.filter((x) => x.n <= n).map((x) => json<UnitFile>(`/c/${ix.files[`unit-${x.n}`]}`)),
  )
  const d = lessonData(units, id)
  // the exam lessons practise from the practice paper, written for this course
  const part = EXAM_ROWS[id]
  const exam = part ? (await json<ExamFile>(`/c/${ix.files['x0']}`)).qs.filter((q) => part.includes(q.part)) : undefined
  return d && { ...d, v: ix.v, ...(exam && { exam }) }
}

// a test-out asks over the units of the span, with all that came before them as the pool
async function loadTest(ix: IndexFile, id: string, from: number, to: number): Promise<Loaded | null> {
  const title = testName(ix, from, to)
  if (!title) return null
  const { units, v } = await loadUnits(to)
  const last = units.at(-1)!.lessons.find((l) => l.kind === 'check')!
  const d = lessonData(units, last.id)!
  const span = units.filter((u) => u.n >= from)
  return { ...d, row: { ...d.row, id, title }, u: joined(span), span, v }
}

// what the konbini game needs: every word of the course, and the counter and price tables
export async function loadTill() {
  const ix = await index()
  const [words, till] = await Promise.all([
    json<Word[]>(`/c/${ix.files['words']}`),
    json<TillFile>(`/c/${ix.files['counters']}`),
  ])
  return { words, till, v: ix.v }
}

// every unit the learner has reached, for reviews
export async function loadUnits(upTo: number) {
  const ix = await index()
  const units = await Promise.all(
    ix.units.filter((x) => x.n <= upTo).map((x) => json<UnitFile>(`/c/${ix.files[`unit-${x.n}`]}`)),
  )
  return { units, v: ix.v }
}

// a mock exam. The practice paper is used in the lessons, so it is not one
export async function loadExam(id: string) {
  const ix = await index()
  const title = ix.exams.find((e) => e.id === id && id !== 'x0')?.title
  if (!title) return null
  const [{ qs }, words] = await Promise.all([
    json<ExamFile>(`/c/${ix.files[id]}`),
    // for the report: which words the wrong answers turned on
    json<Word[]>(`/c/${ix.files['words']}`),
  ])
  return { title, qs, words, v: ix.v }
}
