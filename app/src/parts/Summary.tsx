// the end of a lesson, with its one sound
import { results, score, type Play } from '@n5/core'
import { useEffect } from 'react'
import { Link } from 'react-router'
import { say } from '../lesson/Hear.tsx'
import { Lit } from './Buddy.tsx'
import { Chochi } from './Chochi.tsx'

// up is the streak's new length, 0 if it did not grow, null until known
export function Summary({ play, title, up }: { play: Play; title: string; up: number | null }) {
  const { right, all } = score(play)
  const pass = results(play, '').at(-1)!.data.pass
  // one sound at the end: the streak's own, or else the lesson's
  useEffect(() => {
    if (pass && up === 0) say('fx/lesson')
  }, [pass, up])
  return (
    <main className="page items-center justify-center text-center">
      <Chochi pose={!pass ? 'think' : up ? 'streak' : 'cheer'} size={160} sway />
      <h1 ref={(h) => h?.focus()} tabIndex={-1} className="outline-none">
        {pass ? 'Lesson done' : 'Nearly there'}
      </h1>
      <p className="text-xl">{title}</p>
      {!!pass && !!up && <Lit days={up} />}
      {all > 0 && (
        <p className="text-xl">
          {right} of {all} right on the first try
        </p>
      )}
      {!pass && <p>Do it once more to light this lantern.</p>}
      <Link className="btn btn-main w-full" to="/">
        Continue
      </Link>
    </main>
  )
}
