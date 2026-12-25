// one sitting of a mock exam. It is saved after every step, as a phone may close the page
export const PAPERS = [
  { name: 'Vocabulary', min: 20 },
  { name: 'Grammar and Reading', min: 40 },
  { name: 'Listening', min: 30 },
] as const

const EAR = 2

export interface Sit {
  k: number // when it was made, so that another sitting shuffles afresh
  n: number // the paper in hand, 3 once all are in
  one?: number // set when a single paper is sat
  end: number // when its time is up, 0 while resting
  at: number
  ans: Record<string, number>
  flags: string[]
  heard: string[]
}

export const newSit = (k: number, one?: number): Sit => ({
  k,
  n: one ?? 0,
  ...(one !== undefined && { one }),
  end: 0,
  at: 0,
  ans: {},
  flags: [],
  heard: [],
})
export const over = (s: Sit) => s.n >= (s.one === undefined ? PAPERS.length : s.one + 1)

export const begin = (s: Sit, now: number): Sit =>
  over(s) || s.end ? s : { ...s, end: now + PAPERS[s.n]!.min * 60_000, at: 0 }

export const hand = (s: Sit): Sit => (over(s) ? s : { ...s, n: s.n + 1, end: 0, at: 0, flags: [] })

// time runs on while the page is shut, as it would in the hall
export const late = (s: Sit, now: number): Sit => (s.end && now >= s.end ? hand(s) : s)

export function answer(s: Sit, id: string, i: number, now: number): Sit {
  const t = late(s, now)
  return t === s && s.end ? { ...s, ans: { ...s.ans, [id]: i } } : t
}

export const flag = (s: Sit, id: string): Sit => ({
  ...s,
  flags: s.flags.includes(id) ? s.flags.filter((x) => x !== id) : [...s.flags, id],
})

// the listening paper does not turn back
export const go = (s: Sit, at: number): Sit => (s.n === EAR && at < s.at ? s : { ...s, at })

export const hear = (s: Sit, id: string): Sit => (s.heard.includes(id) ? s : { ...s, heard: [...s.heard, id] })
