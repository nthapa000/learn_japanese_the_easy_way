import { describe, expect, it } from 'vitest'
import type { Ask } from './lesson.ts'
import { given, whyWrong } from './player.ts'

const base = { id: 'q1', item: 'v1', skill: 'recall' as const, recall: true, ask: '', q: {}, show: '' }
const type: Ask = { ...base, t: 'type', ok: ['がっこう'] }
const tiles: Ask = { ...base, t: 'tiles', tiles: ['ほん', 'を', 'よみます'], ok: 'ほんをよみます' }

describe('what the learner gave', () => {
  it('is the text typed', () => expect(given(type, 'gako')).toBe('gako'))
  it('is the words of the tiles, not their numbers', () => expect(given(tiles, [2, 1])).toBe('よみます を'))
})

describe('why an answer was wrong', () => {
  it('names a small っ left out', () => expect(whyWrong(type, 'がこう')).toContain('small っ'))
  it('names words in another order', () => expect(whyWrong(tiles, [1, 0, 2])).toContain('order'))
  it('says nothing when it would only repeat the answer', () => expect(whyWrong(type, 'zzz')).toBeUndefined())
  it('does not call a typo in one word a particle mistake', () =>
    expect(whyWrong({ ...type, ok: ['たべもの'] }, 'たべも')).toBeUndefined())
  it('still names a particle in a typed sentence', () =>
    expect(whyWrong({ ...type, sent: true, ok: ['ほんをよみます'] }, 'ほんがよみます')).toContain('small word'))
  it('says nothing for a choice', () => expect(whyWrong({ ...base, t: 'pick', opts: [], ans: 0 }, 1)).toBeUndefined())
})
