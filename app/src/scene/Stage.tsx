// the stage and its puppets. The one who is talking hops
import type { Talk } from '@n5/content'
import { BG, CURTAIN, puppet } from './art.ts'

// where each scene is set, as in the prototype. The rest are in the office
const AT: Partial<Record<keyof typeof BG, string>> = {
  call: 's02 s04 s05 s06 s07 s11 s14',
  home: 'd01 d12 d13 w11',
  street: 'd02 d09',
  shop: 'd03 d10 w05',
  food: 'd04 w03 w04',
  station: 'd05 d11 d16',
  clinic: 'd06 w07 w08',
  park: 'd07 d08 d14',
  room: 'd15 w10 w12',
  site: 'w09',
}
const PLACE = new Map(
  Object.entries(AT).flatMap(([bg, ids]) => ids.split(' ').map((id) => [`c_${id}`, bg as keyof typeof BG])),
)

interface Props {
  t: Talk
  who: string | null // who is speaking now
  mood: 'good' | 'puzzled' | null // how the other side takes the learner's line
}

export function Stage({ t, who, mood }: Props) {
  const xs = t.roles.length > 2 ? [150, 400, 650] : [210, 590]
  const all =
    BG[PLACE.get(t.id) ?? 'office']! +
    CURTAIN +
    t.roles.map((r, i) => puppet(r, i, xs[i]!, r.ja === who, r.ja === t.me ? null : mood)).join('')
  return (
    <svg
      viewBox="0 0 800 430"
      role="img"
      aria-label={t.place}
      // a short screen crops the sky and floor to leave room for the answers
      preserveAspectRatio="xMidYMid slice"
      className="aspect-[800/430] max-h-[26svh] w-full rounded-2xl"
      dangerouslySetInnerHTML={{ __html: all }}
    />
  )
}
