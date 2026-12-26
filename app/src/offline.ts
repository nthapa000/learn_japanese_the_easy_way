// saves the sound of what the learner has reached. The course itself is saved at install
import type { ExamFile, Talk, UnitFile } from '@n5/content'
import { clipsOf, clipsOfCourse, clipsOfExam, clipsOfTalk } from '@n5/core'
import { index } from './data.ts'
import { getMeaning } from './meaning.ts'
import { inApp } from './platform.ts'

// a few at a time, so a lesson that is being played is not held up
const AT_ONCE = 6
const FX = ['lesson', 'right', 'scene', 'streak', 'tap', 'wrong']

// __SOUND__ names the recordings the app was built with, kept on each saved clip
// true when the copy of this build is on the device
async function keep(cache: Cache, url: string): Promise<boolean> {
  if ((await cache.match(url))?.headers.get('x-v') === __SOUND__) return true
  // the query skips the service worker's saved copy. The old one stays until this one arrives
  const r = await fetch(`${url}?v=${__SOUND__}`)
  const type = r.headers.get('content-type') ?? ''
  if (!r.ok || !type.startsWith('audio')) return false
  await cache.put(url, new Response(await r.blob(), { headers: { 'content-type': type, 'x-v': __SOUND__ } }))
  return true
}

const batches = async (cache: Cache, urls: string[]) => {
  for (let i = 0; i < urls.length; i += AT_ONCE)
    await Promise.all(urls.slice(i, i + AT_ONCE).map((u) => keep(cache, u)))
}

// all the sound of one mock exam, so that it can be sat with no network. True if it is all there
export async function saveExam(qs: ExamFile['qs']): Promise<boolean> {
  if (inApp()) return true // already on the phone
  if (!('caches' in window)) return false
  const cache = await caches.open('sound')
  const urls = clipsOfExam(qs).map((id) => `/a/ja/${id}.mp3`)
  await batches(cache, urls)
  return (await Promise.all(urls.map((u) => cache.match(u)))).every(Boolean)
}

// this unit first, then the next, then the earlier ones for reviews and checks
export async function saveUnits(n: number) {
  if (inApp()) return
  if (!('caches' in window)) return
  const ix = await index()
  const cache = await caches.open('sound')
  const clips = (urls: string[]) => batches(cache, urls)
  await clips(FX.map((f) => `/a/fx/${f}.mp3`))
  const hindi = getMeaning() !== 'en' && (await import('./hindiIds.ts')).default
  // Japanese first, then the Hindi of the same lines
  const both = (ids: string[]) => [
    ...ids.map((id) => `/a/ja/${id}.mp3`),
    ...(hindi ? ids.filter((id) => hindi.has(id)).map((id) => `/a/hi/${id}.mp3`) : []),
  ]
  const far = (x: number) => (x === n ? 0 : x === n + 1 ? 1 : n - x + 2)
  const unit = async (u: number) => {
    const file = (await (await fetch(`/c/${ix.files[`unit-${u}`]}`)).json()) as UnitFile
    await clips(both(clipsOf(file)))
  }
  const near = ix.units.filter((x) => x.n <= n + 1).sort((a, b) => far(a.n) - far(b.n))
  for (const u of near.filter((x) => x.n >= n)) await unit(u.n)
  // the listening paper of unit 35, once it is next or past. Ahead of the old units
  if (n + 1 >= 35) {
    const x = (await (await fetch(`/c/${ix.files['x0']}`)).json()) as ExamFile
    await clips(clipsOfExam(x.qs).map((id) => `/a/ja/${id}.mp3`))
  }
  for (const u of near.filter((x) => x.n < n)) await unit(u.n)
  // the scenes that can be played by then
  for (const { id } of ix.scenes.filter((s) => s.easy || s.from <= n + 1)) {
    const t = (await (await fetch(`/c/${ix.files[id]}`)).json()) as Talk
    await clips(both(clipsOfTalk(t)))
  }
}

// the run lives here and not in a screen, so it goes on when the screen is left
export interface Run {
  at: [done: number, of: number] | 'idle' | 'done' | 'failed'
  hi: boolean // whether Hindi was part of it
}
let run: Run = { at: 'idle', hi: false }
const seen = new Set<() => void>()
const set = (at: Run['at']) => {
  run = { ...run, at }
  seen.forEach((f) => f())
}
export const getRun = () => run
export function watchRun(f: () => void) {
  seen.add(f)
  return () => void seen.delete(f)
}
export async function startSaveAll() {
  if (Array.isArray(run.at)) return
  // read once, so that what is saved is what the screen says was saved
  run = { at: [0, 0], hi: getMeaning() !== 'en' }
  set([0, 0])
  set((await saveAll(run.hi, (n, of) => set([n, of]))) ? 'done' : 'failed')
}

// every sound of the course, on request. True once all of it is on the device
async function saveAll(hi: boolean, told: (done: number, of: number) => void): Promise<boolean> {
  if (!('caches' in window)) return false
  try {
    const ix = await index()
    const read = async <T>(id: string) => (await (await fetch(`/c/${ix.files[id]}`)).json()) as T
    const units = await Promise.all(ix.units.map((u) => read<UnitFile>(`unit-${u.n}`)))
    const talks = await Promise.all(ix.scenes.map((s) => read<Talk>(s.id)))
    const exams = await Promise.all(ix.exams.map(async (e) => (await read<ExamFile>(e.id)).qs))
    const ids = clipsOfCourse(units, talks, exams)
    const hindi = hi && (await import('./hindiIds.ts')).default
    const urls = [
      ...FX.map((f) => `/a/fx/${f}.mp3`),
      ...ids.map((id) => `/a/ja/${id}.mp3`),
      ...(hindi ? ids.filter((id) => hindi.has(id)).map((id) => `/a/hi/${id}.mp3`) : []),
    ]
    const cache = await caches.open('sound')
    let all = true
    for (let i = 0; i < urls.length; i += AT_ONCE) {
      const got = await Promise.all(urls.slice(i, i + AT_ONCE).map((u) => keep(cache, u)))
      all &&= got.every(Boolean)
      told(Math.min(i + AT_ONCE, urls.length), urls.length)
    }
    return all
  } catch {
    // no network, or no room left on the device
    return false
  }
}
