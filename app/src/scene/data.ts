import type { IndexFile, Talk } from '@n5/content'
import { gateOf, groupOf, reached, type Ev } from '@n5/core'
import { index, loadLesson } from '../data.ts'

type Row = IndexFile['scenes'][number]

// the scene after this one that can be played, among its own kind
function after(all: Row[], s: Row, unit: number, evs: Ev[]) {
  const set = all.filter((x) => groupOf(x.field) === groupOf(s.field))
  const at = set.findIndex((x) => x.id === s.id)
  return [...set.slice(at + 1), ...set.slice(0, at)].find((x) => gateOf(x, unit, evs) !== 'shut')?.id
}

export async function loadScene(id: string, evs: Ev[]) {
  const ix = await index()
  const s = ix.scenes.find((x) => x.id === id)
  if (!s) return null
  const unit = reached(ix, evs)
  const gate = gateOf(s, unit, evs)
  if (gate === 'shut') return { shut: s }
  const r = await fetch(`/c/${ix.files[id]}`)
  if (!r.ok) throw new Error(`could not load ${id}`)
  return { t: (await r.json()) as Talk, v: ix.v, short: gate === 'two', next: after(ix.scenes, s, unit, evs) }
}

// the short talk of a unit, played as that unit's scene lesson
export async function loadStory(id: string) {
  const d = await loadLesson(id)
  if (d?.row.kind !== 'story' || !d.u.talk) return null
  const at = d.u.lessons.findIndex((l) => l.id === id)
  // the kana units cannot build or recall a line yet
  return { t: d.u.talk, v: d.v, short: d.u.n <= 8, next: d.u.lessons[at + 1]?.id }
}

export async function listScenes(evs: Ev[]) {
  const ix = await index()
  const unit = reached(ix, evs)
  return ix.scenes.map((s) => ({ ...s, gate: gateOf(s, unit, evs) }))
}

export const nice = (day: string) =>
  new Date(`${day}T12:00:00`).toLocaleDateString('en-GB', { day: 'numeric', month: 'long' })
