import { Link, useRouteError } from 'react-router'

// shown when a screen breaks. Progress is in the log on the device, so it is safe
export function Oops() {
  const e = useRouteError()
  return (
    <main role="alert">
      <h1>That did not work</h1>
      <p>Your progress is safe on this device.</p>
      <button onClick={() => location.reload()}>Try again</button>
      <Link to="/">Go home</Link>
      <details>
        <summary>What went wrong</summary>
        <pre>{e instanceof Error ? e.message : String(e)}</pre>
      </details>
    </main>
  )
}
