// the exam's written questions, turned into the app's own exercises
import type { Quest } from '@n5/content'
import { starSteps } from './forms.ts'
import type { Ask } from './lesson.ts'
import { mix, seeded } from './rnd.ts'

// each exam lesson practises one part of the practice paper
export const EXAM_ROWS: Readonly<Record<string, readonly string[]>> = {
  u33l01: ['Kanji reading'],
  u33l02: ['Orthography'],
  u33l03: ['Contextually-defined expressions'],
  u33l04: ['Paraphrases'],
  u34l01: ['Sentential grammar 1 (form)'],
  u34l02: ['Sentential grammar 2 (composition)'],
  u34l03: ['Text grammar'],
  u34l04: ['Short passages', 'Mid-size passages'],
  u34l05: ['Information retrieval'],
}

const BLANK = '(   )'
const ASK: Record<string, string> = {
  choose_reading: 'How is the marked word read?',
  choose_word: 'How is the marked word written?',
  choose_meaning: 'Which means the same?',
}
const text = (t?: { text: string; markup?: string | undefined }) => t?.markup ?? t?.text ?? ''

const table = (n: NonNullable<Quest['notice']>) => ({
  title: text(n.title),
  rows: n.rows.map((r) => r.map(text)),
})

// listening has other types, so it is left out here
export function examSteps(qs: readonly Quest[], seed: string): Ask[] {
  const stars = new Map(starSteps(qs, seed).map((s) => [s.id, s]))
  return qs.flatMap((q): Ask[] => {
    const star = stars.get(q.id)
    if (star) return [{ ...star, q: { gap: true } }]
    const reads = q.type === 'short_passage' || q.type === 'read_notice'
    if (!reads && !ASK[q.type] && q.type !== 'particle_slot') return []
    // its own draw, so one part alone and the whole paper need not agree
    const r = seeded(`${seed}:${q.id}`)
    const all = q.options!.map(text)
    const opts = mix(all, r)
    // the pack stores the right one first
    const ans = opts.indexOf(all[0]!)
    // a question is scored, but is not a thing to review
    const base = { id: q.id, item: q.id, skill: 'read', recall: false, once: true, why: q.why } as const
    const line = text(q.prompt)
    const [before, after] = line.split(BLANK)
    if (after !== undefined)
      return [
        {
          ...base,
          t: 'part',
          ask: 'What goes in the blank?',
          q: { gap: true },
          before: before!.trim(),
          after: after.trim(),
          opts,
          ans,
          show: line.replace(BLANK, all[0]!),
        },
      ]
    const passage = text(q.passage)
    return [
      {
        ...base,
        t: 'pick',
        ask: reads ? 'Answer the question' : passage ? `What goes in (${q.gap})?` : ASK[q.type]!,
        q: reads
          ? { ...(passage && { passage }), ...(q.notice && { notice: table(q.notice) }), m: line, gap: true }
          : passage
            ? { passage, gap: true }
            : { m: line, gap: true },
        opts: opts.map((m, i) => ({ id: `${q.id}-${i}`, m })),
        ans,
      },
    ]
  })
}
