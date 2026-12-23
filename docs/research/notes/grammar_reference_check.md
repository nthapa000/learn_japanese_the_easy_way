# Grammar reference check (102 points), 24 December 2026

## Result

| Measure | Points |
|---|---|
| Two or more references from different sources that show the pattern itself | 96 of 102 |
| Two or more entries of any kind in grammar_refs.json | 99 of 102 |
| At least one reference from Genki, Irodori, Tae Kim or Marugoto | 100 of 102 |

The six weak points:

| ID | What was found | What is missing |
|---|---|---|
| ka_or | JLPT Sensei row 22 | second source |
| douyatte | JLPT Sensei row 10 | second source |
| gurai | Marugoto wordbook p. 81 | second source |
| ato_de | Irodori Elementary 1, Lessons 8 and 15 | a second, separate source |
| wakaru | Marugoto p. 10 and Tae Kim, for the verb only | a page that shows が with 分かる |
| te_kudasaimasenka | only related forms: Genki L16 ていただけませんか, Irodori E1 L9 てもらえませんか | any page with てくださいませんか |

## Corrections

Support column: a source name means the page was opened and backs the fix. "Own" means my knowledge of Japanese, with no page opened for it; have a teacher or a dictionary check it.

### False or misleading: fix first

| ID | Field | Problem | Exact fix | Support |
|---|---|---|---|---|
| relative_clause | form | "no linking word" gives 静か人 and 学生人 | plain verb or い-adjective + noun, no linking word; な-adjective keeps な; noun takes の; never だ before the noun | Tae Kim, clause (no だ) and adjectives (な + noun); Irodori Starter L4 (N1 の N2) |
| relative_clause | tip | "Everything before the noun describes it" fails on the pack's own sentence これは昨日買った本です, where これは is outside | The clause just before the noun describes it. In これは{昨日|きのう}{買|か}った{本|ほん}です, これは stands outside the clause. | Own |
| nani_ka_mo | form, tip | どこも is not always "nowhere". With an affirmative verb it means everywhere. いつも is always | form: question word + か; 何も or 誰も + negative; どこにも or どこへも + negative. tip: どこも alone can mean everywhere, and いつも means always. | Tae Kim, question; Genki L10 item 6; Irodori Starter L17 |
| dake | tip | "uses a positive verb" reads as a rule | Neutral in tone. It does not need a negative verb, しか does. It goes before を or が: これだけを. | Tae Kim, amount |
| kedo | form | "plain sentence + けど" produces 学生けど | plain or polite sentence + けど; plain noun or な-adjective + だけど | Irodori E1 L5; Tae Kim, compound |
| kedo | meaning | Both forms are called casual | but (けど is casual, けれども is more formal) | JLPT Sensei rows 25, 26 |
| ni_location | tip | The place of an event takes で, even with あります | に marks where something is. An action or an event takes で: {学校|がっこう}でパーティーがあります. | Irodori Starter L12 |
| totemo_amari | form, tip | "positive" can be read as "good" (とても{悪|わる}い is fine) | form: とても + affirmative form; あまり + negative form. tip: あまり with an affirmative form is a common slip. | Irodori Starter L11 for あまり |
| te_aru | form | The object's を is not shown changing | thing + が (or は) + て-form of a を-verb + あります | Tae Kim, teform (は or も, not を); が is Own |
| te_aru | sentence s0165 | "The window has been left open" sounds like neglect | "The window has been opened (on purpose)." | Tae Kim, teform |
| hou_ga_ii | meaning | "had better" sounds like a warning in English | should, it would be better to / better not to | JLPT Sensei row 15 and Wikibooks both give "should"; the tone point is Own |
| n_desu | tip | "something you can see" is too narrow | Gives a reason, or asks for one, about the situation. んですが also leads softly into a request. | Tae Kim, nounparticles; Irodori E1 L13, L14 |
| ne | tip | Same narrowing: "both people can see" | Use it to look for agreement, share a feeling, or check you heard right. | Irodori Starter L10, E1 L4; Tae Kim, adverbs |

### Incomplete

