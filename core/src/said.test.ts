import { describe, expect, it } from 'vitest'
import { closeness } from './said.ts'

const line = '{新|あたら}しい メンバーの アミットさんです。'

describe('how close the spoken words are', () => {
  it('takes the written and the read form alike', () => {
    expect(closeness(['新しいメンバーのアミットさんです'], line).score).toBe(1)
    expect(closeness(['あたらしいメンバーのアミットさんです。'], line).score).toBe(1)
    expect(closeness(['あたらしいめんばーのあみっとさんです'], line).score).toBe(1)
  })
  it('keeps the best of the guesses and says what was heard', () => {
    expect(closeness(['ねこです', '新しいメンバーのアミットさんです'], line)).toEqual({
      score: 1,
      text: '新しいメンバーのアミットさんです',
    })
  })
  it('scores a near miss high and nonsense low', () => {
    expect(closeness(['新しいメンバーのアミットです'], line).score).toBeGreaterThan(0.6)
    expect(closeness(['こんばんは'], line).score).toBeLessThan(0.3)
    expect(closeness([], line).score).toBe(0)
  })
})
