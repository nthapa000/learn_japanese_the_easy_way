# N5 content review

Result: the Japanese in all 189 sentences and 24 dialogues is correct, and so is every furigana and kana reading. The problems are in word links, kana sound cues, some grammar notes, generated verb forms and glosses. Apply each vocab_ids fix to gloss_ids as well.

## Wrong

| File | ID | Problem | Exact fix |
|---|---|---|---|
| vocab | v0434 | いつ is shown as 何時, which reads なんじ | display: いつ |
| kanji | 時, 何 | Example "何時 (いつ) when" | 何時 (なんじ) what time |
| sentences (vocab_ids) | s0189 | 田中さん links to 三 | remove v0022 |
| sentences | s0011, 0044, 0066, 0072, 0133, 0135 | 日本語 links to 日本 + 五 "five" | v0134, v0025 → v0136 |
| sentences | s0123, 0124, 0128 | いけません links to 行く "to go" | remove v0248 |
| sentences | s0113, 0121 | 撮る links to 取る | v0514 → v0577 |
| sentences | s0149 | 速い links to 早い "early" | v0651 → v0650 |
| sentences | s0147, 0148, 0152 | ほう links to かた "person" | v0147 → v0647 |
| sentences | s0178 | 読み方 links to 方 "person" | v0147, v0222 → v0732 |
| sentences | s0084 | どうして links to どう + する | v0374, v0611 → v0409 |
| sentences | s0185 | それから links to それ "that" | v0152 → v0736 |
| sentences | s0112 | もう一度 links to もう "already" + 一 | v0709, v0020 → v0517 |
| sentences | s0003 | はじめまして links to 初め "beginning" | add はじめまして "nice to meet you" to vocab, link it |
| sentences | s0023-25, 0032, 0036, 0041, 0092 | 時 (じ) links to とき "time, when" | add 時 (じ) "o'clock", replace v0695 |
| dialogues | d22 line 3 | お姉さんは? is "And the older sister?" but B answers about their own | "And your older sister?" |
| conjugations | 死ぬ | Drills would show 死にたい, 死にましょう | drop tai and mashou |
| conjugations | 要る, ある, 降る, 吹く, 晴れる, 曇る, 咲く, 始まる, 閉まる, 開く, 消える, 掛かる, 出来る, 違う, 困る, くれる | たい and ましょう forms are unnatural (降りましょう, 要りたい) | set tai and mashou to null |
| kana hint | サ | "sawhorse" gives SO | two people holding up a SAri: SA as in sari |
| kana hint | メ | "meet" gives MI | X marks where we MEt: ME as in met |
| kana hint | ロ | "room" gives RU | a square ROad block: RO as in road |
| kana hint | な | "knot" gives NO in Indian and British English | same picture, "NA as in naan" |
| kana hint | や | "yacht" gives YO in British English | sailing boat with a flag: YA as in yard |

## Misleading

| File | ID | Problem | Exact fix |
|---|---|---|---|
| grammar | plain_form | "です becomes だ" produces 暑いだ | "noun or な-adjective です becomes だ; い-adjectives just drop です (暑い)" |
| grammar | deshou | "plain form + でしょう" produces 雨だでしょう | add "noun or な-adjective + でしょう, no だ" |
| grammar | kara_reason | Form omits だ; s0084 has 嫌いだから | add "noun or な-adjective + だから" |
| grammar | arimasu_imasu | "buses use あります", but one with its driver often takes います | "Plants and objects use あります" |
| grammar | question_words | "Use が instead" suggests 何が食べますか | "When it is the subject use が, never は" |
| sentences | s0011 | "She is a Japanese teacher" reads as nationality; gender invented | "This is a teacher of Japanese." |
| dialogues | d26 line 3 | "had better" is a warning in English | "Then you should go in winter." |
| dialogues | all 24 | answer_index is always 0 | shuffle options in data or app |
| vocab | v0634 | ほか is shown as 外, which reads そと | display: ほか |
| vocab | v0644 | ひとつき is shown as 一月, which reads いちがつ | display: ひと月 |
| vocab | v0498 | 文章 is not one sentence (文) | "text, piece of writing" |
| vocab | v0666 | な-adjective label suggests 同じな本 | "same (no な before a noun: 同じ本)" |
| vocab | v0429 | Noun gloss on a な-adjective | "free, not busy" |
| vocab | 15 same-gloss pairs (0409/0410 "why", 0347/0473, 0234/0235, 0246/0247, 0724/0727, 0725/0726, 0734/0735, 0326/0327, 0105/0106, 0275/0276, 0282/0283, 四, 七, 九, zero) | Two right options in quizzes | never use same-gloss words as distractors |
| kana | じ/ぢ, ず/づ, お/を (and katakana) | Same sound, two right answers | never pair in audio questions |
| kana hint | あ, ア, ら, タ, ナ, マ | apple, axe, rabbit, tag, narrow, map give the "a" of cat | あ "say AH, as in father"; ア "the bent ARm of a crane"; ら "a RAja with a plume on his turban"; タ "ク with an arrow in the TArget"; ナ "a knife cutting NAan"; マ "MAma's arm round a baby" |
| kana hint | し | "shellfish" gives SHE as in shell | "a fish hook: SHE is fishing" |
| kana hint | ほ | "house" gives HA | "a HOme needs a roof" |
| kana hint | わ | "wasp" gives WO in British English | "round-backed person in WOnder: WA as in wonder" |
| kana hint | お, も | octopus, monitor: vowel changes by accent | "O as in oar, kept short"; "MO as in more" |
| kana hint | れ | "reaching" suggests RI, no real cue | "kneeling to REst: RE as in rest" |
| kana hint | を, ヲ | "woah" teaches "wo", but the rule card says "o" | "typed wo, said o: OH!" |

