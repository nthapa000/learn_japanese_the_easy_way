import type { Gram, KanaC, KanjiC, LessonRow, Sent, UnitFile, Word } from '@n5/content'
import { clean } from './check.ts'
import type { Skill } from './events.ts'
import { formAsks, rewrites, senses, spellings, type Forms } from './forms.ts'
import { bits, groups, plain, spaced } from './ja.ts'
import { otherOrders } from './order.ts'
import { mix, seeded, type Rnd } from './rnd.ts'

export interface Opt {
  id: string
  m?: string // Japanese, with furigana marks
  en?: string
  hi?: string
  snd?: string // a clip to play when it is touched
  pat?: string // a Japanese pattern, shown before the meaning
}
export interface Q {
  m?: string
  en?: string
  hi?: string
  snd?: string
  big?: boolean // one character, drawn large in the handwriting font
  of?: string // the recording of the Hindi prompt
}
interface Base {
  id: string
  item: string
  skill: Skill
  recall: boolean // the learner must produce it, with nothing to copy
  why?: string
  once?: true // scored, with no review card to follow
  free?: true // never scored, never asked again
  then?: Ask // asked next, only after a miss
  noEar?: Ask // takes its place when the learner cannot listen
}
export interface Pair {
  m: string
  en: string
  hi?: string
}
export type Step =
  | { t: 'meet'; id: string; of: 'kana' | 'word' | 'kanji' | 'gram'; item: string }
  | (Base & { t: 'pick'; ask: string; q: Q; opts: Opt[]; ans: number })
  // sent marks a whole sentence, the only typed answer that can miss a particle
  // also holds the other word orders that are just as right. They are accepted and never quoted
  | (Base & {
      t: 'type'
      ask: string
      q: Q
      ok: string[]
      also?: string[]
      show: string
      snd?: string
      sent?: boolean
      reads?: [string, string][]
    })
  | (Base & { t: 'tiles'; ask: string; q: Q; tiles: string[]; ok: string; also?: string[]; show: string; snd?: string })
  | (Base & {
      t: 'part'
      ask: string
      q: Q
      before: string
      after: string
      opts: string[]
      ans: number
      show: string
      snd?: string
    })
  | (Base & {
      t: 'star'
      ask: string
      q: Q
      before: string
      after: string
      star: number // which of the four blanks carries the star
      opts: string[]
      ans: number
      show: string
    })
  // say a sentence over the recording. Nothing to judge
  | { t: 'echo'; id: string; item: string; ask: string; q: Q; snd: string; noEar?: Ask; noVoice?: Ask }
  | (Base & { t: 'trace'; ask: string; ch: string; guide: boolean; q: Q })
  // practice only: it never counts for or against anyone
  | (Base & { t: 'match'; ask: string; q: Q; pairs: Pair[]; right: number[] })
export type Ask = Exclude<Step, { t: 'meet' | 'echo' }>

export interface Pool {
  words: readonly Word[] // everything taught up to here
  kana: ReadonlySet<string> // kana the learner can read
  kanji?: readonly KanjiC[] // taught up to here, for wrong choices
  forms?: readonly Forms[] // verbs and adjectives, to change the form of
  gram?: readonly Gram[] // taught up to here, for wrong rules
}

const wm = (w: Word) => (w.w === w.k || !/[一-龥々]/.test(w.w) ? w.w : `{${w.w}|${w.k}}`)
export const wordMark = wm
const hi = (x: { hi?: string }) => (x.hi ? { hi: x.hi } : {})
// a prompt also names its recording
const asked = (x: { id: string; hi?: string }) => (x.hi ? { hi: x.hi, of: x.id } : {})

// words for one thing whose English differs: 洋服 is "western clothes", and just as much 服
const ALIKE = new Set(['ふく ようふく', 'ようふく ふく', 'でも しかし', 'しかし でも', 'また もういちど'])

// two meanings clash when any part of them is the same: "I, me" and "I, me (very formal)"
const clash = (a: Word, b: Word) =>
  a.id === b.id ||
  ALIKE.has(`${a.k} ${b.k}`) ||
  a.same.includes(b.id) ||
  clean(a.k) === clean(b.k) ||
  a.w === b.w ||
  // a learner may read the Hindi alone
  (!!a.hi && a.hi === b.hi) ||
  senses(a.en).some((p) => senses(b.en).includes(p))

// notes on how a word is said. Any other note, such as (to me), makes it another word
const REGISTER = /^\((polite|casual|softer|very formal|formal reading|old word|friendly|noun)\)$/

// [asked, typed]: the English is shared and the meaning is not
const APART = new Set([
  'いつ とき',
  'でかける きえる',
  'はんぶん はん',
  'しつもん もんだい',
  'クラス じゅぎょう',
  'にぎやか げんき',
])

// [asked, typed]: another word of the course that says it just as well
const TOO = new Set(['でも しかし', 'しかし でも', 'また もういちど'])
// the short form of a word, which the course uses in its talks
const SHORT: Record<string, string[]> = { すぐに: ['すぐ', '直ぐ'] }

