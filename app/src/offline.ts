// saves what the learner has reached, so it works with no network
import type { UnitFile } from '@n5/content'
import { clipsOf } from '@n5/core'
import { index } from './data.ts'

// a few at a time, so a lesson that is being played is not held up
const AT_ONCE = 6
const FX = ['lesson', 'right', 'scene', 'streak', 'tap', 'wrong']

// what an older version saved and this one no longer asks for
async function sweep(course: Cache, wanted: Set<string>) {
  for (const k of await caches.keys()) if (k.startsWith('sound') && k !== __SOUND__) await caches.delete(k)
  for (const r of await course.keys()) if (!wanted.has(new URL(r.url).pathname)) await course.delete(r)
}

async function keep(cache: Cache, url: string, type: string) {
  if (await cache.match(url)) return
  const r = await fetch(url)
  if (r.ok && r.headers.get('content-type')?.startsWith(type)) await cache.put(url, r)
}

// saves every unit up to this one, for reviews and checks, and the one after it
export async function saveUnits(n: number) {
  if (!('caches' in window)) return
  const ix = await index()
  const [course, sound] = await Promise.all([caches.open('course'), caches.open(__SOUND__)])
  await sweep(course, new Set(Object.values(ix.files).map((f) => `/c/${f}`)))
  const clips = async (urls: string[]) => {
    for (let i = 0; i < urls.length; i += AT_ONCE)
      await Promise.all(urls.slice(i, i + AT_ONCE).map((u) => keep(sound, u, 'audio')))
  }
  await clips(FX.map((f) => `/a/fx/${f}.mp3`))
  // newest first, so a full device still has what comes next
  for (const u of ix.units.filter((x) => x.n <= n + 1).reverse()) {
    const url = `/c/${ix.files[`unit-${u.n}`]}`
    await keep(course, url, 'application/json')
    const file = (await (await course.match(url))?.json()) as UnitFile | undefined
    if (file) await clips(clipsOf(file).map((id) => `/a/ja/${id}.mp3`))
  }
}
