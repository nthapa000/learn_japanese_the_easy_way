# How the Japanese was reviewed

Reviewer: Claude. Finished 24 December 2026.

| Check | Result |
|---|---|
| Furigana and kana | Every reading compared with UniDic. All differences were looked at by eye |
| Words | All 744 course words and readings are in JMdict, and so are 87 of the 97 extra words in the conversations. The other 10 are する verbs, set phrases or compounds made from words that are |
| Grammar | 96 of 102 points have two or more separate sources that show the pattern. The thin six are ka_or, douyatte, gurai, ato_de, wakaru and te_kudasaimasenka. 35 cards were corrected on 24 December |
| Word pairs | 317 of 441 noun, particle and verb pairs were found in 112,424 published sentences |
| Whole lines | 46 of 559 lines also occur word for word in those sentences |
| Fixed phrases | 75 of 87 key phrases in the conversations have a named source. The rest are built from a grammar card |
| Second reading | A separate review of the first 24 dialogues and 189 sentences, then one of all 43 conversations, each by a reader who had not written them |

## What the second reading of the conversations changed

It found 5 wrong items, 24 unnatural ones and 26 matters of taste. All of the first two groups were fixed, and most of the third. The main ones:

- A client phone call had no お世話になっております. It has now.
- Shop, hotel and restaurant staff spoke too plainly. They now say ございます, よろしいですか and お持ちします.
- 夜に出してはいけませんよ sounded like a parent scolding. It is now 夜は出さないでくださいね.
- どうして日本で働きたいですか is a known learner sentence. It is now 働きたいんですか.
- 教えてくださいませんか was stiff between teammates. It is now 教えてもらえますか.
- Three quiz questions were ones nobody would ask, such as 天気は何ですか.

## Where the evidence is thinner

- The corpora hold business meetings and everyday sentences. They hold little shop, hospital or building-site talk, so those scenes rest more on service phrase lists and on judgement.
- A pair missing from the corpora is not an error. Most of the missing ones are ordinary (箸で食べる) or new (テストを書く).
- Web pages were read through a text tool. Open the link before you quote a page in print.
- No native speaker has listened to this read aloud. Pitch and rhythm of any recorded or generated voice still need an ear.

## Added on 24 December 2026: kana scenes and exam questions

- 201 exam questions and 8 kana scenes were written for this pack. None was taken from a past paper.
- A separate reader answered all 201 without the key and with shuffled options. All 201 answers matched. It also found two questions to fix and fifteen lines that could sound better. All seventeen were changed. That reader was an AI model, not a native speaker.
- Every reading was compared with a second reading engine, Open JTalk. The rows that differed were checked one by one.
- Item counts follow the blueprint, which still has to be checked on jlpt.jp.

## Words and grammar questions, read again for one answer each (C-08)

- All 114 were read again, option by option. Two wrong options were changed, so two is what a native reader should look at first.
- x2_23 しゅくだいは 一人(   ) しました: が gave a second sentence that can be said (one person did it). The option is now へ.
- x0_15 かぜを ひきましたから: あそんで いました can happen at home with a cold. The option is now はしって いました, from 走る in the word list and its て form in conjugations.json.
- The four text grammar questions of a passage shared one reason, which gave the others away. Each now has its own, in English.
- x0_37 asks for の, but its new reason explained で. It now explains の, and `check.py` fails when a text grammar reason quotes Japanese that is not in the right answer.