// 七月五日 is typed 7月5日 as often
const TENS = '一二三四五六七八九'
const digits = (s: string) =>
  s.replace(/([一二三]?十[一二三四五六七八九]?|[一二三四五六七八九])(?=[月日])/g, (n) => {
    const [ten, one] = n.includes('十') ? n.split('十') : ['', n]
    const tens = n.includes('十') ? (ten ? TENS.indexOf(ten) + 1 : 1) : 0
    return String(tens * 10 + (one ? TENS.indexOf(one) + 1 : 0))
  })

// another word that holds all of this meaning, such as "side, beside" for "beside".
// A note on this one, such as (very formal), allows no other
const also = (w: Word, x: Word) => {
  if (APART.has(`${w.k} ${x.k}`)) return false
  if (TOO.has(`${w.k} ${x.k}`)) return true
  if (w.same.includes(x.id) && x.en === w.en) return true
  if (rewrites(w.w, x.w)) return true
  // the content marks which notes are about the same thing. An unmarked word with a note is another thing
  const notes = x.en.match(/\([^)]*\)/g) ?? []
  const fair = notes.every((n) => w.same.includes(x.id) && REGISTER.test(n))
  return x !== w && !w.en.includes('(') && fair && senses(w.en).every((p) => senses(x.en).includes(p))
}

// "together (used as 一緒に)": the longer form is right too, and a question for Japanese must not show it
const USED = / *\(used as ([^)]+)\)/
const asks = (en: string) => en.replace(USED, '')
const longer = (w: Word) => {
  const as = USED.exec(w.en)?.[1]
  return as?.startsWith(w.w) ? [as, w.k + as.slice(w.w.length)] : []
}

// other ways to say a whole sentence that are as right. They are accepted and never shown
function sayable(m: string, gram: string): string[] {
  const all = [m, ...otherOrders(m, gram)].flatMap((x) => [plain(x), spaced(x)])
  const to: [RegExp, string][] = [
    // へ marks only where to, and に does that too. The other way is safe at 家 alone: a time takes no へ
    [/へ(?= |行|来|帰)/, 'に'],
    [/(家|いえ) ?に(?= ?(帰|かえ))/, '$1へ'],
    [/^どうして/, 'なぜ'],
    // what a keyboard offers for a word the course writes in kana
    [/すぎ(?=ます|ました)/, '過ぎ'],
  ]
  for (const s of all)
    for (const [a, b] of to) {
      const t = s.replace(a, b)
      if (!all.includes(t)) all.push(t)
    }
  // the endings are compared without the full stop
  return [...new Set([...all, ...all.map(digits)].flatMap((s) => spellings(s.replace(/。$/, ''))))]
}

// a whole typed word, in every spelling that is right for it
function spelt(w: Word, pool: readonly Word[]): string[] {
  const all = [w, ...pool.filter((x) => also(w, x))].flatMap((x) => [x.w, x.k, ...(x.h ? [x.h] : [])])
  const more = [
    ...longer(w),
    ...(SHORT[w.k] ?? []),
    ...all.filter((x) => /^[一二三四五六七八九十]+日$/.test(x)).map(digits),
  ]
  return [...new Set([...all, ...more].map((x) => x.replaceAll('〜', '')))]
}

// the kanji a learner may convert in part of a sentence, with the reading to compare
function readsOf(m: string, words: readonly Word[]): [string, string][] {
  const own = bits(m).flatMap((b): [string, string][] => (b.r ? [[b.t, b.r]] : []))
  // what the sentence itself writes in kana, so 貼る never stands for 春
  const said = bits(m)
    .map((b) => (b.r ? ' ' : b.t))
    .join('')
  // only words the course writes in kana, so 熱い never stands for 暑い
  const more = words.flatMap((w): [string, string][] =>
    w.h && w.w === w.k && /[一-龥]/.test(w.h) && said.includes(w.k) ? [[w.h, w.k]] : [],
  )
  // the longest first, so 日本語 is read before 日
  return [...more, ...own].sort((a, b) => b[0].length - a[0].length)
}

// wrong options: same word class, nearest in the course first, never a second right answer
export function wrong(w: Word, pool: readonly Word[], n: number, r: Rnd): Word[] {
  const near = mix(pool, r).sort((a, b) => score(b) - score(a))
  function score(x: Word) {
    return (x.pos === w.pos ? 4 : 0) + (x.u === w.u ? 2 : 0) + (Math.abs(x.k.length - w.k.length) <= 1 ? 1 : 0)
  }
  const out: Word[] = []
  for (const x of near) {
    if (out.length === n) break
    if (!clash(w, x) && !out.some((o) => clash(o, x))) out.push(x)
  }
  return out
}

function place<T>(right: T, bad: T[], r: Rnd): { opts: T[]; ans: number } {
  const opts = mix([right, ...bad], r)
  return { opts, ans: opts.indexOf(right) }
}

const canRead = (s: string, known: ReadonlySet<string>) => {
  for (let i = 0; i < s.length; i++) {
    const two = s.slice(i, i + 2)
    if (known.has(two)) i++
    else if (!known.has(s[i]!) && !/[〜・]/.test(s[i]!)) return false
  }
  return true
}

