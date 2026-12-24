import { useState } from 'react'
import { Link } from 'react-router'
import { getMeaning, LANGS, setMeaning } from '../meaning.ts'

export function Component() {
  const [v, setV] = useState(getMeaning)
  return (
    <main className="page">
      <header className="flex flex-wrap items-center justify-between gap-3">
        <h1 className="[overflow-wrap:anywhere]">Settings</h1>
        <Link className="btn-bare min-h-12 underline" to="/">
          Home
        </Link>
      </header>
      <fieldset className="card flex flex-col gap-2">
        <legend className="float-left w-full font-head font-semibold">Show meanings in</legend>
        {LANGS.map(([k, label]) => (
          <label key={k} className="flex min-h-12 items-center gap-3">
            <input
              type="radio"
              name="meaning"
              className="size-5 accent-good"
              checked={v === k}
              onChange={() => {
                setMeaning(k)
                setV(k)
              }}
            />
            {label}
          </label>
        ))}
      </fieldset>
    </main>
  )
}
