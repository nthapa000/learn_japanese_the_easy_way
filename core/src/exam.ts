// the exam's questions, turned into the app's own exercises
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
  // short talks first, to hear each slowly and then as it is
  u35l01: ['Utterance expressions', 'Quick response'],
  u35l02: ['Task-based comprehension'],
  u35l03: ['Comprehension of key points'],
  u35l04: ['Utterance expressions'],
  u35l05: ['Quick response'],
}

// the lessons that are sat in the exam player: one paper, a whole mock, or looking over one
export const EXAM_SITS: Readonly<Record<string, { set: string; paper?: number; look?: true }>> = {
  u33l05: { set: 'x0', paper: 0 },
  u34l06: { set: 'x0', paper: 1 },
  u35l06: { set: 'x0', paper: 2 },
  u36l01: { set: 'x1' },
  u36l02: { set: 'x1', look: true },
  u36l03: { set: 'x2' },
  u36l04: { set: 'x2', look: true },
}

const BLANK = '(   )'
const ASK: Record<string, string> = {
  choose_reading: 'How is the marked word read?',
  choose_word: 'How is the marked word written?',
  choose_meaning: 'Which means the same?',
}
const text = (t?: { text: string; markup?: string | undefined }) => t?.markup ?? t?.text ?? ''

// what is heard, what is on the page meanwhile, and what is asked in English
function talk(q: Quest) {
  const lines = (q.script ?? []).map((_, i) => `${q.id}-${i + 1}`)
  const end = `${q.id}-q`
  if (q.type === 'listen_for_task')
    return {
      ask: 'Listen, then answer',
      q: { m: text(q.prompt), heard: [`${q.id}-s`, end, ...lines, end], script: q.script!.map(text) },
    }
  if (q.type === 'picture_utterance') return { ask: 'What do you say?', q: { m: text(q.picture), heard: [end] } }
  // the line to reply to is only heard, so it is not on the page until the end
  if (q.type === 'dialogue_reply') return { ask: 'What is the reply?', q: { heard: [end], script: [text(q.prompt)] } }
}

const table = (n: NonNullable<Quest['notice']>) => ({
  title: text(n.title),
  rows: n.rows.map((r) => r.map(text)),
})

export function examSteps(qs: readonly Quest[], seed: string): Ask[] {
  const stars = new Map(starSteps(qs, seed).map((s) => [s.id, s]))
  return qs.flatMap((q): Ask[] => {
    const star = stars.get(q.id)
    if (star) return [{ ...star, q: { gap: true } }]
    const reads = q.type === 'short_passage' || q.type === 'read_notice'
    const heard = talk(q)
    if (!reads && !heard && !ASK[q.type] && q.type !== 'particle_slot') return []
    // its own draw, so one part alone and the whole paper need not agree
    const r = seeded(`${seed}:${q.id}`)
    const all = q.options!.map(text)
    const opts = mix(all, r)
    // the pack stores the right one first
    const ans = opts.indexOf(all[0]!)
    // a question is scored, but is not a thing to review
    const base = {
      id: q.id,
      item: q.id,
      skill: heard ? 'hear' : 'read',
      recall: false,
      once: true,
      why: q.why,
    } as const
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
    const picks = opts.map((m, i) => ({ id: `${q.id}-${i}`, m }))
    if (heard) {
      // in these two parts the choices are spoken too, in the order they stand
      const said = q.type === 'listen_for_task' ? [] : opts.map((m) => `${q.id}-o${all.indexOf(m) + 1}`)
      const asked = { ...heard.q, heard: [...heard.q.heard, ...said], gap: true as const }
      return [{ ...base, t: 'pick', ask: heard.ask, q: asked, opts: picks, ans }]
    }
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
        opts: picks,
        ans,
      },
    ]
  })
}