const PARTICLES = ['は', 'が', 'を', 'に', 'で', 'と', 'も', 'の', 'へ', 'から', 'まで']
const RARE = ['へ', 'から', 'まで']
// one way only: a topic は or も can stand where に was, but not the other way for a person or thing
const ALSO: Record<string, string[]> = { に: ['は', 'も'], へ: ['は', 'も', 'が'] }
// へ and に can both be right after a place, so they are never offered together
const RIVAL: Record<string, string[]> = {
  へ: ['に', 'まで'],
  に: ['へ', 'まで', 'から'],
  は: ['が', 'も'],
  が: ['は', 'も', 'の'],
  も: ['は', 'が', 'を', 'に'],
  を: ['も', 'は', 'が'],
  と: ['や', 'も', 'の', 'に', 'が', 'は'],
  から: ['に', 'まで', 'で', 'は', 'が'],
  まで: ['から', 'に', 'へ', 'は', 'で'],
  の: ['が', 'は', 'と', 'も'],
  で: ['は', 'が', 'から', 'まで', 'に', 'へ', 'も'],
}

export function gapOf(s: Sent, r: Rnd): { before: string; after: string; opts: string[]; ans: number } | null {
  const g = groups(s.m)
  const spots: { i: number; p: string }[] = []
  g.forEach((x, i) => {
    if (i === g.length - 1) return
    const p = x.match(/(から|まで|[はがをにでともへの])$/)?.[1]
    // a group that is only kana may just end in that letter, such as とても
    if (p && x.length > p.length && /[}ァ-ヶー一-龥]$/.test(x.slice(0, -p.length))) spots.push({ i, p })
  })
  // a spot without enough fair wrong answers is passed over for another
  for (const at of mix(spots, r)) {
    // 写真に撮る is said too, so に is not wrong there
    const photo = at.p === 'を' && g[at.i + 1]!.startsWith('{撮')
    // 日曜日に is said as well as 日曜日は, and 犬と猫で as well as 犬と猫と before どちら
    const day = at.p === 'は' && plain(g[at.i]!).endsWith('曜日は')
    const either = at.p === 'と' && g[at.i + 1]!.startsWith('どちら')
    const fair = PARTICLES.filter(
      (p) =>
        p !== at.p &&
        !((photo || day) && p === 'に') &&
        !(either && p === 'で') &&
        !ALSO[at.p]?.includes(p) &&
        !RIVAL[at.p]?.includes(p) &&
        !RIVAL[p]?.includes(at.p),
    )
    // the ones met most come first, as those are the likeliest mix ups
    const often = mix(
      fair.filter((p) => !RARE.includes(p)),
      r,
    )
    const bad = [
      ...often,
      ...mix(
        fair.filter((p) => RARE.includes(p)),
        r,
      ),
    ].slice(0, 3)
    if (bad.length < 2) continue
    const { opts, ans } = place(at.p, bad, r)
    const own = g[at.i]!.slice(0, -at.p.length)
    return { before: [...g.slice(0, at.i), own].join(' '), after: g.slice(at.i + 1).join(' '), opts, ans }
  }
  return null
}

// at most eight tiles of the sentence, and one spare, or the screen turns into a puzzle about fingers
export function tilesOf(m: string, max = 8): string[] {
  // two sentences, or two parts joined by "but", て or から, are two tiles: their order is fixed
  const g = groups(m)
    .flatMap((x) => x.split(/(?<=(?:が|けど|けれども|て|で|から|とき\}|はい|いいえ)、|[。？?])(?=.)/))
    .map((x) => x.replace(/[。、]/g, ''))
  while (g.length > max) {
    let k = 0
    for (let i = 1; i < g.length - 1; i++) if (plain(g[i]! + g[i + 1]!).length < plain(g[k]! + g[k + 1]!).length) k = i
    g.splice(k, 2, `${g[k]} ${g[k + 1]}`)
  }
  return g
}

// the points whose own sentences are in plain style
const CASUAL = new Set(['plain_form', 'dictionary_form', 'ta_form'])

