import { Link } from 'react-router'

export function Component() {
  return (
    <main className="page items-center justify-center text-center">
      <h1>This page is not here</h1>
      <Link className="btn btn-main w-full" to="/">
        Go home
      </Link>
    </main>
  )
}
