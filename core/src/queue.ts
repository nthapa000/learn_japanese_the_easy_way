import { chance, type CardS } from './sched.ts'

export interface Due {
  list: CardS[]
  all: number // everything due, before the daily limit
  heavy: boolean // so many that reviews should come before a new lesson
}

const kindOf = (c: CardS) =>
  /^v\d/.test(c.item) ? 'word' : /^c_|^d\d/.test(c.item) ? 'line' : /^[hk]_/.test(c.item) ? 'sign' : 'grammar'

export function due(
  cards: Iterable<CardS>,
  day: string,
  o: { cap?: number; twins?: (item: string) => readonly string[] } = {},
): Due {
  const { cap = 60, twins = () => [] } = o
  const open = [...cards].filter((c) => c.due <= day)
  // weakest memory first, and a fixed order when two are equal
  const weak = open
    // a card never asked is not a weak memory, so it waits its turn
    .map((c) => ({ c, p: c.reps ? chance(c, day) : 1 }))
    .sort((a, b) => a.p - b.p || (a.c.key < b.c.key ? -1 : 1))
    .slice(0, cap)
    .map((x) => x.c)
  // then take turns between words, signs, grammar and lines
  const piles = new Map<string, CardS[]>()
  for (const c of weak) piles.set(kindOf(c), [...(piles.get(kindOf(c)) ?? []), c])
  const list: CardS[] = []
  const clash = (c: CardS) => list.slice(-5).some((x) => x.item === c.item || twins(c.item).includes(x.item))
  let left = weak.length
  while (left > 0) {
    let took = false
    for (const p of [...piles.values()].sort((a, b) => b.length - a.length)) {
      const i = p.findIndex((c) => !clash(c))
      if (i < 0) continue
      list.push(...p.splice(i, 1))
      left--
      took = true
    }
    // only twins are left: better close together than never asked
    if (took) continue
    for (const p of piles.values()) {
      const c = p.shift()
      if (!c) continue
      list.push(c)
      left--
    }
  }
  return { list, all: open.length, heavy: open.length > 100 }
}
