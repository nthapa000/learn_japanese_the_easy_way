// loads the lesson files. Their names change with their content, so index.json is asked first
import type { ExamFile, IndexFile, LessonRow, UnitFile } from '@n5/content'
import { EXAM_ROWS, formsOf, type Pool } from '@n5/core'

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

export async function loadLesson(id: string) {
  const ix = await index()
  const n = unitOf(id)
  if (!ix.units.some((x) => x.n === n)) return null
  const units = await Promise.all(
    ix.units.filter((x) => x.n <= n).map((x) => json<UnitFile>(`/c/${ix.files[`unit-${x.n}`]}`)),
  )
  const d = lessonData(units, id)
  // the exam lessons practise from the practice paper, written for this course
  const part = EXAM_ROWS[id]
  const exam = part ? (await json<ExamFile>(`/c/${ix.files['x0']}`)).qs.filter((q) => q.part === part) : undefined
  return d && { ...d, v: ix.v, ...(exam && { exam }) }
}

// every unit the learner has reached, for reviews
export async function loadUnits(upTo: number) {
  const ix = await index()
  const units = await Promise.all(
    ix.units.filter((x) => x.n <= upTo).map((x) => json<UnitFile>(`/c/${ix.files[`unit-${x.n}`]}`)),
  )
  return { units, v: ix.v }
}
