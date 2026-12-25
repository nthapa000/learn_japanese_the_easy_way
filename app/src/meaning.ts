// which language meanings are shown in. Kept apart from progress, so it is known at once
import { kana } from '@n5/core'

export type Lang = 'en' | 'hi' | 'both'

export const LANGS: [Lang, string][] = [
  ['en', 'English'],
  ['hi', 'Hindi'],
  ['both', 'Hindi and English'],
]

let now: Lang | null = null

// the choice the learner made, if any
export function savedMeaning(): Lang | null {
  if (now) return now
  try {
    const v = localStorage.getItem('meaning')
    return LANGS.find(([k]) => k === v)?.[0] ?? null
  } catch {
    return null
  }
}

export const getMeaning = (): Lang => savedMeaning() ?? 'both'

export function setMeaning(v: Lang) {
  now = v
  try {
    localStorage.setItem('meaning', v)
  } catch {
    // held for this visit only
  }
}

// text for a device voice: Japanese is joined up, Hindi keeps its spaces
export const spoken = (id: string, text: string) => (id.startsWith('hi/') ? text : kana(text))

// what to show of one meaning. English stands in where there is no Hindi
export function inChosen(en: string, hi?: string): { en?: string; hi?: string } {
  const v = getMeaning()
  const h = v === 'en' ? undefined : hi
  return { ...((v !== 'hi' || !h) && { en }), ...(h && { hi: h }) }
}
