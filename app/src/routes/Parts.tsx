import { useState } from 'react'
import { Chochi } from '../parts/Chochi.tsx'
import { Icon } from '../parts/Icon.tsx'
import { Ja } from '../parts/Ja.tsx'
import { Lanterns } from '../parts/Lanterns.tsx'
import { Opt } from '../parts/Opt.tsx'
import { Sheet } from '../parts/Sheet.tsx'

const m = '{今日|きょう}は いい {天気|てんき}ですね。'

// every base part on one page, for checking size, contrast and theme
export function Component() {
  const [open, setOpen] = useState(false)
  return (
    <main className="page">
      <h1>Base parts</h1>
      <Lanterns done={7} all={12} label="Lesson progress" />
      <section className="card flex flex-col gap-3">
        <h2>Japanese text</h2>
        <Ja m={m} className="text-3xl" />
        <Ja m={m} gap furi="off" className="text-3xl" />
        <Ja m={m} furi="tap" className="text-3xl" />
        <span lang="ja" className="font-klee text-5xl" style={{ fontFamily: 'var(--font-klee)' }}>
          さきそふ
        </span>
        <span lang="hi" className="text-lg">
          आज मौसम अच्छा है, है न?
        </span>
      </section>
      <section className="flex flex-col gap-3">
        <h2>Answers</h2>
        <Opt num={1} onPick={() => {}}>
          Not chosen
        </Opt>
        <Opt num={2} mark="pick" onPick={() => {}}>
          Chosen
        </Opt>
        <Opt num={3} mark="good" onPick={() => {}}>
          Right
        </Opt>
        <Opt num={4} mark="miss" onPick={() => {}}>
          Wrong
        </Opt>
      </section>
      <section className="flex flex-wrap gap-3">
        <button className="btn btn-main">Check</button>
        <button className="btn btn-sun" onClick={() => setOpen(true)}>
          <Icon n="play" fill /> Open sheet
        </button>
        <button className="btn">Skip</button>
        <button className="btn" disabled>
          Disabled
        </button>
        <button className="btn-bare">Quiet action</button>
      </section>
      <div className="flex justify-between">
        <Chochi pose="hello" size={90} />
        <Chochi pose="cheer" size={90} sway />
        <Chochi pose="oops" size={90} />
      </div>
      <Sheet open={open} onClose={() => setOpen(false)} title="A sheet">
        <p>It slides from the bottom and closes with Escape.</p>
        <button className="btn btn-main" onClick={() => setOpen(false)}>
          Close
        </button>
      </Sheet>
    </main>
  )
}
