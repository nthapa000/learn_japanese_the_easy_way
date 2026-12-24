// the stage and its puppets. The one who is talking hops
import type { Talk } from '@n5/content'
import { BG, CURTAIN, puppet } from './art.ts'

export const PLACE: Record<string, keyof typeof BG> = { c_s02: 'call', c_s07: 'call', c_d03: 'shop' }

interface Props {
  t: Talk
  who: string | null // who is speaking now
  mood: 'good' | 'puzzled' | null // how the other side takes the learner's line
}

export function Stage({ t, who, mood }: Props) {
  const xs = t.roles.length > 2 ? [150, 400, 650] : [210, 590]
  const all =
    BG[PLACE[t.id] ?? 'office'] +
    CURTAIN +
    t.roles.map((r, i) => puppet(r.ja, xs[i]!, r.ja === who, r.ja === t.me ? null : mood)).join('')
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
