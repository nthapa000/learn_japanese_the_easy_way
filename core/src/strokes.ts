// judges one drawn stroke against the stroke data, a 109 by 109 box
export type Pt = [number, number]
export interface Fault {
  why: 'start' | 'direction' | 'shape' | 'length' | 'order'
  say: string
}
const N = 32

const gap = (a: Pt, b: Pt) => Math.hypot(a[0] - b[0], a[1] - b[1])
const long = (p: readonly Pt[]) => p.reduce((n, q, i) => (i ? n + gap(p[i - 1]!, q) : 0), 0)

// N points, evenly spaced along the line
export function even(p: readonly Pt[]): Pt[] {
  const step = long(p) / (N - 1)
  const out: Pt[] = [p[0]!]
  let walked = 0
  for (let i = 1; i < p.length && out.length < N - 1; i++) {
    const a = p[i - 1]!
    const b = p[i]!
    const d = gap(a, b)
    while (step > 0 && walked + d >= step * out.length && out.length < N - 1) {
      const t = (step * out.length - walked) / d
      out.push([a[0] + (b[0] - a[0]) * t, a[1] + (b[1] - a[1]) * t])
    }
    walked += d
  }
  while (out.length < N) out.push(p.at(-1)!)
  return out
}

// a hand shakes, and shaking must not count as length
function steady(p: readonly Pt[]): Pt[] {
  const out: Pt[] = [p[0]!]
  for (const q of p) if (gap(q, out.at(-1)!) >= 4) out.push(q)
  if (p.length > 1) out.push(p.at(-1)!)
  return out
}

// the stroke data uses only move, cubic and smooth cubic
export function pointsOf(d: string): Pt[] {
  const out: Pt[] = []
  let at: Pt = [0, 0]
  let last: Pt = [0, 0] // second control point, for the smooth form
  for (const [, c, rest] of d.matchAll(/([MCcSs])([^MCcSs]*)/g)) {
    const n = (rest!.match(/-?(\d*\.)?\d+/g) ?? []).map(Number)
    if (c === 'M') {
      at = last = [n[0]!, n[1]!]
      out.push(at)
      continue
    }
    const smooth = c === 'S' || c === 's'
    for (let i = 0; i < n.length; i += smooth ? 4 : 6) {
      const base: Pt = c === 'c' || c === 's' ? at : [0, 0]
      const get = (k: number): Pt => [base[0] + n[i + k]!, base[1] + n[i + k + 1]!]
      const c1: Pt = smooth ? [2 * at[0] - last[0], 2 * at[1] - last[1]] : get(0)
      const c2 = get(smooth ? 0 : 2)
      const end = get(smooth ? 2 : 4)
      for (let s = 1; s <= 16; s++) {
        const t = s / 16
        const u = 1 - t
        const mix = (k: 0 | 1) => u * u * u * at[k] + 3 * u * u * t * c1[k] + 3 * u * t * t * c2[k] + t * t * t * end[k]
        out.push([mix(0), mix(1)])
      }
      at = end
      last = c2
    }
  }
  return even(out)
}

const apart = (a: readonly Pt[], b: readonly Pt[]) => a.reduce((n, p, i) => n + gap(p, b[i]!), 0) / a.length

function side(from: Pt, to: Pt): [string, string] {
  const dx = to[0] - from[0]
  const dy = to[1] - from[1]
  if (Math.abs(dx) > Math.abs(dy)) return dx > 0 ? ['left', 'right'] : ['right', 'left']
  return dy > 0 ? ['top', 'bottom'] : ['bottom', 'top']
}

function against(drawn: readonly Pt[], model: readonly Pt[], tol: number): Fault | null {
  const line = steady(drawn)
  const pts = even(line)
  const back = [...model].reverse()
  const off = apart(pts, model)
  const rev = apart(pts, back)
  const chord = gap(model[0]!, model.at(-1)!)
  // a ring ends where it starts, so it has no start, left or right to hold it to
  if (chord < 8 && long(model) > 12) return ringFault(drawn, model, tol)
  // checked first: a reversed stroke also starts in the wrong place
  if (rev < off * 0.7 && rev < 16 * tol) {
    const [a, b] = side(model[0]!, model.at(-1)!)
    return { why: 'direction', say: `Draw from ${a} to ${b}` }
  }
  if (gap(pts[0]!, model[0]!) > 18 * tol) {
    const dx = model[0]![0] - pts[0]![0]
    const dy = model[0]![1] - pts[0]![1]
    const to = Math.abs(dx) > Math.abs(dy) ? (dx > 0 ? 'further right' : 'further left') : dy > 0 ? 'lower' : 'higher'
    return { why: 'start', say: `Start ${to}` }
  }
  // before shape, so a short stroke is told it is short
  const share = long(line) / long(steady(model))
  if (share < 1 - 0.45 * tol || share > 1 + 0.6 * tol)
    return { why: 'length', say: share < 1 ? 'Make it longer' : 'Make it shorter' }
  // a short stroke fits the other limits at almost any slant, so the slant is held to account
  const tilted = chord < 35 && turn(pts, model) > 30 * Math.min(tol, 1)
  if (tilted || off > 9 * tol) return { why: 'shape', say: 'Follow the shape more closely' }
  return null
}

// degrees between the start-to-end lines of two strokes
function turn(a: readonly Pt[], b: readonly Pt[]) {
  const angle = (p: readonly Pt[]) => Math.atan2(p.at(-1)![1] - p[0]![1], p.at(-1)![0] - p[0]![0])
  const d = Math.abs(angle(a) - angle(b)) % (2 * Math.PI)
  return (Math.min(d, 2 * Math.PI - d) * 180) / Math.PI
}

// twice the area inside a line: the sign says which way round it goes
const round = (p: readonly Pt[]) =>
  p.reduce((n, a, i) => n + a[0] * p[(i + 1) % p.length]![1] - p[(i + 1) % p.length]![0] * a[1], 0)

// a ring may be started anywhere, so it is judged by place, size and which way it goes
function ringFault(drawn: readonly Pt[], model: readonly Pt[], tol: number): Fault | null {
  const line = steady(drawn)
  const share = long(line) / long(steady(model))
  if (share < 1 - 0.45 * tol || share > 1 + 0.6 * tol)
    return { why: 'length', say: share < 1 ? 'Make it longer' : 'Make it shorter' }
  const a = even(line)
  const mid = (p: readonly Pt[]): Pt => [
    p.reduce((n, q) => n + q[0], 0) / p.length,
    p.reduce((n, q) => n + q[1], 0) / p.length,
  ]
  if (gap(mid(a), mid(model)) > 14 * tol) return { why: 'start', say: 'Draw it where the ring belongs' }
  if (Math.abs(round(a)) < Math.abs(round(model)) * 0.35) return { why: 'shape', say: 'Make a round ring' }
  if (round(a) > 0 !== round(model) > 0) return { why: 'direction', say: 'Go round the other way' }
  return null
}

// stroke number i of a character. A tolerance above 1 is kinder
export function judgeStroke(drawn: readonly Pt[], paths: readonly string[], i: number, tol = 1): Fault | null {
  const fault = against(drawn, pointsOf(paths[i]!), tol)
  if (!fault) return null
  for (let j = i + 1; j < paths.length; j++)
    if (!against(drawn, pointsOf(paths[j]!), tol)) return { why: 'order', say: `This is stroke ${j + 1}` }
  return fault
}
