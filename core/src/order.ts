// other natural orders of one sentence: whole phrases before the last word may change places.
// It knows only what it can place safely, and gives up on the whole sentence otherwise
import { groups, plain } from './ja.ts'

const FREE = [
  '昨日',
  '今日',
  '明日',
  '毎朝',
  '毎晩',
  '毎日',
  '時々',
  'いつも',
  'よく',
  'あまり',
  '全然',
  '一緒に',
  '少し',
  '今',
  '友達と',
  'もう',
  '誰も',
]
// these belong to the word after them: A の B, A から B まで, A か B, この B, 静かな B, 新しい B
const LEANS = /(の|や|から|まで|か|と|な|しい|きい|いい)$|^(この|その|あの|どの)$/
// で after ん or い is a verb form, and ては is one too
const MOVES = /((?<!て|んで|いで)は|が|を|に|へ|(?<![んい])で)$/

// a verb said in two words, such as 吸っては いけません, ends a sentence as one
const HELPS = /^(いけません|なりません|います|いました|いません|ください)/
const JOINS = /(て|ては|んで|いで|なくては|なければ)$/

// the points whose sentences end in a plain verb
const PLAIN_END = new Set(['dictionary_form', 'ta_form'])

export function otherOrders(m: string, gram: string): string[] {
  const g = groups(m)
  let end = g.pop()
  while (end && g.length && HELPS.test(plain(end)) && JOINS.test(plain(g.at(-1)!))) end = `${g.pop()} ${end}`
  // only a verb at the end: a です sentence has nothing to move. A plain verb is known by its point
  const verb =
    PLAIN_END.has(gram) || /(ます|ました|ません|ませんでした|ください|ましょう)か?。?$/.test(plain(end ?? ''))
  if (!end || !verb) return []
  // two clauses in one, or に of purpose as in 買いに 行きます: leave them be
  if (/[、。]/.test(g.join('') + end.slice(0, -1)) || gram === 'ni_iku_purpose') return []
  const parts: string[] = []
  let held: string[] = []
  for (const x of g) {
    const t = plain(x)
    // と is "with" in one grammar point, and "and" everywhere else
    const free = FREE.includes(t) || (t.endsWith('と') ? gram === 'to_with' : MOVES.test(t))
    if (free) parts.push([...held, x].join(' '))
    else if (!LEANS.test(t)) return []
    held = free ? [] : [...held, x]
  }
  // a topic that opens the sentence stays first
  const top = parts[0] && plain(parts[0]).endsWith('は') ? parts.shift()! : ''
  if (parts.length < 2 || parts.length > 4) return []
  const rest = [...held, end].join(' ')
  const all = orders(parts).slice(1)
  return all.map((p) => [top, ...p, rest].filter(Boolean).join(' '))
}

// every order, the given one first
const orders = (a: string[]): string[][] =>
  a.length < 2 ? [a] : a.flatMap((x, i) => orders([...a.slice(0, i), ...a.slice(i + 1)]).map((r) => [x, ...r]))