| ID | Field | Missing | Exact fix | Support |
|---|---|---|---|---|
| dewa_arimasen | pattern, form | じゃないです, the form Genki and Irodori list | noun + じゃないです / じゃありません / ではありません; tip: じゃないです is common in speech, じゃありません is more formal | Genki L2 item 6; Irodori Starter L3; Tae Kim, polite |
| na_adj, na_adj_past | form | Same | add 静かじゃないです; add 静かじゃなかったです, 学生じゃなかったです | Irodori Starter L7, L17 |
| i_adj_past | tip | いい | add: いい becomes よかった and よくなかった | Tae Kim, adjectives |
| nakereba | form | Genki's own form なければいけません is not on the card | ない-form without い + ければ or くては, then いけません or なりません. All four mean must. | Genki L12 item 5; Irodori E1 L14; Tae Kim, must; JLPT Sensei rows 43, 44 |
| ageru_morau | pattern, form, tip | No くれる pattern; no ban on あげる towards me; もらう also takes から | add form: giver が me に thing を くれます. tip: Never use あげる when the receiver is me, use くれる. With もらう the giver takes に or から. | Genki L14 item 3; Irodori E1 L17, L18; Tae Kim, favors |
| te_iru_state | tip | 行く and 来る | add: {行|い}っています means has gone and is there, not is on the way | Tae Kim, teform |
| te_iru_now or te_iru_state | form | Jobs and habits fit neither card | add a third use: レストランで{働|はたら}いています, I work in a restaurant | Irodori E1 L1 (that lesson title, with V-ています ①) |
| mou_mada | meaning, form | まだ also means still | already / not yet / still; add まだ + ています or a present verb = still | Irodori E2 L8; JLPT Sensei row 27 |
| toki | form | る or た before 時 changes the timing | add: dictionary form + 時, た-form + 時 and ている + 時 are all possible. る means before or at that point, た means after. | Irodori E2 L6 for the three forms; the timing rule is Own |
| deshou | tip | だろう is in the pattern but never explained | add: だろう is the plain form, used mostly by men at the end of a sentence. Rising でしょう can sound like "I told you". | Tae Kim, certainty |
| plain_form | form | Noun and な-adjective negatives | add じゃない and じゃなかった; だ is often left out in speech | Tae Kim, stateofbeing |
| mae_ni | meaning | time + 前に is not "before" | before; (length of time) ago | Wikibooks |
| no_pronoun | form | Noun + の, though sentence s0015 uses 誰の | add: noun + の ({私|わたし}の = mine), with no second の | Genki L10 item 3; Tae Kim, nounparticles |
| mo | form | Other particles stay | noun + も (replaces は, が or を; follows に, へ and で: にも, でも) | Tae Kim, verbparticles |
| wo | form | Places you pass through or leave | add: also the place you walk along or get off: {道|みち}を{歩|ある}きます, {電車|でんしゃ}を{降|お}ります | Tae Kim, verbparticles and in-transitive; Irodori Starter L13 |
| tai | tip | Whose wish | add: Use it for your own wish, or to ask. For other people, say you think they want to. | Tae Kim, desire |
| ya_nado | form | など is optional | noun + や + noun (+ など) | Genki L11 item 4 and Irodori E1 L3 both print や alone |
| ta_koto_ga_aru | tip | Look-alike | add: dictionary form + ことがあります is different, it means it sometimes happens | Tae Kim, genericnouns |
| tsumori | form, tip | Negative plan; "your own" is too strict | add ない-form + つもりです = plan not to | Own; the opened pages show only the dictionary form |
| ga_subject | tip | Sentence s0086 (雨が降ります) answers no "who" or "what" question | add: が also reports something you notice: {雨|あめ}が{降|ふ}っています | Own |
| sugiru | tip | "always" is too strong | It usually means more than is good. | Own |
| to_noun | tip | と also follows sentences later (と思います) | This と joins nouns only. | Own; と思います is Genki L8 item 3 |

## The points you asked about

| Point | Verdict |
|---|---|
| Counters | Order "thing を or が, then number, then verb" matches Irodori Starter L6 and L7. Tae Kim's page did not state word order. It lists 人 本 枚 冊 匹 歳 個 回 つ with irregular readings; I did not compare each reading. 台, 杯, 階 and 週間 were not in that list. |
| あげる, もらう, くれる | Directions correct, but くれる needs its own line (above). |
| が and は | Correct: Tae Kim calls は topic and が identifier, and rules out は replacing が in 誰が. |
| から and ので | Correct: Tae Kim has から as more direct, ので as softer and more polite, with だから and なので. |
| てから and 後で | Forms correct. No page opened compares the two, so "the first action must finish first" is unsupported. Irodori prints あと with で in brackets after nouns and with no で after verbs, so accept both. |
| ている states | Correct but short: add 行っています and jobs. |
| なければなりません, なくてはいけません | Correct. Add the crossed forms. |
| つもり | Dictionary form is confirmed. "Do not ask a teacher with it" has no source. |
| たことがある | Correct. |
| 方がいい | Correct: た-form for advice, plain ない-form for advice against (Irodori E2 L5, Tae Kim). Soften the English. |
| んです | Form correct, tip too narrow. |
| でしょう | Correct: Irodori E1 L4 prints nouns and な-adjectives with no だ. |
| すぎる | Correct for verbs and both adjective types. |
| てある | Correct idea. Show が in the form. |

