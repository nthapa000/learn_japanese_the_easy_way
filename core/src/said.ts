// compares what a recogniser heard with the line, in either script
import { kana, plain } from './ja.ts'

const norm = (s: string) =>
  s
    .replace(/[\s、。？！?!,.「」]/g, '')
    .replace(/[ァ-ヶ]/g, (c) => String.fromCharCode(c.charCodeAt(0) - 96))
    .toLowerCase()

// 1 is the same, 0 is nothing alike
function alike(a: string, b: string) {
  const row = Array.from({ length: b.length + 1 }, (_, i) => i)
  for (let i = 1; i <= a.length; i++) {
    let diag = row[0]!
    row[0] = i
    for (let j = 1; j <= b.length; j++) {
      const up = row[j]!
      row[j] = Math.min(up + 1, row[j - 1]! + 1, diag + (a[i - 1] === b[j - 1] ? 0 : 1))
      diag = up
    }
  }
  return 1 - row[b.length]! / Math.max(a.length, b.length, 1)
}

export function closeness(heard: readonly string[], m: string): { score: number; text: string } {
  const want = [norm(plain(m)), norm(kana(m))]
  let best = { score: 0, text: heard[0] ?? '' }
  for (const text of heard) {
    const score = Math.max(...want.map((w) => alike(norm(text), w)))
    if (score > best.score) best = { score, text }
  }
  return best
}

// a long line with one slip still scores high, so only the whole line counts as clear
export const verdict = (score: number) => (score === 1 ? 'clear' : score > 0.6 ? 'close' : 'other')
