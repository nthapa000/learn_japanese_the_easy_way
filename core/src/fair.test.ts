// found by playing units 1 to 16: a right answer must never be marked wrong, and a wrong choice must be wrong
import type { UnitFile } from '@n5/content'
import { resolve } from 'node:path'
import { describe, expect, it } from 'vitest'
import { load, make } from '../../content/src/make.ts'
import { plain } from './ja.ts'
import { formAsks, formsOf } from './forms.ts'
import { gapOf, maker, newLesson, replies, tilesOf, wrong, type Ask, type Pool } from './lesson.ts'
import { otherOrders } from './order.ts'
import { judge, whyWrong } from './player.ts'
import { seeded } from './rnd.ts'

const { index, files } = make(load(resolve(import.meta.dirname, '../../content')))
const units = index.units.map((u) => JSON.parse(files[index.files[`unit-${u.n}`]!]!) as UnitFile)
const all = units.flatMap((u) => u.words)
const pool: Pool = { words: all, kana: new Set(units.flatMap((u) => u.kana.map((k) => k.ch))) }
const word = (k: string, en: string) => all.find((w) => w.k === k && w.en === en)!
const typed = (k: string, en: string) => maker(units.at(-1)!, pool, seeded('a')).wq.type(word(k, en))

describe('a typed word', () => {
  const right = (k: string, en: string, got: string) => judge(typed(k, en), got)
  it('may be any word with that meaning', () => {
    expect(right('し', 'four', 'よん')).toBe(true)
    expect(right('よん', 'four', 'shi')).toBe(true)
    expect(right('ゼロ', 'zero', 'れい')).toBe(true)
    expect(right('ラジカセ', 'radio cassette player', 'ラジオカセット')).toBe(true)
    expect(right('わたし', 'I, me', 'わたくし')).toBe(true)
    expect(right('はい', 'yes', 'ええ')).toBe(true)
  })
  it('may be a word whose meaning holds all of this one', () => {
    expect(right('そば', 'beside', 'よこ')).toBe(true)
    expect(right('あそこ', 'over there', 'むこう')).toBe(true)
    expect(right('よこ', 'side, beside', 'そば')).toBe(false)
    expect(right('いしゃ', 'doctor', 'せんせい')).toBe(false)
  })
  it('must still fit a note in the question', () => {
    expect(right('わたくし', 'I, me (very formal)', 'わたし')).toBe(false)
    expect(right('ええ', 'yes (softer)', 'はい')).toBe(false)
    expect(right('おおきい', 'big', 'おおきな')).toBe(false)
    expect(right('し', 'four', 'ご')).toBe(false)
  })
})

describe('a note that makes it another word', () => {
  it('keeps that word out', () => {
    const right = (k: string, en: string, got: string) => judge(typed(k, en), got)
    expect(right('えいが', 'film', 'フィルム')).toBe(false)
    expect(right('あげる', 'to give', 'くれる')).toBe(false)
    expect(right('よん', 'four', 'よっつ')).toBe(false)
    expect(right('だれ', 'who', 'どなた')).toBe(true)
    expect(right('あかい', 'red', 'あか')).toBe(true)
  })
  it('keeps out a word that only shares the English', () => {
    const right = (k: string, en: string, got: string) => judge(typed(k, en), got)
    expect(right('いつ', 'when', 'とき')).toBe(false)
    expect(right('でかける', 'to go out', 'きえる')).toBe(false)
    expect(right('はんぶん', 'half', 'はん')).toBe(false)
  })
})

