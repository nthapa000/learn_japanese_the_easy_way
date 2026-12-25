import { z } from 'zod'

// one shape per file in content/pack/json. A broken field stops the build
const id = z.string().min(1)
const mk = z.string().min(1)
const ref = z.object({ source: z.string(), where: z.string(), url: z.string() })
const kanaOnly = z.string().regex(/^[^一-龥々]*$/, 'a reading may not hold kanji')

export const Unit = z.object({
  unit: z.number().int().min(1).max(36),
  world: z.string(),
  title: z.string(),
  can_do: z.string(),
  game: z.string(),
  kana: z.array(z.string()),
  vocab_ids: z.array(id),
  kanji: z.array(z.string()),
  grammar_ids: z.array(id),
  dialogue_id: id.nullable(),
  lesson_ids: z.array(id),
})
export const Lesson = z.object({
  id,
  unit: z.number(),
  n: z.number(),
  kind: z.enum(['new', 'story', 'check', 'exam']),
  title: z.string(),
  kana: z.array(z.string()),
  vocab_ids: z.array(id),
  kanji: z.array(z.string()),
  grammar_ids: z.array(id),
})
export const Use = z.object({
  tasks: z.array(
    z.object({
      u: z.number(),
      title: z.string(),
      lines: z.array(id).min(3),
      asks: z.array(z.tuple([z.string(), z.number().int().nonnegative()])).min(3),
    }),
  ),
})
export const Kana = z.object({
  id,
  char: z.string(),
  romaji: z.string(),
  script: z.enum(['hiragana', 'katakana']),
  kind: z.string(),
  unit: z.number(),
  hint: z.string(),
  look_alikes: z.array(z.string()),
  same_sound: z.array(z.string()),
})
export const Vocab = z.object({
  id,
  word: z.string(),
  display: z.string(),
  kana: kanaOnly,
  meaning: z.string().min(1),
  pos: z.string(),
  verb_group: z.string(),
  unit: z.number(),
  theme: z.string(),
  pitch: z.string(),
  same_gloss_ids: z.array(id),
})
export const Kanji = z.object({
  id,
  char: z.string().length(1),
  unit: z.number(),
  meanings: z.array(z.string()).min(1),
  on: z.array(z.string()),
  kun: z.array(z.string()),
  hint: z.string(),
  list: z.string(),
  examples: z.array(z.string()),
})
export const Grammar = z.object({
  unit: z.number(),
  id,
  pattern: z.string(),
  meaning: z.string(),
  form: z.string(),
  tip: z.string(),
  level: z.enum(['core', 'border']),
  sentence_ids: z.array(id).min(1),
  references: z.array(ref).min(1),
})
export const Sentence = z.object({
  id,
  unit: z.number(),
  markup: mk,
  spaced_kana: kanaOnly,
  en: z.string().min(1),
  vocab_ids: z.array(id),
  grammar_id: id,
})
const Line = z.object({ who: z.string(), markup: mk, kana: kanaOnly, en: z.string().min(1) })
export const Dialogue = z.object({
  id,
  unit: z.number(),
  lines: z.array(Line).min(2),
  question_markup: mk,
  options_markup: z.array(mk).length(3),
  answer_index: z.number().int().min(0).max(2),
})
const Ja = z.object({ markup: mk })
export const Scene = z.object({
  id,
  field: z.string(),
  title: z.string(),
  place: z.string(),
  can_do: z.string(),
  open_from_unit: z.number(),
  learner_role: z.string(),
  roles: z.array(z.object({ ja: z.string(), en: z.string() })).min(2),
  lines: z.array(Line).min(2),
  phrases: z.array(z.object({ markup: mk, en: z.string(), note: z.string().optional() })).min(1),
  question: z.object({
    markup: mk,
    en: z.string().optional(),
    options: z.array(Ja).length(3),
    answer_index: z.literal(0),
  }),
  change_the_scene: z.string().optional(),
  tip: z.string(),
  grammar_ids: z.array(id).default([]),
  goal_references: z
    .array(z.object({ can_do: z.string(), source: z.string(), where: z.string(), url: z.string() }))
    .default([]),
  new_words: z.array(z.object({ markup: mk, en: z.string() })).default([]),
})
const Txt = z.object({ text: z.string(), markup: z.string().optional(), kana: z.string().optional() })
export const Question = z.object({
  id,
  paper: z.enum(['Vocabulary', 'Grammar and Reading', 'Listening']),
  part: z.string(),
  type: z.string(),
  why: z.string().min(1),
  prompt: Txt.optional(),
  options: z.array(Txt).min(3).max(4).optional(),
  answer_index: z.literal(0).optional(),
  lead: Txt.optional(),
  chunks: z.array(Txt).length(4).optional(),
  tail: Txt.optional(),
  answer_chunk: z.number().optional(),
  star_position: z.number().int().min(1).max(4).optional(),
  order: z.array(z.number().int().min(0).max(3)).length(4).optional(),
  passage: Txt.optional(),
  passage_id: z.string().optional(),
  gap: z.number().optional(),
  notice: z.object({ title: Txt, rows: z.array(z.array(Txt)) }).optional(),
  setting: Txt.optional(),
  script: z.array(Txt.extend({ who: z.enum(['man', 'woman']) })).optional(),
  picture: Txt.optional(),
})
export const Exams = z.object({
  sets: z.array(z.object({ id, title: z.string(), questions: z.array(Question).length(67) })).length(3),
})
// scenes a newcomer needs before their unit
export const Survival = z.object({ scenes: z.array(id).length(6) })
export const Twins = z.object({ pairs: z.array(z.tuple([z.string(), z.string()])) })
export const Bridge = z.object({
  items: z.array(
    z.object({
      grammar_id: id,
      ja: z.string(),
      hi: z.string(),
      match: z.enum(['same', 'different']),
      note: z.string(),
      example: z.object({ markup: mk, hi: z.string(), en: z.string() }),
    }),
  ),
})
export const Rules = z.object({
  rules: z.array(z.object({ id, title: z.string(), rule: z.string(), pairs: z.array(z.array(z.string()).length(4)) })),
  look_alike_sets: z.array(z.array(z.string())),
})
// readings from 1 up, for the konbini game
export const Counters = z.array(
  z.object({
    counter: z.string(),
    kana: kanaOnly,
    counts: z.string(),
    readings: z.array(z.string()).min(10),
    irregular: z.array(z.number()),
  }),
)
export const Numbers = z.object({
  hundreds: z.record(z.string(), kanaOnly),
  thousands: z.record(z.string(), kanaOnly),
})
// some verbs have no wish form, such as to rain, so a form may be empty
export const Forms = z.array(
  z.object({
    vocab_id: id,
    word: z.string(),
    kana: z.string(),
    type: z.string(),
    forms: z.record(z.string(), z.union([z.string(), z.array(z.string())]).nullable()),
    kana_forms: z.record(z.string(), z.union([z.string(), z.array(z.string())]).nullable()),
  }),
)
export const Strokes = z.record(z.string(), z.array(z.string()).min(1))
export const Hindi = z.record(z.string(), z.object({ en: z.string(), hi: z.string().min(1) }))
