// which scenes a learner may play, and how they are listed
import type { IndexFile } from '@n5/content'
import type { Ev } from './events.ts'
import { sceneDue } from './scene.ts'

type Row = IndexFile['scenes'][number]
export type Group = 'daily' | 'software' | 'jobs'
export type Gate = 'all' | 'two' | 'shut' // four takes, takes 1 and 2, or not yet

// every field but the first two is a job
export const groupOf = (field: string): Group => (field === 'daily' || field === 'software' ? field : 'jobs')

// a scene once played through stays open, so its replay days can be kept
export function gateOf(s: Row, unit: number, evs: readonly Ev[]): Gate {
  if (unit >= s.from || sceneDue(evs, s.id).plays) return 'all'
  return s.easy ? 'two' : 'shut'
}

// the chosen set leads only if something in it can be played
export function firstSet(list: readonly { field: string; gate: Gate }[], track: string): Group {
  const open = list.some((s) => s.gate !== 'shut' && groupOf(s.field) === groupOf(track))
  return track && open ? groupOf(track) : 'daily'
}

export function findScenes<T extends Row>(list: readonly T[], q: string): T[] {
  const words = q.toLowerCase().split(/\s+/).filter(Boolean)
  return list.filter((s) => {
    const all = `${s.title} ${s.place} ${s.can}`.toLowerCase()
    return words.every((w) => all.includes(w))
  })
}
