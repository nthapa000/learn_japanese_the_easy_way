// saves a unit and the one after it, so both work with no network
import type { UnitFile } from '@n5/content'
import { clipsOf } from '@n5/core'
import { index } from './data.ts'

// a few at a time, so a lesson that is being played is not held up
const AT_ONCE = 6

async function keep(cache: Cache, url: string, type: string) {
  if (await cache.match(url)) return
  const r = await fetch(url)
  if (r.ok && r.headers.get('content-type')?.startsWith(type)) await cache.put(url, r)
}

export async function saveUnits(n: number) {
  if (!('caches' in window)) return
  const ix = await index()
  const [course, sound] = await Promise.all([caches.open('course'), caches.open('sound')])
  for (const u of ix.units.filter((x) => x.n === n || x.n === n + 1)) {
    const url = `/c/${ix.files[`unit-${u.n}`]}`
    await keep(course, url, 'application/json')
    const file = (await (await course.match(url))?.json()) as UnitFile | undefined
    const ids = file ? clipsOf(file) : []
    for (let i = 0; i < ids.length; i += AT_ONCE)
      await Promise.all(ids.slice(i, i + AT_ONCE).map((id) => keep(sound, `/a/ja/${id}.mp3`, 'audio')))
  }
}
