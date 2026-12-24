import { describe, expect, it } from 'vitest'
import { closeness, verdict } from './said.ts'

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

it('calls only the whole line clear, as a tense or particle slip changes the meaning', () => {
  const long = 'はい。 {昨日|きのう}は ログイン{画面|がめん}の バグを {直|なお}しました。'
  expect(verdict(closeness(['はい昨日はログイン画面のバグを直しました'], long).score)).toBe('clear')
  expect(verdict(closeness(['はい昨日はログイン画面のバグを直します'], long).score)).toBe('close')
  expect(verdict(closeness(['こんばんは'], long).score)).toBe('other')
})