describe('another word order', () => {
  const also = (m: string, g = '') => otherOrders(m, g).map((x) => plain(x))
  it('moves whole phrases, never the end of the sentence', () => {
    expect(also('バスで {学校|がっこう}へ {行|い}きます。')).toEqual(['学校へバスで行きます。'])
    expect(also('{机|つくえ}の {上|うえ}に {本|ほん}が あります。')).toEqual(['本が机の上にあります。'])
    expect(also('{時々|ときどき} {本|ほん}を {読|よ}みます。')).toEqual(['本を時々読みます。'])
    expect(also('{友達|ともだち}と {駅|えき}へ {行|い}きます。', 'to_with')).toEqual(['駅へ友達と行きます。'])
  })
  it('keeps a first topic, and the two halves of a pair, where they are', () => {
    expect(also('{先生|せんせい}は {教室|きょうしつ}に います。')).toEqual([])
    expect(also('コーヒーと ケーキを ください。', 'to_noun')).toEqual([])
    expect(also('{月曜日|げつようび}から {金曜日|きんようび}まで {働|はたら}きます。')).toEqual([])
  })
  it('gives up on anything it cannot place', () => {
    expect(also('{母|はは}が {作|つく}った {料理|りょうり}を {食|た}べます。')).toEqual([])
    expect(also('{本|ほん}を {読|よ}んで {家|いえ}で {寝|ね}ます。')).toEqual([])
    expect(also('どれが {先生|せんせい}の {本|ほん}ですか。')).toEqual([])
    expect(also('ここで {食|た}べては いけません。')).toEqual([])
    expect(also('{服|ふく}を {買|か}いに {行|い}きます。', 'ni_iku_purpose')).toEqual([])
    expect(also('{映画|えいが}を {見|み}ました。それから、ご{飯|はん}を {食|た}べました。')).toEqual([])
    expect(also('{家|いえ}に {帰|かえ}って、ご{飯|はん}を {食|た}べて、{寝|ね}ました。')).toEqual([])
  })
  it('is accepted when typed, and never quoted back', () => {
    const u = units[12]!
    const s = u.sents.find((x) => plain(x.m) === 'バスで学校へ行きます。')!
    const q = maker(u, pool, seeded('a')).gq.type(s)
    expect(judge(q, '学校へバスで行きます')).toBe(true)
    // a slip in the other order is answered with the sentence of the course
    expect(whyWrong(q, '学校へバスで行きました') ?? '').not.toContain('学校へバスで')
    expect((q as Extract<Ask, { t: 'type' }>).ok.join()).not.toContain('学校へバスで')
  })
  it('is accepted from the tiles', () => {
    const u = units[12]!
    const s = u.sents.find((x) => plain(x.m) === 'バスで学校へ行きます。')!
    const q = maker(u, pool, seeded('a')).gq.tiles(s) as Extract<Ask, { t: 'tiles' }>
    const at = (t: string) => q.tiles.findIndex((x) => plain(x) === t)
    expect(judge(q, ['バスで', '学校へ', '行きます'].map(at))).toBe(true)
    expect(judge(q, ['学校へ', 'バスで', '行きます'].map(at))).toBe(true)
    expect(judge(q, ['行きます', 'バスで', '学校へ'].map(at))).toBe(false)
  })
})

describe('tiles', () => {
  it('cut a sentence of two halves at the comma, so there is something to put in order', () => {
    expect(tilesOf('{少|すこ}し {高|たか}いけど、おいしいです。').map((x) => plain(x))).toEqual([
      '少し',
      '高いけど',
      'おいしいです',
    ])
  })
})

describe('wrong choices', () => {
  // the same sentence in both places, such as a greeting, would answer as well as the right line
  const said = (m: string) =>
    plain(m)
      .split(/[。？?！!]/)
      .filter(Boolean)
  it('never offer a reply that repeats a sentence of what was said or of the answer', () => {
    for (const u of units.slice(0, 24))
      for (const q of replies(u, seeded(`r${u.n}`)) as Extract<Ask, { t: 'pick' }>[]) {
        const near = new Set([...said(q.q.m!), ...said(q.opts[q.ans]!.m!)])
        q.opts.forEach(
          (o, i) =>
            i !== q.ans &&
            expect(
              said(o.m!).filter((x) => near.has(x)),
              `${u.n}`,
            ).toEqual([]),
        )
      }
  })
  // judged by reading the conversations: nothing in the words shows it
  it('never offer a line that would answer just as well', () => {
    const not: Record<string, string[]> = {
      'c_m04-1': ['c_m04-4', 'c_m04-3'],
      'c_m05-2': ['c_m05-5'],
      'c_m07-2': ['c_m07-5'],
      'c_m07-3': ['c_m07-2'],
      'c_m08-1': ['c_m08-4'],
      'd14-1': ['d14-4'],
      'd14-3': ['d14-2'],
      'd18-1': ['d18-4'],
      'd19-2': ['d19-4'],
      'd21-1': ['d21-4'],
      'd21-2': ['d21-1'],
      'd21-3': ['d21-1'],
      'd22-3': ['d22-2'],
    }
    for (const u of units.slice(0, 24))
      for (let i = 0; i < 20; i++)
        for (const q of replies(u, seeded(`f${i}`)) as Extract<Ask, { t: 'pick' }>[])
          for (const o of q.opts) expect(not[q.item] ?? []).not.toContain(o.id)
  })
  it('leave every talk something to reply to, with two choices where no third is fair', () => {
    for (const u of units.slice(0, 24)) expect(replies(u, seeded('n')).length, `${u.n}`).toBeGreaterThan(0)
  })
  it('never name the plain form of a past rule as the other answer', () => {
    const u = units[15]!
    const row = u.lessons.find((l) => l.gram.includes('i_adj_past'))!
    const gram = units.slice(0, 16).flatMap((x) => x.gram)
    for (let i = 0; i < 40; i++)
      for (const s of newLesson(row, u, { ...pool, gram }, `s${i}`))
        if ('then' in s && s.then?.item === 'i_adj_past')
          expect((s.then as Extract<Ask, { t: 'pick' }>).opts.map((o) => o.id)).not.toContain('i_adj')
  })
})

