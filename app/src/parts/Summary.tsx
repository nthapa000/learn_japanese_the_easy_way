// the end of a lesson, with its one sound
import { comesBack, results, score, type Play } from '@n5/core'
import { useEffect } from 'react'
import { Link } from 'react-router'
import { say } from '../lesson/Hear.tsx'
import { Lit } from './Buddy.tsx'
import { Chochi } from './Chochi.tsx'

// up is the streak's new length, 0 if it did not grow, null until known
export function Summary({
  play,
  title,
  kind,
  saved,
  up,
}: {
  play: Play
  title: string
  kind: 'lesson' | 'check' | 'test'
  saved: boolean
  up: number | null
}) {
  const { right, all } = score(play)
  const back = comesBack(play.log)
  const pass = !!results(play, '').at(-1)!.data.pass
  const test = kind === 'test'
  // one sound at the end: the streak's own, or else the lesson's
  useEffect(() => {
    if (pass && up === 0) say('fx/lesson')
  }, [pass, up])
  return (
    <main className="page items-center justify-center text-center">
      <Chochi pose={!pass ? 'think' : up ? 'streak' : 'cheer'} size={160} sway />
      <h1 ref={(h) => h?.focus()} tabIndex={-1} className="outline-none">
        {test ? (pass ? 'You passed' : 'Not yet') : pass ? 'Lesson done' : 'Nearly there'}
      </h1>
      <p className="text-xl">{title}</p>
      {pass && !!up && <Lit days={up} />}
      {all > 0 && (
        <p className="text-xl">
          {right} of {all} right on the first try
        </p>
      )}
      {test && pass && (
        <p>{saved ? 'Its lessons are marked done.' : 'This browser would not save it, so the map will not change.'}</p>
      )}
      {test && !pass && <p>8 of 10 passes. Nothing on your map has changed.</p>}
      {kind !== 'lesson' && saved && back && <p>What you missed comes back in your reviews tomorrow.</p>}
      {!pass && kind === 'lesson' && <p>Do it once more to light this lantern.</p>}
      {!pass && kind === 'check' && <p>Your lessons stay done. Try the check again when you like.</p>}
      <Link className="btn btn-main w-full" to="/">
        {test ? 'Go to the map' : 'Continue'}
      </Link>
    </main>
  )
}
