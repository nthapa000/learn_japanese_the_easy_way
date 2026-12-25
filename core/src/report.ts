// what a finished mock says. The real exam scales its scores in its own way, so this is an estimate
import type { Quest, Word } from '@n5/content'
import { examSteps } from './exam.ts'
import { PAPERS, type Sit } from './paper.ts'

// the same questions in the same order as the sitting showed them
export const paperSteps = (qs: readonly Quest[], id: string, k: number, n: number) =>
  examSteps(
    qs.filter((q) => q.paper === PAPERS[n]?.name),
    `${id}:${k}`,
  )

const SECTIONS = [
  { name: 'Language knowledge and reading', papers: [0, 1], max: 120, min: 38 },
  { name: 'Listening', papers: [2], max: 60, min: 19 },
] as const
const PASS = 80
// a tenth of the maximum either side of a mark counts as close
const NEAR = 0.1

export type Standing = 'pass' | 'close' | 'no'

export function standing(lang: number, ear: number): Standing {
  const marks = [
    [lang, SECTIONS[0].min, SECTIONS[0].max],
    [ear, SECTIONS[1].min, SECTIONS[1].max],
    [lang + ear, PASS, SECTIONS[0].max + SECTIONS[1].max],
  ] as const
  if (marks.every(([got, need, max]) => got >= need + max * NEAR)) return 'pass'
  return marks.some(([got, need, max]) => got < need - max * NEAR) ? 'no' : 'close'
}

export interface Wrong {
  id: string
  paper: string
  n: number // its number in that paper
  line: string
  full?: string // a star sentence once its pieces are in place
  script: string[]
  passage?: string
  notice?: { title: string; rows: string[][] }
  yours?: string | undefined
  answer: string
  why: string
  word?: string // what a word question was testing
}

const text = (t?: { text: string; markup?: string | undefined }) => t?.markup ?? t?.text ?? ''

// the word a vocabulary question turns on: the marked one, or the way it is written
function tested(q: Quest) {
  if (q.type === 'choose_word') return q.options?.[0]?.text
  if (q.type !== 'choose_reading' && q.type !== 'choose_meaning') return
  return /【(.+?)】|\[(.+?)\]/
    .exec(q.prompt?.text ?? '')
    ?.slice(1)
    .find(Boolean)
}

// what was on the page: a star sentence keeps its blanks, a text gap its number
function asked(q: Quest) {
  if (q.type === 'find_the_star') {
    const blanks = [1, 2, 3, 4].map((i) => (i === q.star_position ? '★' : '(   )'))
    return [text(q.lead), ...blanks, text(q.tail)].join(' ')
  }
  return text(q.prompt ?? q.picture) || (q.gap ? `Blank (${q.gap})` : '')
}

export function report(qs: readonly Quest[], sit: Sit, id: string) {
  const byId = new Map(qs.map((q) => [q.id, q]))
  const wrong: Wrong[] = []
  const counts = PAPERS.map((paper, p) => {
    if (sit.one !== undefined && p !== sit.one) return { right: 0, of: 0 }
    const steps = paperSteps(qs, id, sit.k, p)
    let right = 0
    for (const [i, s] of steps.entries()) {
      if (s.t !== 'pick' && s.t !== 'part' && s.t !== 'star') continue
      const got = sit.ans[s.id]
      if (got === s.ans) {
        right++
        continue
      }
      const q = byId.get(s.id)!
      const say = (at: number) => {
        const o = s.opts[at]!
        return typeof o === 'string' ? o : (o.m ?? o.en ?? '')
      }
      const word = tested(q)
      wrong.push({
        id: s.id,
        paper: paper.name,
        n: i + 1,
        line: asked(q),
        script: [...(q.setting ? [q.setting] : []), ...(q.script ?? [])].map(text),
        ...(s.t === 'star' && { full: s.show }),
        yours: got === undefined ? undefined : say(got),
        answer: say(s.ans),
        why: q.why,
        ...(word && { word }),
        ...(q.passage && { passage: text(q.passage) }),
        ...(q.notice && { notice: { title: text(q.notice.title), rows: q.notice.rows.map((r) => r.map(text)) } }),
      })
    }
    return { right, of: steps.length }
  })
  const sections = SECTIONS.map(({ name, papers, max, min }) => {
    const right = papers.reduce<number>((n, p) => n + counts[p]!.right, 0)
    const of = papers.reduce<number>((n, p) => n + counts[p]!.of, 0)
    return { name, right, of, max, min, score: of ? Math.round((right / of) * max) : 0 }
  })
  const [lang, ear] = sections as [(typeof sections)[0], (typeof sections)[0]]
  // one paper on its own has no pass mark, only a count
  const one = sit.one === undefined ? undefined : { name: PAPERS[sit.one]!.name, ...counts[sit.one]! }
  return { sections, total: lang.score + ear.score, pass: PASS, verdict: standing(lang.score, ear.score), one, wrong }
}

// course words to bring back in reviews, each with its unit, which is how reviews find them
export function weak(wrong: readonly Wrong[], words: readonly Word[]) {
  const found = wrong.flatMap((m) => {
    const t = m.word
    const w = t && (words.find((x) => x.w === t || x.h === t) ?? words.find((x) => x.k === t))
    return w ? [w] : []
  })
  return [...new Set(found)].map((w) => ({ item: w.id, u: w.u }))
}