// from here on: found by playing units 17 to 24
const sent = (n: number, t: string) => units[n - 1]!.sents.find((x) => plain(x.m) === t)!
const make17 = (n: number) => maker(units[n - 1]!, pool, seeded('a'))
const said17 = (n: number, t: string) => make17(n).gq.type(sent(n, t))

describe('a typed word, further on', () => {
  const right = (k: string, en: string, got: string) => judge(typed(k, en), got)
  it('is not one that only shares the English', () => {
    expect(right('しつもん', 'question', 'もんだい')).toBe(false)
    expect(right('クラス', 'class', 'じゅぎょう')).toBe(false)
    expect(right('にぎやか', 'lively', 'げんき')).toBe(false)
  })
  it('may be written with the other kanji of the same word', () => {
    expect(right('みる', 'to watch (a film or show)', '見る')).toBe(true)
  })
  it('may carry the small word its meaning names, and the question does not show it', () => {
    const q = typed('いっしょ', 'together (used as 一緒に)') as Extract<Ask, { t: 'type' }>
    expect(judge(q, 'いっしょに')).toBe(true)
    expect(judge(q, '一緒に')).toBe(true)
    expect(judge(q, '一緒')).toBe(true)
    expect(q.q.en).toBe('together')
  })
})

describe('two words read the same', () => {
  const right = (k: string, en: string, got: string) => judge(typed(k, en), got)
  it('are not two ways to write one word', () => {
    expect(right('あつい', 'hot (weather)', '熱い')).toBe(false)
    expect(right('あつい', 'hot (to touch)', '暑い')).toBe(false)
    expect(right('とる', 'to take (a photo)', '取る')).toBe(false)
  })
  it('keep their own forms', () => {
    const forms = formsOf(
      units,
      units.flatMap((u) => u.lessons),
    ).filter((f) => f.h === '撮る')
    const [q] = formAsks('te_kudasai', { forms, words: all }, seeded('a'), 1)
    expect(judge(q!, '撮って')).toBe(true)
    expect(judge(q!, '取って')).toBe(false)
  })
})

describe('a form of 観る', () => {
  it('may be written with 見', () => {
    const forms = formsOf(
      units,
      units.slice(0, 21).flatMap((u) => u.lessons),
    ).filter((f) => f.h === '観る')
    const [q] = formAsks('te_kudasai', { forms, words: all }, seeded('a'), 1)
    expect(judge(q!, '見て')).toBe(true)
    expect(q!.show).toBe('{観て|みて}')
  })
})

