// the result of a mock: two sections against their pass marks, and every wrong answer with its reason
import { weak, type Wrong, type report, type Standing } from '@n5/core'
import type { Word } from '@n5/content'
import { useState, type RefObject } from 'react'
import { Link } from 'react-router'
import { Chochi } from '../parts/Chochi.tsx'
import { Ja } from '../parts/Ja.tsx'
import { Notice } from './Notice.tsx'

const SAY: Record<Standing, [string, string]> = {
  pass: ['A clear pass', 'You are above every pass mark with room to spare.'],
  close: ['Close', 'You are near the pass marks. A little more work on what you missed.'],
  no: ['Not yet', 'Go through what you missed below.'],
}

interface Props {
  // the clock handed the last paper in
  out?: boolean
  r: ReturnType<typeof report>
  words: readonly Word[]
  head: RefObject<HTMLHeadingElement | null>
  again?: () => void
}

export function Report({ r, words, head, again, out }: Props) {
  const back = weak(r.wrong, words).length
  // one tap must not throw the report away
  const [sure, setSure] = useState(false)
  return (
    <main className="page">
      {out && (
        <p role="status" className="text-center font-semibold">
          Time ran out, so the paper was handed in.
        </p>
      )}
      {r.one ? (
        <div className="flex flex-col items-center gap-2 text-center">
          <Chochi pose="cheer" size={140} />
          <h1 ref={head} tabIndex={-1} className="outline-none">
            {r.one.name} paper done
          </h1>
          <p className="font-head text-2xl font-bold">
            {r.one.right} of {r.one.of} right
          </p>
        </div>
      ) : (
        <>
          <div className="flex flex-col items-center gap-2 text-center">
            <Chochi pose={r.verdict === 'no' ? 'think' : 'cheer'} size={140} />
            <h1 ref={head} tabIndex={-1} className="outline-none">
              {SAY[r.verdict][0]}
            </h1>
            <p>{SAY[r.verdict][1]}</p>
          </div>
          <ul className="flex flex-col gap-3">
            {r.sections.map((s) => (
              <li key={s.name} className="card">
                <h2 className="text-lg">{s.name}</h2>
                <p className="font-head text-3xl font-bold">
                  {s.score} of {s.max}
                </p>
                <p className="text-mute">
                  {s.right} of {s.of} right. Pass mark {s.min}.
                </p>
              </li>
            ))}
          </ul>
          <p className="text-center font-head text-xl font-semibold">
            In all {r.total} of 180. Pass mark {r.pass}.
          </p>
          <p className="text-center text-mute">This is an estimate. The real exam scales its scores in its own way.</p>
        </>
      )}
      {back > 0 && (
        <p className="text-center">
          {back === 1 ? '1 word' : `${back} words`} you missed will come back in your reviews.
        </p>
      )}
      {r.wrong.length > 0 && (
        <section className="flex flex-col gap-2">
          <h2>What you missed ({r.wrong.length})</h2>
          {r.wrong.map((m) => (
            <Missed key={m.id} m={m} />
          ))}
        </section>
      )}
      {again && sure && <p role="alert">Starting again takes this report off the screen.</p>}
      {again && (
        <button
          type="button"
          className="btn w-full"
          onClick={(e) => {
            // the second tap of a double tap is not a yes
            if (e.detail > 1) return
            if (sure) again()
            else setSure(true)
          }}
        >
          {sure ? 'Yes, start again' : 'Sit it again'}
        </button>
      )}
      <Link className="btn btn-main w-full" to="/">
        Go home
      </Link>
    </main>
  )
}

const ja = (m: string) => (
  <span lang="ja">
    <Ja m={m} gap part />
  </span>
)

function Missed({ m }: { m: Wrong }) {
  return (
    <details className="card" data-miss={m.id}>
      <summary className="touch flex items-center px-4 font-head font-semibold">
        {m.paper}, question {m.n}
      </summary>
      <div className="mt-2 flex flex-col gap-2">
        {m.passage && <p>{ja(m.passage)}</p>}
        {m.notice && <Notice n={m.notice} />}
        {m.script.map((line) => (
          <p key={line}>{ja(line)}</p>
        ))}
        {m.line && <p className="text-xl">{m.line.startsWith('Blank') ? m.line : ja(m.line)}</p>}
        <p>Your answer: {m.yours ? ja(m.yours) : 'none'}</p>
        <p>
          <strong>Right answer: {ja(m.answer)}</strong>
        </p>
        {m.full && <p>The sentence: {ja(m.full)}</p>}
        <p>{m.why}</p>
      </div>
    </details>
  )
}
