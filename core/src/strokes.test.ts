import { resolve } from 'node:path'
import { describe, expect, it } from 'vitest'
import { load } from '../../content/src/make.ts'
import { judgeStroke, pointsOf, type Pt } from './strokes.ts'

const { strokes } = load(resolve(import.meta.dirname, '../../content'))
const of = (c: string) => strokes[c]!
const TEST = [...'あいうえおきさたぬはむめをアシツソン日三水']
// a hand is never exact
const shaky = (pts: Pt[]): Pt[] => pts.map(([x, y], i) => [x + (i % 3) * 1.5 - 1, y + (i % 2) * 2 - 1])

const moved = (pts: Pt[], to: Pt): Pt[] => pts.map(([x, y]) => [x - pts[0]![0] + to[0], y - pts[0]![1] + to[1]])

describe('stroke judge', () => {
  it('has twenty characters to try', () => expect(TEST.filter((c) => strokes[c])).toHaveLength(TEST.length))
  it('reads every path in the course', () => {
    for (const d of Object.values(strokes).flat()) {
      const pts = pointsOf(d)
      expect(pts.length, d).toBe(32)
      for (const n of pts.flat()) expect(n >= -2 && n <= 111, d).toBe(true)
    }
  })
  it('passes a good stroke', () => {
    for (const c of TEST)
      of(c).forEach((_, i) => expect(judgeStroke(shaky(pointsOf(of(c)[i]!)), of(c), i), `${c} ${i + 1}`).toBeNull())
  })
  it('passes a good stroke drawn with few or uneven points', () => {
    const pts = pointsOf(of('三')[0]!)
    expect(judgeStroke([pts[0]!, pts[2]!, pts[3]!, pts[16]!, pts[31]!], of('三'), 0)).toBeNull()
  })
  it('says which way to draw a reversed stroke', () => {
    for (const c of TEST)
      of(c).forEach((d, i) =>
        expect(judgeStroke(pointsOf(d).reverse(), of(c), i)?.say, `${c} ${i + 1}`).toMatch(/^Draw from /),
      )
    expect(judgeStroke(pointsOf(of('三')[0]!).reverse(), of('三'), 0)?.say).toBe('Draw from left to right')
  })
  it('names a stroke drawn out of turn', () => {
    expect(judgeStroke(pointsOf(of('三')[2]!), of('三'), 0)).toEqual({ why: 'order', say: 'This is stroke 3' })
    expect(judgeStroke(pointsOf(of('い')[1]!), of('い'), 0)?.say).toBe('This is stroke 2')
  })
  it('says where to start', () => {
    const low = pointsOf(of('三')[0]!).map(([x, y]) => [x, y + 26] as Pt)
    expect(
      judgeStroke(
        low.map(([x, y]) => [x + 30, y] as Pt),
        of('三'),
        0,
      )?.why,
    ).toBe('start')
    expect(
      judgeStroke(
        pointsOf(of('一')[0]!).map(([x, y]) => [x, y + 30] as Pt),
        of('一'),
        0,
      )?.say,
    ).toBe('Start higher')
  })
  it('rejects a stroke far too short, and a wrong shape', () => {
    const pts = pointsOf(of('三')[2]!)
    expect(judgeStroke(pts.slice(0, 10), of('三'), 2)?.say).toBe('Make it longer')
    const bent = pts.map(([x, y], i) => [x, y - Math.sin((i / 31) * Math.PI) * 30] as Pt)
    expect(judgeStroke(bent, of('三'), 2)?.why).toBe('shape')
    expect(judgeStroke([pts[0]!], of('三'), 2)?.say).toBe('Make it longer')
  })
  it('tells the short strokes of シ and ツ apart', () => {
    for (const [x, y] of [
      ['シ', 'ツ'],
      ['ツ', 'シ'],
    ] as const)
      for (const tol of [1, 1.3]) {
        // the first stroke of one, moved to where the other starts
        const pts = moved(pointsOf(of(x)[0]!), pointsOf(of(y)[0]!)[0]!)
        expect(judgeStroke(pts, of(y), 0, tol), `${x} as ${y}`).not.toBeNull()
      }
  })
  // their first strokes lean almost alike, and the second goes down in one and up in the other
  it('tells ソ and ン apart by the second stroke', () => {
    for (const [x, y] of [
      ['ソ', 'ン'],
      ['ン', 'ソ'],
    ] as const)
      expect(judgeStroke(pointsOf(of(x)[1]!), of(y), 1, 1.3), `${x} as ${y}`).not.toBeNull()
  })
  it('does not take a level line for a slanted dot', () => {
    const [from] = pointsOf(of('ソ')[0]!)
    const flat = Array.from({ length: 12 }, (_, i) => [from![0] + i * 2, from![1]] as Pt)
    expect(judgeStroke(flat, of('ソ'), 0)).not.toBeNull()
  })
  it('gives advice about a ring that can be followed', () => {
    const ring = pointsOf(of('ぱ').at(-1)!)
    expect(judgeStroke(ring, of('ぱ'), of('ぱ').length - 1)).toBeNull()
    expect(judgeStroke([...ring].reverse(), of('ぱ'), of('ぱ').length - 1)?.say).toBe('Go round the other way')
  })
  it('judges a ring by which way round it goes, wherever it is started', () => {
    const paths = of('ぱ')
    const i = paths.length - 1
    const m = pointsOf(paths[i]!).slice(0, -1)
    const cx = m.reduce((n, p) => n + p[0], 0) / m.length
    const cy = m.reduce((n, p) => n + p[1], 0) / m.length
    const r = m.reduce((n, p) => n + Math.hypot(p[0] - cx, p[1] - cy), 0) / m.length
    // the screen's y grows downwards, so a rising angle is clockwise
    const circle = (from: number, way: 1 | -1) =>
      Array.from({ length: 30 }, (_, k): Pt => {
        const a = ((from + (way * 360 * k) / 29) * Math.PI) / 180
        return [cx + r * Math.cos(a), cy + r * Math.sin(a)]
      })
    for (let from = 0; from < 360; from += 30)
      for (const tol of [1, 1.3]) {
        expect(judgeStroke(circle(from, 1), paths, i, tol), `clockwise from ${from}`).toBeNull()
        expect(judgeStroke(circle(from, -1), paths, i, tol)?.say, `back from ${from}`).toBe('Go round the other way')
      }
  })
  it('is stricter when asked', () => {
    const off = pointsOf(of('三')[2]!).map(([x, y]) => [x, y + 10] as Pt)
    expect(judgeStroke(off, of('三'), 2, 1.3)).toBeNull()
    expect(judgeStroke(off, of('三'), 2, 0.6)).not.toBeNull()
  })
})

describe('writing from memory', () => {
  // the done-when of W-19: the right strokes pass for every character there is
  it('accepts the model strokes of all 259 characters, with no help on screen', () => {
    expect(Object.keys(strokes)).toHaveLength(259)
    const bad: string[] = []
    for (const [c, paths] of Object.entries(strokes))
      paths.forEach((d, i) => judgeStroke(pointsOf(d), paths, i) && bad.push(`${c} ${i + 1}`))
    expect(bad).toEqual([])
  })
})
