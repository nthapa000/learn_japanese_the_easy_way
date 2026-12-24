import { afterEach, describe, expect, it } from 'vitest'
import { getMeaning, inChosen, setMeaning } from './meaning.ts'

const x = { en: 'water', hi: 'पानी' }

describe('meaning', () => {
  afterEach(() => setMeaning('both'))
  it('shows both until a choice is made', () => expect(getMeaning()).toBe('both'))
  it('shows only the chosen language', () => {
    setMeaning('hi')
    expect(inChosen(x.en, x.hi)).toEqual({ hi: 'पानी' })
    setMeaning('en')
    expect(inChosen(x.en, x.hi)).toEqual({ en: 'water' })
  })
  // some lines have no Hindi yet, and a blank would leave nothing to answer from
  it('falls back to English where there is no Hindi', () => {
    setMeaning('hi')
    expect(inChosen('water')).toEqual({ en: 'water' })
  })
})