export function maker(u: UnitFile, pool: Pool, r: Rnd) {
  let n = 0
  const id = () => `q${++n}`
  const sound = (k: KanaC) => `k_${k.ro}`
  const silent = (k: KanaC) => k.kind === 'mark'
  const others = (k: KanaC) => {
    const all = u.kana.filter((x) => x.script === k.script && x.ro !== k.ro && !silent(x) && !k.same.includes(x.ch))
    const like = all.filter((x) => k.like.includes(x.ch))
    const bad: KanaC[] = []
    for (const x of [...mix(like, r), ...mix(all, r)])
      if (bad.length < 2 && !bad.some((b) => b.ro === x.ro)) bad.push(x)
    return bad
  }
  const kq = {
    hear: (k: KanaC): Ask => {
      const { opts, ans } = place(k, others(k), r)
      return {
        t: 'pick',
        id: id(),
        item: k.id,
        skill: 'hear',
        recall: false,
        ask: 'Which one do you hear?',
        q: { snd: sound(k) },
        opts: opts.map((o) => ({ id: o.id, m: o.ch })),
        ans,
        why: k.hint,
        noEar: {
          t: 'pick',
          id: `q${n}x`,
          item: k.id,
          skill: 'read',
          recall: false,
          ask: 'Which one says this?',
          q: { en: k.ro },
          opts: opts.map((o) => ({ id: o.id, m: o.ch })),
          ans,
          why: k.hint,
        },
      }
    },
    say: (k: KanaC): Ask => ({
      t: 'type',
      id: id(),
      item: k.id,
      skill: 'read',
      recall: true,
      ask: 'Type how it sounds',
      q: { m: k.ch, big: true },
      ok: [k.ch, k.ro],
      show: k.ro,
      snd: sound(k),
      why: k.hint,
    }),
    trace: (k: KanaC, guide: boolean): Ask => ({
      t: 'trace',
      id: id(),
      item: k.id,
      skill: 'write',
      recall: !guide,
      ask: guide ? 'Trace it' : 'Write it from memory',
      ch: k.ch,
      guide,
      // two scripts share every sound, so the question has to say which
      q: { ...(!silent(k) && { snd: sound(k) }), en: `${k.ro}, in ${k.script}` },
    }),
  }
  const wq = {
    mean: (w: Word): Extract<Ask, { t: 'pick' }> => {
      const { opts, ans } = place(w, wrong(w, pool.words, 2, r), r)
      return {
        t: 'pick',
        id: id(),
        item: w.id,
        skill: 'read',
        recall: false,
        ask: 'What does it mean?',
        q: { m: wm(w), snd: w.id },
        opts: opts.map((o) => ({ id: o.id, en: o.en, ...hi(o) })),
        ans,
      }
    },
    word: (w: Word): Ask => {
      const { opts, ans } = place(w, wrong(w, pool.words, 2, r), r)
      return {
        t: 'pick',
        id: id(),
        item: w.id,
        skill: 'recall',
        recall: true,
        ask: 'How do you say it?',
        q: { en: asks(w.en), ...asked(w) },
        opts: opts.map((o) => ({ id: o.id, m: wm(o), snd: o.id })),
        ans,
      }
    },
    type: (w: Word): Ask => ({
      t: 'type',
      id: id(),
      item: w.id,
      skill: 'recall',
      recall: true,
      ask: 'Type it in Japanese',
      // Hindi shared with another word cannot say which one to type, so English does
      q: { en: asks(w.en), ...(!pool.words.some((x) => x.id !== w.id && x.hi === w.hi) && asked(w)) },
      // the question shows only the meaning, so every word for it is right
      ok: spelt(w, pool.words),
      show: wm(w),
      snd: w.id,
    }),
    dict: (w: Word): Ask => {
      const q = {
        t: 'type' as const,
        id: id(),
        item: w.id,
        skill: 'hear' as const,
        recall: true,
        ask: 'Type what you hear',
        q: { snd: w.id },
        ok: [...new Set([w.k, w.w, ...(w.h ? [w.h] : [])].map((x) => x.replaceAll('〜', '')))],
        show: wm(w),
        snd: w.id,
      }
      // the same answer, asked from the meaning
      const noEar: Ask = {
        ...q,
        id: `${q.id}x`,
        skill: 'recall',
        ask: 'Type it in Japanese',
        q: { en: asks(w.en), ...(!pool.words.some((x) => x.id !== w.id && x.hi === w.hi) && asked(w)) },
      }
      return { ...q, noEar }
    },
    read: (w: Word): Ask => {
      const kanji = /[一-龥]/
      const bad = kanji.test(w.w)
        ? wrong(
            w,
            pool.words.filter((x) => kanji.test(x.w)),
            2,
            r,
          )
        : []
      // a word in kana reads as it looks, so ask what it means, without the sound
      if (!bad.length) return { ...wq.mean(w), q: { m: wm(w) } }
      const { opts, ans } = place(w, bad, r)
      return {
        t: 'pick',
        id: id(),
        item: w.id,
        skill: 'read',
        recall: false,
        ask: 'How is it read?',
        q: { m: w.w },
        opts: opts.map((o) => ({ id: o.id, m: o.k })),
        ans,
      }
    },
  }
  const produce = (w: Word) => (canRead(w.k, pool.kana) ? wq.type(w) : wq.word(w))
  // two words one sound apart, said by one of two voices
  const twin = (w: Word): Ask | null => {
    const other = pool.words.find((x) => w.twin?.includes(x.id))
    if (!other) return null
    const { opts, ans } = place(w, [other], r)
    const q = {
      t: 'pick' as const,
      id: `tw${id()}`,
      item: w.id,
      skill: 'hear' as const,
      recall: false,
      ask: 'Which one do you hear?',
      q: { snd: r() < 0.5 ? w.id : `${w.id}-b` },
      opts: opts.map((o) => ({ id: o.id, m: wm(o), en: o.en })),
      ans,
    }
    // without sound, a pair like this is told apart by what each one means
    const noEar: Ask = {
      ...q,
      id: `${q.id}x`,
      skill: 'read',
      ask: 'Which one means this?',
      q: { en: asks(w.en), ...hi(w) },
      opts: opts.map((o) => ({ id: o.id, m: wm(o) })),
    }
    return { ...q, noEar }
  }
  const badKanji = (k: KanjiC) => {
    const all = [...new Map([...u.kanji, ...(pool.kanji ?? [])].map((x) => [x.id, x])).values()]
    const ok = all.filter((x) => x.id !== k.id && !x.en.some((e) => k.en.includes(e)))
    // this unit first, as they were just met
    const own = mix(
      ok.filter((x) => u.kanji.some((y) => y.id === x.id)),
      r,
    )
    return [
      ...own,
      ...mix(
        ok.filter((x) => !own.includes(x)),
        r,
      ),
    ].slice(0, 2)
  }
  const jq = {
    mean: (k: KanjiC): Ask => {
      const bad = badKanji(k)
      const { opts, ans } = place(k, bad, r)
      return {
        t: 'pick',
        id: id(),
        item: k.id,
        skill: 'read',
        recall: false,
        ask: 'What does it mean?',
        q: { m: k.ch, big: true },
        opts: opts.map((o) => ({ id: o.id, en: o.en.slice(0, 2).join(', ') })),
        ans,
        why: k.hint,
      }
    },
    pick: (k: KanjiC): Ask => {
      const bad = badKanji(k)
      const { opts, ans } = place(k, bad, r)
      return {
        t: 'pick',
        id: id(),
        item: k.id,
        skill: 'recall',
        recall: true,
        ask: 'Which kanji is it?',
        q: { en: k.en.slice(0, 2).join(', ') },
        opts: opts.map((o) => ({ id: o.id, m: o.ch })),
        ans,
        why: k.hint,
      }
    },
    write: (k: KanjiC, guide: boolean): Ask => ({
      t: 'trace',
      id: id(),
      item: k.id,
      skill: 'write',
      recall: !guide,
      ask: guide ? 'Trace it' : 'Write it from memory',
      ch: k.ch,
      guide,
      q: { en: k.en.slice(0, 2).join(', ') },
    }),
  }
  const gq = {
    part: (s: Sent): Ask | null => {
      const g = gapOf(s, r)
      return (
        g && {
          t: 'part',
          id: id(),
          item: s.g,
          skill: 'recall',
          recall: true,
          ask: 'Which small word fits?',
          q: { en: s.en, ...asked(s) },
          ...g,
          show: s.m,
          snd: s.id,
        }
      )
    },
    tiles: (s: Sent): Ask | null => {
      const t = tilesOf(s.m)
      if (t.length < 2) return null
      // one extra tile: a word of this sentence with a particle that cannot go there
      const g = gapOf(s, r)
      const extra =
        g &&
        `${g.before
          .split(' ')
          .at(-1)!
          .split(/[。、]/)
          .at(-1)!}${g.opts[(g.ans + 1) % g.opts.length]}`
      const all = extra && !t.join(' ').split(' ').includes(extra) ? [...t, extra] : t
      let m = mix(all, r)
      if (m.join() === all.join()) m = [...all.slice(1), all[0]!]
      return {
        t: 'tiles',
        id: id(),
        item: s.g,
        skill: 'recall',
        recall: true,
        ask: 'Build the sentence',
        q: { en: s.en, ...asked(s) },
        tiles: m,
        ok: plain(s.m).replace(/[。、]/g, ''),
        also: otherOrders(s.m, s.g).map((x) => plain(x).replace(/[。、]/g, '')),
        show: s.m,
        snd: s.id,
      }
    },
    type: (s: Sent): Ask => ({
      t: 'type',
      id: id(),
      item: s.g,
      skill: 'recall',
      recall: true,
      // the English does not show which style is meant
      ask: CASUAL.has(s.g) ? 'Say it in casual Japanese' : 'Say it in Japanese',
      q: { en: s.en, ...asked(s) },
      ok: [plain(s.m), spaced(s.m)],
      also: sayable(s.m, s.g),
      sent: true,
      reads: readsOf(s.m, pool.words),
      show: s.m,
      snd: s.id,
    }),
    mean: (s: Sent): Ask => {
      const bad = mix(
        u.sents.filter((x) => x.en !== s.en && !(s.hi && x.hi === s.hi)),
        r,
      ).slice(0, 2)
      const { opts, ans } = place(s, bad, r)
      return {
        t: 'pick',
        id: id(),
        item: s.g,
        skill: 'hear',
        recall: false,
        ask: 'What does it mean?',
        q: { m: s.m, snd: s.id },
        opts: opts.map((o) => ({ id: o.id, en: o.en, ...hi(o) })),
        ans,
      }
    },
  }
  return { kq, wq, jq, gq, produce, silent, twin }
}

