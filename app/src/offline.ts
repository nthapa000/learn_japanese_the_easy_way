// saves the sound of what the learner has reached. The course itself is saved at install
import type { UnitFile } from '@n5/content'
import { clipsOf } from '@n5/core'
import { index } from './data.ts'

// a few at a time, so a lesson that is being played is not held up
const AT_ONCE = 6
const FX = ['lesson', 'right', 'scene', 'streak', 'tap', 'wrong']

// __SOUND__ names the recordings the app was built with, kept on each saved clip
async function keep(cache: Cache, url: string) {
  if ((await cache.match(url))?.headers.get('x-v') === __SOUND__) return
  // the query skips the service worker's saved copy. The old one stays until this one arrives
  const r = await fetch(`${url}?v=${__SOUND__}`)
  const type = r.headers.get('content-type') ?? ''
  if (r.ok && type.startsWith('audio'))
    await cache.put(url, new Response(await r.blob(), { headers: { 'content-type': type, 'x-v': __SOUND__ } }))
}

// old recordings nobody asked for again
async function sweep(cache: Cache) {
  for (const r of await cache.keys())
    if ((await cache.match(r))?.headers.get('x-v') !== __SOUND__) await cache.delete(r)
}

// this unit first, then the next, then the earlier ones for reviews and checks
export async function saveUnits(n: number) {
  if (!('caches' in window)) return
  const ix = await index()
  const cache = await caches.open('sound')
  const clips = async (urls: string[]) => {
    for (let i = 0; i < urls.length; i += AT_ONCE)
      await Promise.all(urls.slice(i, i + AT_ONCE).map((u) => keep(cache, u)))
  }
  await clips(FX.map((f) => `/a/fx/${f}.mp3`))
  const far = (x: number) => (x === n ? 0 : x === n + 1 ? 1 : n - x + 2)
  for (const u of ix.units.filter((x) => x.n <= n + 1).sort((a, b) => far(a.n) - far(b.n))) {
    const file = (await (await fetch(`/c/${ix.files[`unit-${u.n}`]}`)).json()) as UnitFile
    await clips(clipsOf(file).map((id) => `/a/ja/${id}.mp3`))
  }
  // reached only when everything above was saved, so never with the network off
  await sweep(cache)
}
