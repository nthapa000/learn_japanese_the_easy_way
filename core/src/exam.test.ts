import type { ExamFile, Quest } from '@n5/content'
import { load, make } from '../../content/src/make.ts'
import { existsSync } from 'node:fs'
import { resolve } from 'node:path'
import { describe, expect, it } from 'vitest'
import { EXAM_ROWS, examSteps } from './exam.ts'
import { home } from './home.ts'
import { plain } from './ja.ts'
import type { Ask } from './lesson.ts'
import { act, judge, results, start } from './player.ts'

const { index, files } = make(load(resolve(import.meta.dirname, '../../content')))
const sets = index.exams.map((e) => JSON.parse(files[index.files[e.id]!]!) as ExamFile)
const text = (t: { text: string; markup?: string | undefined }) => t.markup ?? t.text

// the right answer as the pack has it, so a shuffle that loses it is caught
const right = (q: Quest) => (q.chunks ? text(q.chunks[q.order![q.star_position! - 1]!]!) : text(q.options![0]!))
// the recording of each choice, in the order they stand on the screen
const spoken = (q: Quest, opts: readonly { m?: string }[]) =>
  opts.map((o) => `${q.id}-o${q.options!.map(text).indexOf(o.m!) + 1}`)
const shown = (s: Ask) => {
  if (s.t === 'pick') return s.opts.map((o) => o.m!)
  if (s.t === 'part' || s.t === 'star') return s.opts
  throw new Error(`${s.id} is a ${s.t}`)
}

describe('exam questions', () => {
  const all = sets.map((x) => ({ x, steps: examSteps(x.qs, x.id) }))

  it('loads all 201, in the exam order', () => {
    expect(all.flatMap((a) => a.steps)).toHaveLength(201)
    for (const { x, steps } of all) expect(steps.map((s) => s.id)).toEqual(x.qs.map((q) => q.id))
  })

  it('lets the robot player get every one right', () => {
    for (const { x, steps } of all) {
      let p = start(steps)
      while (p.phase !== 'done') {
        const s = p.steps[p.at] as Ask
        const q = x.qs.find((y) => y.id === s.id)!
        const a = shown(s).indexOf(right(q))
        expect(judge(s, a), s.id).toBe(true)
        p = act(act(p, 'ok'), 'next')
      }
      // scored, with no review card: a question is not a thing to remember
      expect(results(p, 'x')).toEqual([{ kind: 'lesson', item: 'x', data: { pass: true, right: 67, all: 67 } }])
    }
  })

  it('shuffles the options and the star pieces, the same way each time', () => {
    for (const { x, steps } of all) {
      const at = new Set(steps.map((s) => (s as { ans: number }).ans))
      expect(at.size, x.id).toBeGreaterThan(2)
      const stars = steps.filter((s) => s.t === 'star')
      expect(
        stars.some(
          (s) =>
            shown(s).join() !==
            x.qs
              .find((q) => q.id === s.id)!
              .chunks!.map(text)
              .join(),
        ),
      ).toBe(true)
      expect(examSteps(x.qs, x.id)).toEqual(steps)
    }
  })

  it('marks every question as the paper draws it, so no latin letters are added', () => {
    expect(all.flatMap((a) => a.steps).filter((s) => !('q' in s && s.q.gap))).toEqual([])
  })

  it('carries the reason, one for each gap of a text', () => {
    for (const { steps } of all) {
      expect(steps.every((s) => 'why' in s && s.why)).toBe(true)
    }
  })

  it('shows a blank as a blank, and the whole line afterwards', () => {
    const s = all[0]!.steps.find((x) => x.id === 'x0_22')!
    if (s.t !== 'part') throw new Error(s.t)
    expect([s.before, s.after]).toEqual(['わたしは まいあさ バス', ' 学校へ 行きます。'].map((t) => t.trim()))
    expect(plain(s.show)).toBe('わたしはまいあさバスで学校へ行きます。')
  })

  it('asks each reading question under its text or notice', () => {
    for (const { x, steps } of all) {
      const read = steps.slice(38, 43)
      expect(read).toHaveLength(5)
      for (const s of read) {
        const q = x.qs.find((y) => y.id === s.id)!
        if (s.t !== 'pick') throw new Error(s.t)
        expect(s.q.m).toBe(text(q.prompt!))
        if (q.passage) expect(s.q.passage).toBe(text(q.passage))
        else {
          expect(s.q.notice!.title).toBe(text(q.notice!.title))
          expect(s.q.notice!.rows).toEqual(q.notice!.rows.map((r) => r.map(text)))
        }
      }
    }
  })

  it('plays a talk as the paper does, and keeps its words until the end', () => {
    for (const { x, steps } of all) {
      for (const s of steps.slice(43)) {
        const q = x.qs.find((y) => y.id === s.id)!
        if (s.t !== 'pick') throw new Error(s.t)
        const lines = (q.script ?? []).map((_, i) => `${q.id}-${i + 1}`)
        if (q.type === 'listen_for_task') {
          expect(s.q.heard).toEqual([`${q.id}-s`, `${q.id}-q`, ...lines, `${q.id}-q`])
          expect(s.q.m).toBe(text(q.prompt!))
          expect(s.q.script).toEqual(q.script!.map(text))
        } else if (q.type === 'picture_utterance') {
          expect(s.q.heard).toEqual([`${q.id}-q`, ...spoken(q, s.opts)])
          expect(s.q.m).toBe(text(q.picture!))
        } else {
          // the line to reply to is only heard
          expect(s.q.heard).toEqual([`${q.id}-q`, ...spoken(q, s.opts)])
          expect(s.q.m).toBeUndefined()
          expect(s.q.script).toEqual([text(q.prompt!)])
        }
      }
    }
  })

  it('has a recording for every clip it plays', () => {
    const at = resolve(import.meta.dirname, '../../content/audio/ja')
    const ids = all.flatMap((a) => a.steps).flatMap((s) => ('q' in s ? (s.q.heard ?? []) : []))
    expect(ids.filter((id) => !existsSync(`${at}/${id}.mp3`))).toEqual([])
    expect(ids.length).toBe(390)
  })

  it('puts the text above its four gaps', () => {
    const gaps = all[0]!.steps.filter((s) => s.t === 'pick' && s.q.passage && !s.q.m)
    expect(gaps.map((s) => (s as { ask: string }).ask)).toEqual([1, 2, 3, 4].map((n) => `What goes in (${n})?`))
  })
})

describe('the exam lessons', () => {
  it('each open one part of the practice paper', () => {
    const rows = home(index, [], '2026-12-25')
      .worlds.flatMap((w) => w.units)
      .flatMap((u) => u.lessons)
    const x0 = sets[0]!
    // the first listening lesson goes over two parts again
    const seen = new Set<string>()
    for (const [id, parts] of Object.entries(EXAM_ROWS)) {
      expect(rows.find((l) => l.id === id)!.state, id).not.toBe('soon')
      expect(rows.find((l) => l.id === id)!.title, id).toBeTruthy()
      for (const s of examSteps(
        x0.qs.filter((q) => parts.includes(q.part)),
        id,
      ))
        if ('id' in s) seen.add(s.id)
    }
    expect(seen.size).toBe(67)
  })
})