// say a sentence with the voice. `other` is built instead when that cannot be done
function echoOf(s: Sent, other: Sent, u: UnitFile, pool: Pool): Step {
  // a maker of its own, so the rest of the lesson keeps its order
  const { gq } = maker(u, pool, seeded(`swap:${s.id}`))
  const q = gq.tiles(other) ?? gq.part(other) ?? gq.type(other)
  const swap: Ask = { ...q, id: `echo_${s.id}x`, free: true }
  return {
    t: 'echo',
    id: `echo_${s.id}`,
    item: s.g,
    ask: 'Say it with the voice',
    q: { m: s.m, en: s.en, ...asked(s) },
    snd: s.id,
    noEar: swap,
    noVoice: swap,
  }
}

// the sentences in a line, to see that two lines share one
const said = (m: string) =>
  plain(m)
    .split(/[。？?！!]/)
    .filter(Boolean)

// hear a line of the unit's conversation and pick what comes next
export function replies(u: UnitFile, r: Rnd): Ask[] {
  const lines = u.talk?.lines ?? []
  return lines.slice(0, -1).flatMap((a, i) => {
    const b = lines[i + 1]!
    if (a.who === b.who) return []
    const seen = new Set([plain(a.m), plain(b.m)])
    // a line that repeats a greeting of either would be a fair reply too
    const near = new Set([...said(a.m), ...said(b.m)])
    const bad = mix(lines, r)
      .filter(
        (x) =>
          !a.fair?.includes(x.id) &&
          !said(x.m).some((s) => near.has(s)) &&
          !seen.has(plain(x.m)) &&
          seen.add(plain(x.m)),
      )
      .slice(0, 2)
    // a short talk may have one fair wrong line only, and two choices are better than none
    if (!bad.length) return []
    const { opts, ans } = place(b, bad, r)
    const q = {
      t: 'pick' as const,
      id: `re_${a.id}`,
      item: a.id,
      skill: 'hear' as const,
      recall: false,
      once: true as const,
      ask: 'Hear it. What would you reply?',
      q: { m: a.m, snd: a.id },
      opts: opts.map((o) => ({ id: o.id, m: o.m, snd: o.id })),
      ans,
    }
    // the line is read instead, and no choice speaks
    const noEar: Ask = {
      ...q,
      id: `${q.id}x`,
      skill: 'read',
      ask: 'What would you reply?',
      q: { m: a.m },
      opts: opts.map((o) => ({ id: o.id, m: o.m })),
    }
    return { ...q, noEar }
  })
}