describe('a typed sentence', () => {
  it('may use に where the course has へ, and the other way at 家', () => {
    expect(judge(said17(19, '日本へ行きたいです。'), '日本に行きたいです')).toBe(true)
    expect(judge(said17(13, '八時に家に帰ります。'), '八時に家へ帰ります')).toBe(true)
    // a time takes no へ
    expect(judge(said17(13, '八時に家に帰ります。'), '八時へ家に帰ります')).toBe(false)
  })
  it('changes only the small word, never the へ inside a word', () => {
    expect(judge(said17(17, '私は料理が下手です。'), 'わたしはりょうりがにたです')).toBe(false)
  })
  it('may use the other polite ending of the same thing', () => {
    expect(judge(said17(19, '今日は何も食べたくないです。'), '今日は何も食べたくありません')).toBe(true)
    expect(judge(said17(24, '薬を飲まなければなりません。'), '薬を飲まなくてはいけません')).toBe(true)
    expect(judge(said17(24, '明日早く起きなくてはいけません。'), '明日早く起きなければなりません')).toBe(true)
  })
  it('may ask why with なぜ', () => {
    const q = said17(17, 'どうして食べませんか。嫌いだからです。')
    expect(judge(q, 'なぜ食べませんか。嫌いだからです')).toBe(true)
  })
})

describe('another word order, further on', () => {
  const also = (n: number, t: string) => otherOrders(sent(n, t).m, sent(n, t).g).map((x) => plain(x))
  it('is found in a question, a suggestion and a verb of two words', () => {
    expect(also(18, '一緒に映画を見ませんか。')).toEqual(['映画を一緒に見ませんか。'])
    expect(also(23, 'ここでたばこを吸ってはいけません。')).toEqual(['たばこをここで吸ってはいけません。'])
    expect(also(22, '今ご飯を食べています。')).toEqual(['ご飯を今食べています。'])
    expect(also(17, '漢字が少し分かります。')).toEqual(['少し漢字が分かります。'])
  })
})

describe('tiles, further on', () => {
  const cut = (n: number, t: string) => tilesOf(sent(n, t).m).map((x) => plain(x))
  it('cut after a linking part and between two sentences', () => {
    expect(cut(21, '手を洗ってから、食べます。')).toEqual(['手を', '洗ってから', '食べます'])
    expect(cut(21, '朝起きて、シャワーを浴びます。')).toEqual(['朝', '起きて', 'シャワーを', '浴びます'])
    expect(cut(17, 'どうして食べませんか。嫌いだからです。')).toEqual(['どうして', '食べませんか', '嫌いだからです'])
  })
  it('never give the spare away by its comma', () => {
    for (let i = 0; i < 40; i++)
      for (const t of ['家に帰って、ご飯を食べて、寝ました。', '朝起きて、シャワーを浴びます。']) {
        const q = maker(units[20]!, pool, seeded(`c${i}`)).gq.tiles(sent(21, t)) as Extract<Ask, { t: 'tiles' }>
        expect(q.tiles.join()).not.toContain('、')
      }
  })
  it('never offer に, which also works, for the を of a photograph', () => {
    for (let i = 0; i < 40; i++)
      for (const t of ['写真を撮ってもいいですか。', '写真を撮ってくださいませんか。']) {
        const s = units.flatMap((u) => u.sents).find((x) => plain(x.m) === t)!
        const g = gapOf(s, seeded(`p${i}`))!
        expect(g.opts).not.toContain('に')
      }
  })
})

describe('which rule was it', () => {
  it('never names a second rule that the sentence also follows', () => {
    const gram = units.slice(0, 24).flatMap((x) => x.gram)
    const never: [number, string, string][] = [
      [20, 'dake', 'counters'],
      [20, 'gurai', 'counters'],
      [20, 'counters', 'arimasu_imasu'],
      [20, 'counters', 'masu'],
      [19, 'no_pronoun', 'adj_noun'],
      [19, 'ga_hoshii', 'adj_noun'],
    ]
    for (const [n, own, other] of never) {
      const u = units[n - 1]!
      const row = u.lessons.find((l) => l.gram.includes(own))!
      for (let i = 0; i < 60; i++)
        for (const s of newLesson(row, u, { ...pool, gram }, `w${i}`))
          if ('then' in s && s.then?.item === own) {
            // only the sentences the other rule holds for
            const q = plain((s.then as Extract<Ask, { t: 'pick' }>).q.m!)
            const holds: Record<string, RegExp> = {
              counters: /一つ|十分|時間/,
              arimasu_imasu: /猫が/,
              masu: /ました/,
              adj_noun: /赤いの|新しい靴/,
            }
            if (holds[other]!.test(q))
              expect(
                (s.then as Extract<Ask, { t: 'pick' }>).opts.map((o) => o.id),
                q,
              ).not.toContain(other)
          }
    }
  })
})

