import { Link, useRouteError } from 'react-router'

// shown when a screen breaks. Progress is in the log on the device, so it is safe
export function Oops() {
  const e = useRouteError()
  return (
    <main role="alert" className="page items-center justify-center text-center [overflow-wrap:anywhere]">
      <h1>That did not work</h1>
      <p>Your progress is safe on this device.</p>
      <button type="button" className="btn btn-main w-full" onClick={() => location.reload()}>
        Try again
      </button>
      <Link className="btn w-full" to="/">
        Go home
      </Link>
      <details>
        <summary className="touch">What went wrong</summary>
        <pre className="whitespace-pre-wrap text-left text-sm">{e instanceof Error ? e.message : String(e)}</pre>
      </details>
    </main>
  )
}
