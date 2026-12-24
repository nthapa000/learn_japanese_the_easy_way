import type { Talk } from '@n5/content'
import { index } from '../data.ts'

// the scenes that have their stage so far. The rest open with W-27
export const OPEN = ['c_s01', 'c_s02', 'c_d03', 'c_s07', 'c_s08']

export async function loadScene(id: string) {
  const ix = await index()
  if (!OPEN.includes(id) || !ix.files[id]) return null
  const r = await fetch(`/c/${ix.files[id]}`)
  if (!r.ok) throw new Error(`could not load ${id}`)
  return { t: (await r.json()) as Talk, v: ix.v }
}

export async function listScenes() {
  const ix = await index()
  return OPEN.flatMap((id) => ix.scenes.find((s) => s.id === id) ?? [])
}

export const nice = (day: string) =>
  new Date(`${day}T12:00:00`).toLocaleDateString('en-GB', { day: 'numeric', month: 'long' })