describe('a wrong word', () => {
  it('is never 洋服 for 服, which means clothes too', () => {
    const three = [word('ふく', 'clothes'), word('ようふく', 'western clothes'), word('くつ', 'shoes')]
    expect(wrong(three[0]!, three, 2, seeded('y')).map((x) => x.k)).toEqual(['くつ'])
  })
})

// from here on: found by playing units 25 to 32
const at = (t: string) => {
  const n = units.findIndex((u) => u.sents.some((x) => plain(x.m) === t))
  const u = units[n]!
  return { u, n, s: sent(n + 1, t), m: maker(u, pool, seeded('a')) }
}
const asTyped = (t: string) => at(t).m.gq.type(at(t).s)

describe('a sentence typed partly in kanji', () => {
  const right = (t: string, got: string) => judge(asTyped(t), got)
  it('is right, whichever words the learner converts', () => {
    expect(right('猫の方が好きです。', '猫のほうが好きです')).toBe(true)
    expect(right('多分来るでしょう。', 'たぶん来るでしょう')).toBe(true)
    expect(right('寝る前に歯を磨きます。', '寝るまえに歯をみがきます')).toBe(true)
  })
  it('may use the kanji of a word the course writes in kana', () => {
    expect(right('このかばんは高すぎます。', 'この鞄は高過ぎます')).toBe(true)
    expect(right('昨日食べすぎました。', '昨日食べ過ぎました')).toBe(true)
  })
  it('is still wrong with a kanji of another word', () => {
    expect(right('日本の夏は暑いです。でも、楽しいです。', '日本の夏は熱いです。でも、楽しいです')).toBe(false)
    expect(right('電車はバスより速いです。', '電車はバスより早いです')).toBe(false)
    // 貼る is read はる, as 春 is
    expect(right('季節の中で春が一番好きです。', 'きせつのなかで貼るがいちばんすきです')).toBe(false)
  })
  it('takes a kanji only where the sentence has it', () => {
    // 二 reads に, 歯 reads は, 四 reads し, 九 reads く
    expect(right('毎朝六時に起きます。', '毎朝六時二起きます')).toBe(false)
    expect(right('私は歯が痛いです。', 'わたし歯はがいたいです')).toBe(false)
    expect(right('はじめまして。リナです。', 'はじめま四てリナです')).toBe(false)
    expect(right('コーヒーを一つください。', 'コーヒーを一つ九ださい')).toBe(false)
    expect(right('コーヒーを一つください。', 'コーヒーを一つ下さい')).toBe(true)
    expect(right('私は歯が痛いです。', 'わたしは歯がいたいです')).toBe(true)
  })
  it('may write a date in digits', () => {
    expect(right('誕生日は七月五日です。', '誕生日は7月5日です')).toBe(true)
    expect(right('試験は十二月六日です。', '試験は12月6日です')).toBe(true)
  })
})

describe('a word typed, in the last units', () => {
  const right = (k: string, en: string, got: string) => judge(typed(k, en), got)
  it('may be the other common word for it', () => {
    expect(right('でも', 'but', 'しかし')).toBe(true)
    expect(right('しかし', 'however', 'でも')).toBe(true)
    expect(right('また', 'again', 'もう一度')).toBe(true)
    expect(right('すぐに', 'at once', 'すぐ')).toBe(true)
  })
  it('may be written as the dictionary writes it, or a day in digits', () => {
    expect(right('はる', 'to stick, to paste', '貼る')).toBe(true)
    expect(right('ついたち', '1st of the month', '1日')).toBe(true)
    expect(right('はつか', '20th; twenty days', '20日')).toBe(true)
  })
  it('is not the dictionary spelling of another word', () => {
    // 外 is read そと here, and means outside
    expect(right('ほか', 'other', '外')).toBe(false)
  })
  it('never has a word that means the same among the wrong choices', () => {
    const three = [word('でも', 'but'), word('しかし', 'however'), word('だから', 'so, therefore')]
    expect(wrong(three[0]!, three, 2, seeded('y')).map((x) => x.k)).toEqual(['だから'])
  })
})