## Minor

| File | ID | Problem | Exact fix |
|---|---|---|---|
| sentences | s0058 | English changes the focus of が | "There is a wallet in the bag." |
| sentences | s0170 | "He" is invented | "They will probably come." |
| sentences (vocab_ids) | s0031, 0104, 0102, 0159, 0160, 0187, 0008 | Links to part of the word | v0456, v0456, v0460, v0688, v0689, v0741, v0138 |
| sentences | s0004, 0005, 0063 | じゃ/ではありません links to ある | remove v0284 |
| sentences | s0021, 0121, 0122, 0129, 0147, 0148 | いい links to よい | v0327 → v0326 |
| sentences | s0012, 0092 | なん links to なに | v0171 → v0172 |
| dialogues | d12 | あまり食べません leaves ご飯を食べます partly true | change B's line to いいえ、食べません。 |
| dialogues | d16 line 4 | "it was snow" | "No, it snowed." |
| grammar | adj_noun | Clashes with 赤いの in no_pronoun | "Never put の between an い-adjective and its noun" |
| grammar | mo | も also replaces を | "(replaces は, が or を)" |
| grammar | ni_time | 毎日 does not "move with today" | "No に with 今日, 明日, 来週 or 毎 words" |
| grammar | ichiban | s0154 uses クラスで, form allows only の中で | "group + の中で or で" |
| grammar | toki | You cannot hear a comma | "A short pause after 時" |
| kana hint | へ | No marked cue; "hill" suggests HI | "one small hill aHEad: HE as in head" |
| counters | all じゅっ readings | じっ is also standard | accept じっ (じっぽん, じっぷん ...) |
| counters | 円 4, 階 3 and question | Alternatives missing | accept よんえん; さんかい, なんかい |
| counters | 時間 | 7 (しち) unflagged, unlike 時 | irregular: [4, 7, 9] |
| kanji | 一 二 八 川 子 午 西 見 校 立 | Dictionary noise: "radical no. 1", "11PM-1AM", "Spain", リットル | delete these |
| vocab | v0408 | なぜなら is above N5 | tag beyond N5 or remove |
| vocab | v0411 | 一緒 alone is not the adverb | display: 一緒に |
| vocab | けっこう, たぶん | pitch field holds raw dictionary text | けっこう 1; たぶん 1 |
| conjugations | adjectives | One negative stored | also accept 高くありません, 静かじゃないです, 静かではありません |
| sample_lessons | u09l02 conjugate | Missing answers | add 学生ではないです, がくせいではないです |
| sample_lessons | u09l02 reply | 先生は学校です can answer 先生ですか ("The teacher?") | replace with ここは学校です。 |
| sample_lessons | u20l01 600 yen | Missing answers | add 600円, roppyakuen (u01l01 accepts romaji) |
| sample_lessons | u20l01 card | examples holds English, not an ID | ["s0031", "s0101"] |

## Checked
Read in full: 189 sentences, 102 grammar notes, 24 dialogues, 742 vocab rows, 225 kana, kana rules, 103 kanji, 18 counters, dates, 3 sample lessons. A script matched kana to furigana and rebuilt all 194 conjugation rows except する and 来る (read by eye): no spelling errors. Verb groups, marked answers, dates and kanji hint shapes: no errors.

## Not checked
Audio, stroke paths, lesson order, mock exam blueprint, pitch numbers (skimmed only), completeness against an N5 list. No outside source used; levels are my judgement.
