import type { Pack } from './make.ts'

// checks that a shape cannot express. Returns every problem found
export function problems(d: Pack): string[] {
  const bad: string[] = []
  const need = (ok: unknown, why: string) => void (ok || bad.push(why))
  const words = new Map(d.vocab.map((v) => [v.id, v]))
  const gram = new Set(d.grammar.map((g) => g.id))
  const sents = new Set(d.sentences.map((s) => s.id))
  for (const [name, list] of [
    ['word', d.vocab],
    ['grammar', d.grammar],
    ['sentence', d.sentences],
    ['lesson', d.lessons],
  ] as const)
    need(new Set(list.map((x) => x.id)).size === list.length, `${name}: id used twice`)
  // a lesson may only teach what its own unit holds, or the app cannot build it
  for (const l of d.lessons) {
    const u = d.units.find((x) => x.unit === l.unit)
    for (const i of l.vocab_ids) {
      need(words.has(i), `lesson ${l.id}: no word ${i}`)
      need(u?.vocab_ids.includes(i), `lesson ${l.id}: word ${i} is not in its unit`)
    }
    for (const g of l.grammar_ids) need(u?.grammar_ids.includes(g), `lesson ${l.id}: grammar ${g} is not in its unit`)
    for (const k of l.kanji) need(u?.kanji.includes(k), `lesson ${l.id}: kanji ${k} is not in its unit`)
    for (const k of l.kana) need(u?.kana.includes(k), `lesson ${l.id}: sign ${k} is not in its unit`)
  }
  for (const u of d.units) {
    for (const i of u.vocab_ids)
      need(words.get(i)?.unit === u.unit, `unit ${u.unit}: word ${i} is missing or in another unit`)
    for (const g of u.grammar_ids) need(gram.has(g), `unit ${u.unit}: no grammar point ${g}`)
  }
  for (const g of d.grammar) for (const s of g.sentence_ids) need(sents.has(s), `grammar ${g.id}: no sentence ${s}`)
  // each new item is taught once, in one lesson
  const once = (name: string, got: string[], want: string[]) => {
    need(new Set(got).size === got.length, `${name}: taught twice`)
    need(
      want.every((w) => got.includes(w)),
      `${name}: never taught`,
    )
  }
  once(
    'words',
    d.lessons.flatMap((l) => l.vocab_ids),
    [...words.keys()],
  )
  once(
    'grammar',
    d.lessons.flatMap((l) => l.grammar_ids),
    [...gram],
  )
  once(
    'kanji',
    d.lessons.flatMap((l) => l.kanji),
    d.kanji.map((k) => k.char),
  )
  // equal meanings must know about each other, or both could be offered as answers
  const by = new Map<string, string[]>()
  for (const v of d.vocab) by.set(v.meaning, [...(by.get(v.meaning) ?? []), v.id])
  for (const [m, ids] of by)
    for (const a of ids)
      for (const b of ids)
        if (a !== b) need(words.get(a)!.same_gloss_ids.includes(b), `"${m}": ${a} does not list ${b}`)
  for (const c of [...d.scenes, ...d.minis]) {
    need(
      c.lines.some((l) => l.who === c.learner_role),
      `${c.id}: the learner has no line`,
    )
    for (const r of c.roles) need(d.cast[r.ja], `${c.id}: ${r.ja} is not in cast.json`)
  }
  for (const e of d.exams)
    for (const q of e.questions) {
      const o = (q.options ?? q.chunks ?? []).map((x) => x.text)
      need(o.length >= 3 && new Set(o).size === o.length, `${q.id}: options repeat or are missing`)
    }
  return bad
}
