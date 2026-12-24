// what there is to review today, worked out from the log like everything else
import { live, type Ev } from './events.ts'
import { due } from './queue.ts'
import { replay, type CardS } from './sched.ts'

export const DAILY = 60
// six reviews for each minute chosen. No choice keeps the old limit
export const dailyCap = (mins: unknown) => (mins === 5 || mins === 10 || mins === 20 ? mins * 6 : DAILY)

export function session(evs: readonly Ev[], today: string, daily = DAILY): { cards: CardS[]; done: number } {
  const done = live(evs).filter((e) => e.kind === 'review' && e.data.due && e.day === today).length
  // writing waits for the pad, as nothing could judge it
  const open = [...replay(evs, today).values()].filter((c) => c.skill !== 'write')
  return { cards: due(open, today, { cap: Math.max(0, daily - done) }).list, done }
}