// the Japanese pieces a pattern is made of
const pieces = (pat: string): string[] => pat.match(/[ぁ-ヿ一-龥]+/g) ?? []

const TEIRU = /[てで]い(る|ます|ました|ません)/
// rules whose sentences hold a plain verb, so these three are never wrong for them
const PLAIN_RULES = new Set(['dictionary_form', 'ta_form', 'plain_form', 'relative_clause'])
const PLAINLY = new Set([
  'koto_ga_dekiru',
  'no_ga_suki',
  'mae_ni',
  'tsumori',
  'ta_koto_ga_aru',
  'tari',
  'ato_de',
  'hou_ga_ii',
  'toki',
  'node',
  'deshou',
  'n_desu',
  'to_omoimasu',
  'relative_clause',
  'to_itte_imashita',
])

// rules that a sentence can follow without showing the letters of their pattern
const HOLDS: Record<string, (said: string, words: readonly Word[]) => boolean> = {
  counters: (s) => /[一二三四五六七八九十百千万何][つ人本枚匹冊台個円時分歳階杯度回年月]/.test(s),
  arimasu_imasu: (s) => /(が|誰も|何も)[^てで。、]*(あり|い)ま(す|した|せん)/.test(s),
  te_iru_now: (s) => TEIRU.test(s),
  te_iru_state: (s) => TEIRU.test(s),
  // the polite present, when the sentence has its past
  masu: (s) => /ました|ませんでした/.test(s),
  adj_noun: (s, words) =>
    words.some(
      (w) =>
        (w.pos === 'i_adjective' && new RegExp(`${w.w}[のァ-ヶ一-龥]`).test(s)) ||
        (w.pos === 'na_adjective' && s.includes(`${w.w}な`)),
    ),
}

// after a missed grammar question: name the rule it was built on
function ruled(q: Ask, g: Gram, all: readonly Gram[], words: readonly Word[], r: Rnd): Ask {
  if (q.t === 'match' || !('show' in q)) return q
  // a particle that the rule does not mention was broken by another rule
  if (q.t === 'part' && !pieces(g.pat).includes(q.opts[q.ans]!)) return q
  const said = plain(q.show)
  // a wrong choice must not be something the sentence also does
  const bad = mix(
    [...new Map(all.map((x) => [x.id, x])).values()].filter(
      // the present form of a past rule is in the sentence too
      (x) =>
        x.id !== g.id &&
        !g.id.startsWith(`${x.id}_`) &&
        x.en !== g.en &&
        !pieces(x.pat).some((p) => said.includes(p)) &&
        !HOLDS[x.id]?.(said, words) &&
        !(PLAINLY.has(g.id) && PLAIN_RULES.has(x.id)),
    ),
    r,
  ).slice(0, 2)
  if (bad.length < 2) return q
  const { opts, ans } = place(g, bad, r)
  const then: Ask = {
    t: 'pick',
    id: `${q.id}_rule`,
    item: g.id,
    skill: 'recall',
    recall: false,
    free: true,
    ask: 'Which rule was it?',
    q: { m: q.show },
    opts: opts.map((o) => ({ id: o.id, pat: o.pat, en: o.en })),
    ans,
  }
  return { ...q, then }
}

