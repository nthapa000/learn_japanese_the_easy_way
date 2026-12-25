import type { Q } from '@n5/core'
import { Ja } from '../parts/Ja.tsx'

// a sign or timetable, drawn as a real table as the paper does
export function Notice({ n }: { n: NonNullable<Q['notice']> }) {
  // a short row's last cell takes what is left
  const wide = Math.max(...n.rows.map((r) => r.length))
  return (
    <div className="w-full">
      {/* outside the scroll box, so large text wraps it instead of cutting it */}
      <p id="notice-title" lang="ja" className="pb-2 text-xl font-bold">
        <Ja m={n.title} gap part />
      </p>
      {/* focusable, so a wide table can be scrolled from the keyboard */}
      <div className="overflow-x-auto" tabIndex={0} role="region" aria-label="Notice">
        <table lang="ja" aria-labelledby="notice-title" className="w-full border-collapse text-left text-sm">
          <tbody>
            {n.rows.map((r, i) => (
              <tr key={i}>
                {r.map((c, j) => (
                  <td
                    key={j}
                    colSpan={j === r.length - 1 ? wide - j : 1}
                    // a time, price or day broken in two is hard to read
                    className={`border border-line px-1 py-2 ${c.length <= 6 ? 'whitespace-nowrap' : ''}`}
                  >
                    {/* large text must not stack longer words letter by letter */}
                    <div className={c.length <= 6 ? '' : 'min-w-[5em]'}>
                      <Ja m={c} gap part />
                    </div>
                  </td>
                ))}
              </tr>
            ))}
          </tbody>
        </table>
      </div>
    </div>
  )
}
