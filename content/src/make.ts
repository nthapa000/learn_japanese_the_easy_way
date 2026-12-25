import { createHash } from 'node:crypto'
import { existsSync, readFileSync } from 'node:fs'
import { join } from 'node:path'
import type { z } from 'zod'
import * as S from './shapes.ts'
import type { ExamFile, Gram, IndexFile, Talk, TillFile, UnitFile, UseTask, Word } from './types.ts'

export interface Made {
  index: IndexFile
  files: Record<string, string>
}

export function read<T extends z.ZodType>(root: string, file: string, shape: T): z.infer<T> {
  const r = shape.safeParse(JSON.parse(readFileSync(join(root, file), 'utf8')))
  if (r.success) return r.data
  const i = r.error.issues[0]!
  throw new Error(`${file} at ${i.path.join('.')}: ${i.message}`)
}

export function load(root: string) {
  const p = (n: string) => `pack/json/${n}.json`
  return {
    units: read(root, p('units'), S.Unit.array().length(36)),
    lessons: read(root, p('lessons'), S.Lesson.array()),
    kana: read(root, p('kana'), S.Kana.array()),
    vocab: read(root, p('vocab'), S.Vocab.array()),
    kanji: read(root, p('kanji'), S.Kanji.array()),
    grammar: read(root, p('grammar'), S.Grammar.array()),
    sentences: read(root, p('sentences'), S.Sentence.array()),
    dialogues: read(root, p('dialogues'), S.Dialogue.array()),
    scenes: read(root, p('conversations'), S.Scene.array()),
    minis: read(root, p('mini_scenes'), S.Scene.array().length(8)),
    exams: read(root, p('mock_exams'), S.Exams).sets,
    use: read(root, 'use.json', S.Use).tasks,
    rules: read(root, p('kana_rules'), S.Rules),
    counters: read(root, p('counters'), S.Counters),
    numbers: read(root, p('numbers_dates'), S.Numbers),
    forms: read(root, p('conjugations'), S.Forms),
    strokes: read(root, p('strokes'), S.Strokes),
    bridge: read(root, 'hindi_bridge.json', S.Bridge).items,
    twins: read(root, 'twins.json', S.Twins).pairs,
    fair: read(root, 'fair.json', S.Twins).pairs,
    easy: read(root, 'survival.json', S.Survival).scenes,
    cast: JSON.parse(readFileSync(join(root, 'cast.json'), 'utf8')) as Record<string, string>,
    hindi: existsSync(join(root, 'hindi.json')) ? read(root, 'hindi.json', S.Hindi) : {},
  }
}
export type Pack = ReturnType<typeof load>