// a new item, with the questions about it in the order they get harder
interface Plan {
  meet: Step
  notice: Step[]
  one: Step
  two: Step
  use?: Step[]
}

export function newLesson(row: LessonRow, u: UnitFile, pool: Pool, seed = row.id): Step[] {
  const r = seeded(seed)
  // kana from this very lesson can be read by its end
  const m = maker(u, { ...pool, kana: new Set([...pool.kana, ...row.kana]) }, r)
  const plans: Plan[] = []
  const meet = (of: 'kana' | 'word' | 'kanji' | 'gram', item: string): Step => ({
    t: 'meet',
    id: `m_${item}`,
    of,
    item,
  })
  for (const ch of row.kana) {
    const k = u.kana.find((x) => x.ch === ch)
    if (!k) continue
    // small tsu and the long bar are heard inside words, so they are met and written only
    if (m.silent(k))
      plans.push({ meet: meet('kana', k.id), notice: [], one: m.kq.trace(k, true), two: m.kq.trace(k, false) })
    else
      plans.push({
        meet: meet('kana', k.id),
        notice: [m.kq.hear(k)],
        one: m.kq.say(k),
        two: m.kq.say(k),
        ...(k.ch.length === 1 && { use: [m.kq.trace(k, true)] }),
      })
  }
  for (const i of row.words) {
    const w = u.words.find((x) => x.id === i)!
    const typed = m.produce(w).t === 'type'
    plans.push({
      meet: meet('word', i),
      notice: [m.wq.mean(w), m.twin(w)].filter((q) => q !== null),
      one: m.wq.word(w),
      two: typed ? m.wq.type(w) : m.wq.word(w),
    })
  }
  for (const c of row.kanji) {
    const k = u.kanji.find((x) => x.ch === c)!
    plans.push({
      meet: meet('kanji', k.id),
      notice: [m.jq.mean(k)],
      one: m.jq.pick(k),
      two: m.jq.pick(k),
      use: [m.jq.write(k, true)],
    })
  }
  for (const g of row.gram) {
    const s = u.sents.filter((x) => x.g === g)
    const rule = u.gram.find((x) => x.id === g)!
    const all = [...u.gram, ...(pool.gram ?? [])]
    const miss = (q: Ask) => ruled(q, rule, all, pool.words, r)
    const qs = s.flatMap((x) => [m.gq.tiles(x), m.gq.part(x)].filter((q) => q !== null))
    const a = miss(qs[0] ?? m.gq.type(s[0]!))
    // one sentence of the lesson is said aloud
    const echo: Step[] = g === row.gram[0] ? [echoOf(s[0]!, s.at(-1)!, u, pool)] : []
    plans.push({
      meet: meet('gram', g),
      notice: [m.gq.mean(s[0]!), ...echo],
      one: a,
      two: miss(qs[1] ?? m.gq.type(s.at(-1)!)),
      use: [...qs.slice(2, 3).map(miss), ...formAsks(g, pool, r, 2)],
    })
  }
  // small groups: meet, notice, and only later recall
  const size = row.kana.length ? 4 : 3
  const out: Step[] = []
  let wait: Plan[] = []
  const later: Step[] = []
  for (let i = 0; i < plans.length; i += size) {
    const g = plans.slice(i, i + size)
    for (const p of g) out.push(p.meet, ...p.notice)
    out.push(
      ...mix(
        wait.map((p) => p.one),
        r,
      ),
    )
    wait = g
    later.push(...g.flatMap((p) => p.use ?? []))
  }
  // the last group waits behind the writing and the sentences
  const ones = wait.map((p) => p.one)
  out.push(...(later.length ? later : []), ...ones)
  const pairs = matchOf(row, u, pool, r)
  if (pairs) out.push(pairs)
  const twos = mix(
    plans.map((p) => p.two),
    r,
  )
  // the item just asked should not open the last round
  const lastItem = (ones.at(-1) as Ask | undefined)?.item
  if (twos.length > 2 && (twos[0] as Ask).item === lastItem) twos.push(twos.shift()!)
  out.push(...twos)
  return spread(out)
}

