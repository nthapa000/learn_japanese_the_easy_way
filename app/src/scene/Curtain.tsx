// after the last take: how it went, when to come back, and what the scene rests on
import type { Talk } from '@n5/content'
import { useState } from 'react'
import { Link } from 'react-router'
import { Chochi } from '../parts/Chochi.tsx'
import { Ja } from '../parts/Ja.tsx'
import { nice } from './data.ts'

interface Props {
  t: Talk
  story: boolean // a unit's own scene, so the course goes on from here
  short: boolean // only takes 1 and 2 were played
  next: string | undefined
  missed: number
  due: string | null
  lost: boolean // this play did not reach the device's storage
  again: () => void
}

export function Curtain({ t, story, short, next, missed, due, lost, again }: Props) {
  const [open, setOpen] = useState(false)
  return (
    <main className="page">
      <div className="flex flex-col items-center gap-2 text-center">
        <Chochi pose="cheer" size={130} sway />
        <p lang="ja" className="text-2xl font-semibold">
          よくできました
        </p>
        <h1 ref={(h) => h?.focus()} tabIndex={-1} className="outline-none">
          {missed ? 'You got there' : 'A clean run'}
        </h1>
        <p>
          {missed
            ? `${missed} ${missed === 1 ? 'turn' : 'turns'} came back until you had ${missed === 1 ? 'it' : 'them'}.`
            : 'No turn had to come back.'}
        </p>
        {lost && <p role="alert">This play could not be saved on this device.</p>}
        {due && <p className="font-semibold">Play it again on {nice(due)}.</p>}
        {short && !story && <p className="font-semibold">Takes 3 and 4 open at unit {t.from}.</p>}
      </div>
      {t.change && (
        <section className="card">
          <h2 className="text-lg">Now change the scene</h2>
          <p>{t.change}</p>
        </section>
      )}
      {t.tip && (
        <p>
          <b>Worth knowing.</b> {t.tip}
        </p>
      )}
      {!!(t.goals?.length || t.gram?.length) && (
        <details className="card" onToggle={(e) => setOpen(e.currentTarget.open)}>
          <summary className="flex min-h-11 cursor-pointer items-center font-head font-semibold">
            What this scene rests on
          </summary>
          {open && (
            <div className="flex flex-col gap-3 [overflow-wrap:anywhere]">
              <p className="text-sm text-mute">Claude wrote the lines, then checked them against these sources.</p>
              {!!t.goals?.length && (
                <ul className="list-disc pl-5">
                  {t.goals.map((g) => (
                    <li key={g.url + g.where}>
                      {g.can}.{' '}
                      <a className="underline" href={g.url} target="_blank" rel="noopener">
                        {g.source}
                      </a>
                      , {g.where}
                    </li>
                  ))}
                </ul>
              )}
              <ul className="list-disc pl-5">
                {t.gram?.map((g) => (
                  <li key={g.pat}>
                    <Ja m={g.pat} /> {g.en}.{' '}
                    {g.refs.map((r) => (
                      <a key={r.url + r.where} className="mr-2 underline" href={r.url} target="_blank" rel="noopener">
                        {r.source}, {r.where}
                      </a>
                    ))}
                  </li>
                ))}
              </ul>
            </div>
          )}
        </details>
      )}
      {next && (
        <Link className="btn btn-main w-full" to={story ? `/lesson/${next}` : `/scene/${next}`}>
          {story ? 'Continue' : 'Next scene'}
        </Link>
      )}
      <button type="button" className="btn w-full" onClick={again}>
        Play this one again
      </button>
      <Link className="btn w-full" to={story ? '/' : '/scenes'}>
        {story ? 'Back to the course' : 'All scenes'}
      </Link>
    </main>
  )
}
