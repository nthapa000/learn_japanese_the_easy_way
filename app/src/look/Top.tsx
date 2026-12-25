// the way back, to search and home, on every look up screen
import { Link, useNavigate } from 'react-router'
import { Icon } from '../parts/Icon.tsx'

export function Top({ title, search = true }: { title: string; search?: boolean }) {
  const go = useNavigate()
  // a page opened from a link has nothing to go back to
  const can = (history.state as { idx?: number } | null)?.idx
  return (
    <header className="flex flex-wrap items-center gap-2">
      {can ? (
        <button type="button" className="btn-bare" aria-label="Back" onClick={() => void go(-1)}>
          <Icon n="back" />
        </button>
      ) : null}
      {/* as wide as its words, so at large text the buttons move down and the title stays whole */}
      <h1 className="min-w-0 flex-auto text-2xl [overflow-wrap:anywhere]">{title}</h1>
      <span className="ml-auto flex gap-2">
        {search && (
          <Link className="btn-bare" to="/search" aria-label="Search">
            <Icon n="find" />
          </Link>
        )}
        <Link className="btn-bare" to="/" aria-label="Home">
          <Icon n="home" />
        </Link>
      </span>
    </header>
  )
}
