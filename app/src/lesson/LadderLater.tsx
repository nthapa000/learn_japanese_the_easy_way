// the ladder is fetched at the first miss, so it adds nothing to the first load
import { lazy, Suspense, type ComponentProps } from 'react'
import type { Ladder as Real } from './Ladder.tsx'

// if it cannot be fetched there is just no button
const Late = lazy(() =>
  import('./Ladder.tsx').then(
    (m) => ({ default: m.Ladder }),
    () => ({ default: (() => null) as unknown as typeof Real }),
  ),
)

export const Ladder = (p: ComponentProps<typeof Real>) => (
  <Suspense fallback={null}>
    <Late {...p} />
  </Suspense>
)
