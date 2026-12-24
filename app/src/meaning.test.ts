import { afterEach, describe, expect, it } from 'vitest'
import { getMeaning, inChosen, setMeaning, spoken } from './meaning.ts'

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

describe('what a device voice is given', () => {
  // Japanese is joined up for the voice, but Hindi words need their spaces
  it('keeps the spaces of Hindi', () => {
    expect(spoken('hi/v0001', 'माफ़ कीजिए')).toBe('माफ़ कीजिए')
    expect(spoken('v0001', 'よろしく おねがいします')).toBe('よろしくおねがいします')
  })
})
