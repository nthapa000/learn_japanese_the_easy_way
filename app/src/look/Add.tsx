// puts one word, kanji or grammar point into the reviews
import { dayOf, NEVER, replay } from '@n5/core'
import { useEffect, useState } from 'react'
import { Icon } from '../parts/Icon.tsx'
import { store } from '../store.ts'

const today = () => dayOf(Date.now(), new Date().getTimezoneOffset())

// null while it is being read
type State = 'out' | 'in' | 'added' | 'none' | null

export function Add({ item, u, v }: { item: string; u: number; v: string }) {
  const [s, setS] = useState<State>(null)
  useEffect(() => {
    let off = false
    void (async () => {
      const db = await store()
      if (!db) return void (!off && setS('none'))
      const cards = [...replay(await db.all(), today()).values()]
      if (!off) setS(cards.some((c) => c.item === item && c.due !== NEVER) ? 'in' : 'out')
    })().catch(() => !off && setS('none'))
    return () => void (off = true)
  }, [item])

  const add = async () => {
    // once only, however fast the taps come
    setS(null)
    try {
      const db = (await store())!
      await db.add({ kind: 'setting', item, data: { add: true, u } }, Date.now(), v)
      setS('added')
    } catch {
      setS('none')
    }
  }

  return (
    <div className="flex w-full flex-col items-center gap-2 text-center" aria-live="polite">
      {(s === 'out' || s === null) && (
        <button type="button" className="btn btn-main w-full" disabled={!s} onClick={() => void add()}>
          Add to my reviews
        </button>
      )}
      {(s === 'in' || s === 'added') && (
        <p className="flex items-center gap-2 font-head font-semibold text-good">
          <Icon n="check" />
          {s === 'in' ? 'In your reviews' : 'Added. It comes up tomorrow.'}
        </p>
      )}
      {s === 'none' && <p>This browser is not saving progress, so it cannot be added.</p>}
    </div>
  )
}
