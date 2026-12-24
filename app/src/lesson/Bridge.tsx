// the Japanese pattern beside the Hindi one
import type { Gram } from '@n5/content'
import { byScript } from '@n5/core'
import { getMeaning } from '../meaning.ts'

const Mixed = ({ s }: { s: string }) =>
  byScript(s).map((r, i) =>
    r.lang ? (
      <span key={i} lang={r.lang}>
        {r.t}
      </span>
    ) : (
      r.t
    ),
  )

const Side = ({ name, s }: { name: string; s: string }) => (
  // wraps under the other only when large text leaves no room for both
  <div data-side={name} className="min-w-0 flex-1 basis-32 rounded-2xl bg-soft p-3">
    <dt className="font-head text-sm font-semibold">{name}</dt>
    <dd className="text-xl">
      <Mixed s={s} />
    </dd>
  </div>
)

export function Bridge({ hi }: { hi: NonNullable<Gram['hi']> }) {
  return (
    // closed for English alone: offered, but no Hindi nobody asked for
    <details data-bridge open={getMeaning() !== 'en'}>
      <summary className="min-h-12 cursor-pointer py-3 font-head font-semibold">Compare with Hindi</summary>
      <dl className="flex flex-wrap gap-2">
        <Side name="Japanese" s={hi.ja} />
        <Side name="Hindi" s={hi.hi} />
      </dl>
      <p data-match className="mt-2">
        <span className="font-head font-semibold">
          {hi.same ? 'These work the same way.' : 'These two do not match.'}
        </span>{' '}
        <Mixed s={hi.note} />
      </p>
    </details>
  )
}