describe('plain style', () => {
  it('is named in the question, so a polite answer is not expected', () => {
    for (const t of ['明日は休みだ。', '昨日はどこへも行かなかった。', '毎日日本語を勉強する。'])
      expect((asTyped(t) as Extract<Ask, { t: 'type' }>).ask).toBe('Say it in casual Japanese')
    expect((asTyped('寒くなりました。') as Extract<Ask, { t: 'type' }>).ask).toBe('Say it in Japanese')
  })
})

describe('another word order, to the end of the course', () => {
  const also = (t: string) => otherOrders(at(t).s.m, at(t).s.g).map((x) => plain(x))
  it('is found before a plain verb, around もう and 誰も, and with や', () => {
    expect(also('毎日日本語を勉強する。')).toEqual(['日本語を毎日勉強する。'])
    expect(also('昨日友達と映画を見た。')).toContain('映画を友達と昨日見た。')
    expect(also('もう宿題をしましたか。')).toEqual(['宿題をもうしましたか。'])
    expect(also('部屋に誰もいません。')).toEqual(['誰も部屋にいません。'])
    expect(also('かばんの中に本やペンなどがあります。')).toEqual(['本やペンなどがかばんの中にあります。'])
  })
})

describe('a small word that also fits', () => {
  const offered = (t: string, p: string) =>
    Array.from({ length: 60 }, (_, i) => gapOf(at(t).s, seeded(`g${i}`))!)
      .filter((g) => g.opts[g.ans] === p && /^(本を|どちら)/.test(plain(g.after)))
      .flatMap((g) => g.opts)
  it('is not に after a weekday, nor で before どちら', () => {
    expect(offered('日曜日は本を読んだり、散歩したりします。', 'は')).not.toContain('に')
    expect(offered('犬と猫とどちらが好きですか。', 'と')).not.toContain('で')
  })
})

describe('tiles, to the end of the course', () => {
  const cut = (t: string) => tilesOf(at(t).s.m).map((x) => plain(x))
  it('cut after 時 and いいえ with a comma', () => {
    expect(cut('子供の時、この町に住んでいました。')).toEqual(['子供の', '時', 'この町に', '住んで', 'いました'])
    expect(cut('いいえ、まだしていません。')).toEqual(['いいえ', 'まだ', 'して', 'いません'])
  })
})

describe('which rule was it, to the end of the course', () => {
  it('never names a second rule that the sentence also follows', () => {
    const gram = units.flatMap((x) => x.gram)
    const never: [string, string[]][] = [
      ['no_ga_suki', ['dictionary_form', 'plain_form']],
      ['tsumori', ['dictionary_form', 'plain_form']],
      ['relative_clause', ['plain_form', 'ta_form']],
      ['to_itte_imashita', ['plain_form', 'te_iru_now', 'te_iru_state']],
      ['toki', ['te_iru_now', 'te_iru_state']],
      ['nani_ka_mo', ['arimasu_imasu']],
    ]
    for (const [own, others] of never) {
      const n = units.findIndex((u) => u.gram.some((g) => g.id === own))
      const u = units[n]!
      const row = u.lessons.find((l) => l.gram.includes(own))!
      for (let i = 0; i < 40; i++)
        for (const s of newLesson(row, u, { ...pool, gram }, `w${i}`))
          if ('then' in s && s.then?.item === own) {
            const q = plain((s.then as Extract<Ask, { t: 'pick' }>).q.m!)
            // only the sentences the other rules hold for
            const holds: Record<string, RegExp> = { to_itte_imashita: /言って/, toki: /住んで/, nani_ka_mo: /いません/ }
            if (holds[own] && !holds[own].test(q)) continue
            for (const o of others)
              expect(
                (s.then as Extract<Ask, { t: 'pick' }>).opts.map((x) => x.id),
                q,
              ).not.toContain(o)
          }
    }
  })
})

describe('a reply, in the last units', () => {
  it('is never offered as wrong when it answers too', () => {
    const not: Record<string, string> = { 'd26-2': 'd26-4', 'd31-3': 'd31-2', 'd32-3': 'd32-2' }
    for (const u of units.slice(24, 32))
      for (let i = 0; i < 20; i++)
        for (const q of replies(u, seeded(`f${i}`)) as Extract<Ask, { t: 'pick' }>[])
          for (const o of q.opts) expect(o.id).not.toBe(not[q.item])
  })
})