## Level notes

- Genki teaches these in volume II, so they are late for a first course: ga_hoshii, ageru_morau, shika (L14), toki (L16), mae_ni, te_kara, nakute_mo_ii (L17), naide (L20), te_aru (L21), kata (L23).
- te_kudasaimasenka: no list or contents page opened has it. Change level from core to border.
- ato_de is in Irodori only, not in Genki's syllabus, Wikibooks or JLPT Sensei rows 1 to 80. Teach it lightly.

## Not verified

- **Genki lesson numbers.** The PDF's text blocks come out of order, so the reading tool matched each block to its lesson by sequence. The earlier syllabus notes, made from the same PDF, agree wherever both give a lesson. Check a printed copy before publishing.
- **Contents pages, not lesson pages.** Genki and Irodori references prove the pattern is taught in that lesson, not how it is explained. Two Genki lines are headings only (L3 Particles, L3 Time References).
- **Reading method.** Pages were read through a tool that summarises, often from its own stored copy. Tae Kim articles were read on the site's category pages; the "must" article was cut off, so なくてもいい and てもいい were not seen there.
- **Minna no Nihongo.** 3A Corporation's page for the English grammar notes has no lesson contents. Unofficial uploads appeared in search and were not opened. No Minna lesson numbers are given.
- **JLPT Sensei rows 81 to 84** (page 3) were not opened.
- **No に with 今日, 明日, 来週.** Genki L3 has the topic as a heading only, and Tae Kim shows に with 来年 for emphasis. Say "normally no に", not "never".
- **No source opened for these tips:** 上手 not for yourself; ぐらい for lengths and 頃 for clock times (Marugoto lists both, with no rule); do not mix styles; the {知|し}りません note; だから as a sentence opener.
- **とても** and **上手 or 下手 after a noun**: the sources show とても in a list, and 上手 only after a verb + の.
- **Can-do lists.** 79 Irodori rows are in the order of each lesson's list. The 18 Marugoto rows are Can-do numbers 1 to 18, not lessons; the list runs to about 50, and I did not read the rest. I matched their topics myself. The JF Standard's own database was not opened.

## Pages opened (25 web calls used)

- [Genki syllabus](https://bookclub2.japantimes.co.jp/download/files/genki3/genki-3rd_syllabus_E.pdf)
- Irodori contents: [Starter](https://www.irodori.jpf.go.jp/assets/data/starter/pdf/X_contents_en.pdf), [Elementary 1](https://www.irodori.jpf.go.jp/assets/data/elementary01/pdf/Y_contents_jp.pdf), [Elementary 2](https://www.irodori.jpf.go.jp/assets/data/elementary02/pdf/Z_contents_en.pdf)
- Tae Kim: [Basic](https://guidetojapanese.org/learn/category/grammar-guide/basic-grammar/), [Essential](https://guidetojapanese.org/learn/category/grammar-guide/essential-grammar/), [Special Expressions](https://guidetojapanese.org/learn/category/grammar-guide/special-expressions/)
- [Wikibooks N5 grammar](https://en.wikibooks.org/wiki/JLPT_Guide/JLPT_N5_Grammar)
- [JLPT Sensei N5 list](https://jlptsensei.com/jlpt-n5-grammar-list/), pages 1 and 2
- [Marugoto Starter wordbook](https://marugoto.jpf.go.jp/assets/docs/download/starter_a/MarugotoStarterWordbook_EN.pdf), [Marugoto A1 checklist](https://sydney.jpf.go.jp/jpf/jpfmedia/Fillable-Can-do_Nihongo-check-list_Starter-A1.pdf)
- [3A Corporation, Minna grammar notes](https://3anet.co.jp/np/en/books/2302/): no contents shown
