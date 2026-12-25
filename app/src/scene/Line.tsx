// what is being said, under the stage
import type { Talk } from '@n5/content'
import type { ReactNode } from 'react'
import { say } from '../lesson/Hear.tsx'
import { Icon } from '../parts/Icon.tsx'

export const who = (t: Talk, ja: string) => {
  const en = t.roles.find((r) => r.ja === ja)?.en
  return (
    <>
      {/* the short talks name their speakers A and B, which needs saying once */}
      <span lang="ja">{ja}</span> {en !== ja && en !== 'You' && en}
      {ja === t.me && ' (you)'}
    </>
  )
}

interface Props {
  name: ReactNode
  sound?: { id: string; text: string } // nothing to play while the line is still a secret
  children: ReactNode
}

export function Bubble({ name, sound, children }: Props) {
  return (
    <section className="card flex flex-col gap-2 !p-4" aria-label="The line">
      <div className="flex min-h-11 flex-wrap items-center justify-between gap-2">
        <b className="font-head">{name}</b>
        {sound && (
          <span className="flex flex-wrap gap-2">
            <button type="button" className="btn !px-3" onClick={() => say(sound.id, sound.text)}>
              <Icon n="play" fill /> Play
            </button>
            <button type="button" className="btn !px-3" onClick={() => say(sound.id, sound.text, true)}>
              <Icon n="slow" /> Slow
            </button>
          </span>
        )}
      </div>
      {children}
    </section>
  )
}