// five pairs from this lesson, filled up from what came before
function matchOf(row: LessonRow, u: UnitFile, pool: Pool, r: Rnd): Ask | null {
  const signs = row.kana.flatMap((c) => u.kana.filter((k) => k.ch === c && k.kind !== 'mark'))
  const own = row.words.map((i) => u.words.find((w) => w.id === i)!)
  const later = new Set(u.lessons.slice(u.lessons.findIndex((l) => l.id === row.id) + 1).flatMap((l) => l.words))
  const before = pool.words.filter((w) => !later.has(w.id))
  const all: (Pair & { item: string; word?: Word })[] =
    signs.length >= 5
      ? mix(signs, r).map((k) => ({ item: k.id, m: k.ch, en: k.ro }))
      : [...mix(own, r), ...mix(before, r)].map((w) => ({ item: w.id, m: wm(w), en: w.en, word: w, ...hi(w) }))
  const five: typeof all = []
  // two words that could answer for each other are never both on the screen
  const taken = (p: (typeof all)[number]) =>
    five.some((o) => o.m === p.m || o.en === p.en || (o.word && p.word && clash(o.word, p.word)))
  for (const p of all) if (five.length < 5 && !taken(p)) five.push(p)
  if (five.length < 5 || !(signs.length || own.length)) return null
  return {
    t: 'match',
    id: 'match',
    item: five[0]!.item,
    skill: 'read',
    recall: false,
    ask: 'Match the pairs',
    q: {},
    pairs: five.map((p) => ({ m: p.m, en: p.en, ...hi(p) })),
    right: mix([0, 1, 2, 3, 4], r),
  }
}

// at least two other questions between two about the same item
function spread(steps: Step[]): Step[] {
  const out: Step[] = []
  const rest = [...steps]
  const item = (s: Step) => s.item
  while (rest.length) {
    const near = out.slice(-2)
    let k = rest.findIndex(
      (s) => s.t === 'meet' || s.t === 'echo' || !s.recall || !near.some((n) => item(n) === item(s)),
    )
    // never ask before the item has been met
    if (k > 0 && rest.slice(0, k).some((s) => s.t === 'meet' && item(s) === item(rest[k]!))) k = 0
    out.push(...rest.splice(Math.max(0, k), 1))
  }
  return out
}

// the unit check, also used to test out: ten questions over the whole unit
export function checkLesson(u: UnitFile, pool: Pool, seed: string, count = 10): Ask[] {
  const r = seeded(seed)
  const m = maker(u, pool, r)
  const signs = mix(
    u.kana.filter((k) => !m.silent(k)),
    r,
  ).map((k, i) => (i % 2 ? m.kq.hear(k) : m.kq.say(k)))
  const words = mix(u.words, r).map((w, i) =>
    i % 3 === 0 ? m.wq.mean(w) : i % 3 === 1 && /[一-龥]/.test(w.w) ? m.wq.read(w) : m.produce(w),
  )
  const kanji = mix(u.kanji, r).map((k) => m.jq.pick(k))
  const gram = mix(u.sents, r).flatMap((s, i) => {
    const q = i % 2 ? m.gq.part(s) : m.gq.tiles(s)
    return q ? [q] : []
  })
  // changing a form is grammar too
  gram.splice(1, 0, ...u.gram.flatMap((g) => formAsks(g.id, pool, r, 1)).slice(0, 2))
  // take turns, so each kind is in the check
  // two replies from the unit's conversation are enough
  const talk = mix(replies(u, r), r).slice(0, 2)
  const piles = [signs, words, gram, kanji, talk].filter((p) => p.length)
  const out: Ask[] = []
  while (out.length < count && piles.some((p) => p.length))
    for (const p of piles) if (out.length < count && p.length) out.push(p.shift()!)
  return out
}
export const PASS = 0.8

// one question for a card that is due
export function reviewAsk(item: string, skill: Skill, u: UnitFile, pool: Pool, seed: string): Ask | null {
  const r = seeded(seed)
  const m = maker(u, pool, r)
  let q: Ask | null = null
  const k = u.kana.find((x) => x.id === item)
  const w = u.words.find((x) => x.id === item)
  const j = u.kanji.find((x) => x.id === item)
  if (k) q = skill === 'hear' ? m.kq.hear(k) : skill === 'write' ? m.kq.trace(k, false) : m.kq.say(k)
  else if (w)
    q =
      skill === 'hear'
        ? canRead(w.k, pool.kana)
          ? m.wq.dict(w)
          : m.wq.mean(w)
        : skill === 'read'
          ? m.wq.read(w)
          : m.produce(w)
  else if (j) q = skill === 'write' ? m.jq.write(j, false) : skill === 'read' ? m.jq.mean(j) : m.jq.pick(j)
  else {
    const s = mix(
      u.sents.filter((x) => x.g === item),
      r,
    )[0]
    if (s)
      q =
        skill === 'hear' ? m.gq.mean(s) : r() < 0.5 ? (m.gq.part(s) ?? m.gq.tiles(s)) : (m.gq.tiles(s) ?? m.gq.part(s))
    q ??= s ? m.gq.type(s) : null
    // now and then the form itself is what comes back
    if (skill !== 'hear' && r() < 0.34) q = formAsks(item, pool, r, 1)[0] ?? q
  }
  if (!q) return null
  const id = `${item}:${skill}`
  // a swap is practice: the listening card waits until it can be heard
  const noEar = 'noEar' in q && q.noEar ? { ...q.noEar, id: `${id}x`, free: true as const } : undefined
  return { ...q, skill, id, ...(noEar && { noEar }) }
}

export type { Gram }
