import type { ExamFile, Talk, UnitFile } from '@n5/content'
import { existsSync } from 'node:fs'
import { resolve } from 'node:path'
import { expect, it } from 'vitest'
import { load, make } from '../../content/src/make.ts'
import { clipsOf, clipsOfCourse, clipsOfExam, clipsOfTalk } from './offline.ts'

const root = resolve(import.meta.dirname, '../..')
const { index, files } = make(load(resolve(root, 'content')))
const units = index.units.map((u) => JSON.parse(files[index.files[`unit-${u.n}`]!]!) as UnitFile)

it('lists every sound of a unit, and each one has a file', () => {
  for (const u of units) {
    const ids = clipsOf(u)
    expect(ids.length).toBe(new Set(ids).size)
    expect(ids).toEqual(expect.arrayContaining([...u.words.map((w) => w.id), ...u.sents.map((s) => s.id)]))
    for (const id of ids) expect(existsSync(resolve(root, `content/audio/ja/${id}.mp3`)), id).toBe(true)
  }
})

it('saves the second voice of sound-alike words too', () => {
  const u = units[3]!
  const twin = u.words.find((w) => w.twin)!
  expect(clipsOf(u)).toContain(`${twin.id}-b`)
})

it('lists every sound of a scene, and each one has a file', () => {
  for (const s of index.scenes) {
    const t = JSON.parse(files[index.files[s.id]!]!) as Talk
    const ids = clipsOfTalk(t)
    expect(ids).toContain(`${s.id}-q`)
    expect(ids).toEqual(expect.arrayContaining([...t.lines, ...t.phrases, ...t.words].map((x) => x.id)))
    for (const id of ids) expect(existsSync(resolve(root, `content/audio/ja/${id}.mp3`)), id).toBe(true)
  }
})

it('saves the conversation of a unit, which its check plays', () => {
  for (const u of units) expect(clipsOf(u)).toEqual(expect.arrayContaining(u.talk?.lines.map((l) => l.id) ?? []))
})

it('lists every sound of a listening paper, and each one has a file', () => {
  const x = JSON.parse(files[index.files['x0']!]!) as ExamFile
  const ids = clipsOfExam(x.qs)
  expect(ids).toEqual(expect.arrayContaining(['x0_44-s', 'x0_44-1', 'x0_57-o3', 'x0_62-q']))
  expect(ids.length).toBe(new Set(ids).size)
  for (const id of ids) expect(existsSync(resolve(root, `content/audio/ja/${id}.mp3`)), id).toBe(true)
})

it('lists the whole course once each: units, scenes and listening papers', () => {
  const read = <T>(id: string) => JSON.parse(files[index.files[id]!]!) as T
  const talks = index.scenes.map((s) => read<Talk>(s.id))
  const exams = index.exams.map((e) => read<ExamFile>(e.id).qs)
  const all = clipsOfCourse(units, talks, exams)
  expect(all.length).toBe(new Set(all).size)
  const has = new Set(all)
  for (const id of [...units.flatMap(clipsOf), ...talks.flatMap(clipsOfTalk), ...exams.flatMap(clipsOfExam)])
    expect(has.has(id), id).toBe(true)
  expect(all.filter((id) => !existsSync(resolve(root, `content/audio/ja/${id}.mp3`)))).toEqual([])
})