export function make(d: Pack): Made {
  // Hindi is used only while its English is still the same line
  const hi = (id: string, en: string) => {
    const h = d.hindi[id]
    return h && h.en === en ? { hi: h.hi } : {}
  }
  // other lines that would answer this one too, so are never offered as a wrong reply
  const fairTo = (id: string) => {
    const f = d.fair.flatMap(([a, b]) => (a === id ? [b] : []))
    return f.length ? { fair: f } : {}
  }
  const twinsOf = (id: string) => d.twins.flatMap(([a, b]) => (a === id ? [b] : b === id ? [a] : []))
  const words: Word[] = d.vocab.map((v) => ({
    ...(twinsOf(v.id).length && { twin: twinsOf(v.id) }),
    id: v.id,
    u: v.unit,
    // no kanji is taught in the first eight units
    w: v.unit <= 8 ? v.kana : v.display,
    k: v.kana,
    // so a word written in kana can still be found by its kanji
    ...(v.word !== (v.unit <= 8 ? v.kana : v.display) && { h: v.word }),
    en: v.meaning,
    ...hi(v.id, v.meaning),
    pos: v.pos,
    ...(v.verb_group && { vg: v.verb_group }),
    ...(v.pitch && { pitch: v.pitch }),
    same: v.same_gloss_ids,
  }))
  const gram: Gram[] = d.grammar.map((g) => {
    const b = d.bridge.find((x) => x.grammar_id === g.id)
    return {
      id: g.id,
      u: g.unit,
      pat: g.pattern,
      en: g.meaning,
      form: g.form,
      tip: g.tip,
      border: g.level === 'border',
      sents: g.sentence_ids,
      refs: g.references,
      ...(b && { hi: { ja: b.ja, hi: b.hi, same: b.match === 'same', note: b.note } }),
    }
  })
  const scene = (c: Pack['scenes'][number]): Talk => ({
    id: c.id,
    title: c.title,
    place: c.place,
    can: c.can_do,
    field: c.field,
    from: c.open_from_unit,
    me: c.learner_role,
    roles: c.roles.map((r) => ({ ...r, f: d.cast[r.ja] === 'f' })),
    lines: c.lines.map((l, i) => ({
      id: `${c.id}-${i + 1}`,
      who: l.who,
      m: l.markup,
      en: l.en,
      ...hi(`${c.id}-${i + 1}`, l.en),
      ...fairTo(`${c.id}-${i + 1}`),
    })),
    q: {
      m: c.question.markup,
      ...(c.question.en && { en: c.question.en }),
      opts: c.question.options.map((o) => o.markup),
    },
    phrases: c.phrases.map((p, i) => ({
      id: `${c.id}-p${i + 1}`,
      m: p.markup,
      en: p.en,
      ...hi(`${c.id}-p${i + 1}`, p.en),
      ...(p.note && { note: p.note }),
    })),
    tip: c.tip,
    ...(c.change_the_scene && { change: c.change_the_scene }),
    words: c.new_words.map((w, i) => ({ id: `${c.id}-w${i + 1}`, m: w.markup, en: w.en })),
    goals: c.goal_references.map((g) => ({ can: g.can_do, source: g.source, where: g.where, url: g.url })),
    gram: c.grammar_ids.flatMap((id) => {
      const g = gram.find((x) => x.id === id)
      return g ? [{ pat: g.pat, en: g.en, refs: g.refs }] : []
    }),
  })
  // a dialogue is a short scene: the learner plays B
  const talk = (n: number, id: string | null): Talk | null => {
    const mini = d.minis.find((m) => m.open_from_unit === n)
    if (mini) return scene(mini)
    const x = d.dialogues.find((q) => q.id === id)
    if (!x) return null
    const u = d.units[n - 1]!
    const right = x.options_markup[x.answer_index]!
    return {
      id: x.id,
      title: u.title,
      place: 'Short talk',
      can: u.can_do,
      field: 'unit',
      from: n,
      me: 'B',
      roles: [
        { ja: 'A', en: 'A', f: false },
        { ja: 'B', en: 'You', f: true },
      ],
      lines: x.lines.map((l, i) => ({
        id: `${x.id}-${i + 1}`,
        who: l.who,
        m: l.markup,
        en: l.en,
        ...hi(`${x.id}-${i + 1}`, l.en),
        ...fairTo(`${x.id}-${i + 1}`),
      })),
      q: { m: x.question_markup, opts: [right, ...x.options_markup.filter((o) => o !== right)] },
      phrases: [],
      tip: '',
      words: [],
    }
  }
  // a task may use only words and sentences taught by its unit
  const use = (n: number): UseTask | null => {
    const t = d.use.find((x) => x.u === n)
    if (!t) return null
    const lines = t.lines.map((id) => {
      const w = words.find((x) => x.id === id && x.u <= n)
      if (w) return { id, m: w.w === w.k ? w.w : `{${w.w}|${w.k}}`, en: w.en, ...(w.hi && { hi: w.hi }) }
      const s = d.sentences.find((x) => x.id === id)
      const g = s && gram.find((x) => x.id === s.grammar_id)
      if (!s || !g || g.u > n) throw new Error(`use.json unit ${n}: ${id} is not taught by then`)
      return { id, m: s.markup, en: s.en, ...hi(s.id, s.en) }
    })
    for (const [q, at] of t.asks) if (!lines[at]) throw new Error(`use.json unit ${n}: no line for "${q}"`)
    // shown in a mixed order, the same on every build, and one where the answers do not run down the screen
    let shown = lines
    let asks = t.asks
    for (let salt = 0; salt < 20; salt++) {
      const mix = (id: string) => createHash('sha256').update(`${n}:${salt}:${id}`).digest('hex')
      shown = [...lines].sort((a, b) => mix(a.id).localeCompare(mix(b.id)))
      asks = t.asks.map(([q, at]): [string, number] => [q, shown.indexOf(lines[at]!)])
      if (!asks.every(([, at], i) => at === asks[0]![1] + i)) break
    }
    return { title: t.title, lines: shown, asks }
  }
  // the pack's lessons, and the task as one more row at the end of its unit
  const lessonsOf = (n: number) => {
    const own = d.lessons.filter((l) => l.unit === n)
    if (!d.use.some((t) => t.u === n)) return own
    return [
      ...own,
      {
        // numbered like any lesson: the unit is read out of the id all over the app
        id: `u${String(n).padStart(2, '0')}l${String(own.length + 1).padStart(2, '0')}`,
        unit: n,
        n: own.length + 1,
        kind: 'use' as const,
        title: `${d.units[n - 1]!.title}: use it`,
        kana: [],
        vocab_ids: [],
        kanji: [],
        grammar_ids: [],
      },
    ]
  }
  const out: Record<string, string> = {}
  const files: Record<string, string> = {}
  const put = (name: string, data: unknown) => {
    const s = JSON.stringify(data)
    const f = `${name}.${createHash('sha256').update(s).digest('hex').slice(0, 10)}.json`
    out[f] = s
    files[name] = f
  }
  for (const u of d.units) {
    const chars = [...u.kana, ...u.kanji]
    const file: UnitFile = {
      n: u.unit,
      world: u.world,
      title: u.title,
      can: u.can_do,
      kana: d.kana
        .filter((k) => u.kana.includes(k.char))
        .map((k) => ({
          id: k.id,
          ch: k.char,
          ro: k.romaji,
          script: k.script,
          kind: k.kind,
          hint: k.hint,
          like: k.look_alikes,
          same: k.same_sound,
        })),
      words: words.filter((w) => u.vocab_ids.includes(w.id)),
      kanji: d.kanji
        .filter((k) => u.kanji.includes(k.char))
        .map((k) => ({ id: k.id, ch: k.char, en: k.meanings, on: k.on, kun: k.kun, hint: k.hint, ex: k.examples })),
      gram: gram.filter((g) => u.grammar_ids.includes(g.id)),
      sents: d.sentences
        .filter((s) => u.grammar_ids.includes(s.grammar_id))
        .map((s) => ({ id: s.id, m: s.markup, en: s.en, ...hi(s.id, s.en), g: s.grammar_id, words: s.vocab_ids })),
      lessons: lessonsOf(u.unit).map((l) => ({
        id: l.id,
        u: l.unit,
        n: l.n,
        kind: l.kind,
        title: l.title,
        kana: l.kana,
        words: l.vocab_ids,
        kanji: l.kanji,
        gram: l.grammar_ids,
      })),
      talk: talk(u.unit, u.dialogue_id),
      use: use(u.unit),
      strokes: Object.fromEntries(chars.flatMap((c) => (d.strokes[c] ? [[c, d.strokes[c]!]] : []))),
      forms: d.forms
        .filter((f) => u.vocab_ids.includes(f.vocab_id))
        .map((f) => ({
          id: f.vocab_id,
          w: f.word,
          k: f.kana,
          type: f.type,
          h: d.vocab.find((v) => v.id === f.vocab_id)!.word,
          alt: [f.forms['negative_alt'], f.kana_forms['negative_alt']].flatMap((x) => (Array.isArray(x) ? x : [])),
          f: Object.fromEntries(
            Object.entries(f.forms).flatMap(([k, v]) => {
              const r = f.kana_forms[k]
              // lists of other spellings stay in the pack, the app asks for the main form
              return typeof v === 'string' && typeof r === 'string' ? [[k, [v, r] as [string, string]]] : []
            }),
          ),
        })),
    }
    put(`unit-${u.unit}`, file)
  }
  put('words', words)
  put('grammar', gram)
  put('rules', d.rules)
  const { hundreds, thousands } = d.numbers
  put('counters', { counters: d.counters, hundreds, thousands } satisfies TillFile)
  for (const c of d.scenes) put(c.id, scene(c))
  for (const e of d.exams) put(e.id, { id: e.id, title: e.title, qs: e.questions } satisfies ExamFile)
  const index: IndexFile = {
    v: createHash('sha256').update(Object.values(files).join()).digest('hex').slice(0, 10),
    hindi: Object.keys(d.hindi).length > 0,
    units: d.units.map((u) => ({
      n: u.unit,
      world: u.world,
      title: u.title,
      can: u.can_do,
      lessons: lessonsOf(u.unit).map((l) => ({ id: l.id, n: l.n, kind: l.kind, title: l.title })),
      size: [u.kana.length, u.vocab_ids.length, u.kanji.length, u.grammar_ids.length],
    })),
    scenes: d.scenes.map((c) => ({
      id: c.id,
      title: c.title,
      place: c.place,
      can: c.can_do,
      field: c.field,
      from: c.open_from_unit,
      ...(d.easy.includes(c.id) && { easy: true as const }),
    })),
    exams: d.exams.map((e) => ({ id: e.id, title: e.title })),
    files,
  }
  return { index, files: out }
}
