import { resolve } from 'node:path'
import { expect, it } from 'vitest'
import { load, type Pack } from './make.ts'
import { problems } from './rules.ts'

const d = load(resolve(import.meta.dirname, '..'))
const with_ = (f: (x: Pack) => void) => {
  const x = structuredClone(d)
  f(x)
  return problems(x).join('\n')
}

it('finds nothing wrong in the course', () => expect(problems(d)).toEqual([]))

// one broken sample for each rule
it('finds a word in the wrong unit', () => expect(with_((x) => (x.vocab[0]!.unit = 5))).toContain('word v0001'))
it('finds a missing grammar point', () =>
  expect(with_((x) => x.units[8]!.grammar_ids.push('nope'))).toContain('no grammar point nope'))
it('finds a missing sentence', () =>
  expect(with_((x) => x.grammar[0]!.sentence_ids.push('s9999'))).toContain('no sentence s9999'))
it('finds a word taught twice', () =>
  expect(with_((x) => x.lessons[1]!.vocab_ids.push('v0001'))).toContain('words: taught twice'))
it('finds a word never taught', () =>
  expect(with_((x) => (x.lessons[0]!.vocab_ids = []))).toContain('words: never taught'))
it('finds twins that do not know each other', () =>
  expect(with_((x) => (x.vocab[1]!.meaning = x.vocab[0]!.meaning))).toContain('does not list'))
it('finds a scene without a line for the learner', () =>
  expect(with_((x) => (x.scenes[0]!.learner_role = '森'))).toContain('the learner has no line'))
it('finds a speaker with no voice', () =>
  expect(with_((x) => (x.scenes[0]!.roles[0]!.ja = '誰か'))).toContain('cast.json'))
it('finds repeated options', () =>
  expect(
    with_((x) => (x.exams[0]!.questions[0]!.options![1]!.text = x.exams[0]!.questions[0]!.options![0]!.text)),
  ).toContain('x0_01'))

it('finds a lesson word that does not exist', () =>
  expect(with_((x) => x.lessons[0]!.vocab_ids.push('v9999'))).toContain('no word v9999'))
it('finds a word taught outside its unit', () =>
  expect(with_((x) => x.lessons.at(-20)!.vocab_ids.push(x.units[0]!.vocab_ids[0]!))).toContain('not in its unit'))
it('finds a lesson sign that its unit does not have', () =>
  expect(with_((x) => x.lessons[0]!.kana.push('ん'))).toContain('not in its unit'))
it('finds a repeated id', () => expect(with_((x) => x.vocab.push({ ...x.vocab[0]! }))).toContain('id used twice'))
