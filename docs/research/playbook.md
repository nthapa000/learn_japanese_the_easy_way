# Japanese N5 app research playbook

24 December 2026

## The short version

**The goal is N5 Japanese in as few hours as possible, learned by using it: real conversations from the first week, recalled until they stick.**

- **Speed comes from order and recall, not from rushing.** Teach the most useful pieces first, make people pull them from memory, and bring each one back just before it fades.

- **Practical means talk.** Every unit ends in a scene the learner can act out. Software work comes first among the job scenes.

- **The gap is real.** Duolingo’s Japanese course has [1,030 units](https://duolingodata.com/dat/jafen1030v2.html). Its A1 part, roughly N5, is only the first 70, and I found no work conversations for a beginner in any app I checked.

- **The closest rivals each miss something.** [MaruMori](https://marumori.io) is a good guided path but paid. [renshuu](https://apps.apple.com/us/app/renshuu/id1542730063) is free without limits, but [its own users](https://community.wanikani.com/t/renshuu-is-toooo-underrated/68944) call it cluttered.

- **The content is written, and each grammar point names where a book or course teaches it.** It sits in the content pack and the study book, with 43 real conversations.

## The fastest practical route

**One loop does most of the work: meet a short scene, say your part from memory, and bring it back on three later days.**

| Order | What the learner does                                                          | Why it saves time                                                                                                                                                                                    |
|-------|--------------------------------------------------------------------------------|------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------|
| 1     | Learns kana inside real words, with sound from the first minute                | Everything after this needs it, and romaji slows reading later                                                                                                                                       |
| 2     | Learns whole phrases such as ちょっといいですか before the grammar behind them | [Teaching set phrases raised fluency](https://teslcanadajournal.ca/index.php/tesl/article/download/1271/1106) in a small study                                                                       |
| 3     | Plays the same scene four times, with less help each time                      | [Repeating a speaking task at once made speech more fluent](https://eprints.lancs.ac.uk/78248/1/Taskrepetion_SSLA_Authorversion.pdf) at every level tested                                           |
| 4     | Recalls each line until right, then again on three later days                  | [About three spaced returns may be enough](https://www.psychologicalscience.org/?p=193451), and [later sessions beat extra drilling on day one](https://link.springer.com/10.3758/s13421-016-0606-y) |
| 5     | Says it out loud instead of only reading it                                    | [Words said aloud are remembered better](https://journals.sagepub.com/doi/10.1177/0963721417691356) than words read silently                                                                         |
| 6     | Reads the grammar note after meeting the pattern in a scene                    | The note then explains something already heard                                                                                                                                                       |

I read these studies as abstracts and extracts, not in full. Rows 1 and 6 are design choices, not findings.

### Hours, by part

This is my estimate for one learner, and nobody has tested it. Published figures run from 150 to 600 hours.

| Part                       | Hours         | How I got there                            |
|----------------------------|---------------|--------------------------------------------|
| Lessons and daily reviews  | 70            | 273 lessons plus spaced reviews            |
| Scenes                     | 23            | 43 scenes, four runs each, 8 minutes a run |
| Ear training and listening | 30            | A few minutes in every session             |
| Reading and mock papers    | 15            | Short texts, then two timed mocks          |
| **Total**                  | **about 140** |                                            |

To go faster, cut in this order: handwriting, the 24 extra kanji, the seven borderline grammar points. Never cut listening or the three returns.

## N5 syllabus at a glance

**N5 is a 90-minute, all multiple-choice exam, and a pass is [80 out of 180](https://sydney.jpf.go.jp/jpf/jpfmedia/JLPT_December_2026_Australia_Test_Guide.pdf).** Listening has its own minimum, so a learner can score over 80 and still fail.

| Paper               | Minutes | About how many questions | Scored as                        | Minimum                     |
|---------------------|---------|--------------------------|----------------------------------|-----------------------------|
| Vocabulary          | 20      | 21                       | Language and reading, out of 120 | 38 for both papers together |
| Grammar and reading | 40      | 22                       | Language and reading, out of 120 | 38 for both papers together |
| Listening           | 30      | 24                       | Listening, out of 60             | 19                          |

Question counts come from a [commercial mock exam](https://booth.pm/en/items/9238076), because jlpt.jp was offline for maintenance on 23 December 2026.

What the course has to teach:

- **Kana:** all 46 hiragana and 46 katakana, plus dotted, small and long forms.

- **Words:** about 700 to 800. No official list has been published since 2010, so every N5 list is an estimate.

- **Kanji:** 79 to 103, depending on the list. The course teaches all 103.

- **Grammar:** 70 to 90 points in most lists. The course has 102, with seven marked as borderline N4.

- **Listening:** one third of the score, and the audio plays once. It needs a daily slot from the first week.

The N5 syllabus tab has every question type, the grammar list and the unit plan.

## Course map

**The course is 273 short lessons, and the learner always sees how far the summit is.**

<img src="images/image1.png" style="width:6in;height:3.42857in" alt="Course map: 9 worlds, 36 units, 273 lessons" />

Course map: 9 worlds, 36 units, 273 lessons

- Every unit teaches about six new things per lesson, then ends with a story scene, a game and a short check.

- Kana comes with real words from day one, so nobody gets stuck on charts.

- A fast learner can test out of any unit. Progress is saved per word, not per map position.

## Where competitors leave a gap

**Trust and clarity win first, games second.** These are the complaints that came up across the most pages I opened, with what to build instead. Reddit could not be opened directly and is left out, so the counts come from a small sample of forums, app stores and news, so test them with 20 to 30 Indian beginners.

| What learners complain about          | Seen on                                                                                | Build this instead                                                               | Effort                      |
|---------------------------------------|----------------------------------------------------------------------------------------|----------------------------------------------------------------------------------|-----------------------------|
| Grammar is hardly explained           | 6 pages                                                                                | A 30-second note before each new point, and one “why” line on every wrong answer | Medium                      |
| Wrong readings and robotic audio      | 3 pages                                                                                | Store the reading of every word, check every clip by ear, add a report button    | Medium                      |
| Daily limits stop study               | 7 pages                                                                                | No limit on lessons or mistakes                                                  | Small                       |
| Unnatural or AI-made sentences        | 6 pages                                                                                | Every line is checked against named sources, and the app shows them on tap       | Medium                      |
| Months of effort, little level gained | 5 pages                                                                                | A percent-to-N5 bar for words, kanji, grammar and listening                      | Medium                      |
| Correct answers marked wrong          | 5 pages                                                                                | Several accepted answers per item, and a “my answer should count” button         | Medium                      |
| Course updates scramble progress      | 4 pages                                                                                | Save progress per word and grammar point from the first version                  | Small if early, large later |
| Reviews that punish you               | 4 forum threads                                                                        | Undo, daily cap, holiday mode, and extra help for words you keep missing         | Small                       |
| Listening is too fast at N5           | [1 thread](https://community.bunpro.jp/t/getting-past-the-n5-hurdle/207818), 5 replies | A ladder: slow, normal, read the script, normal again, repeat aloud              | Medium                      |

Anger has not slowed Duolingo: it reported [64.9 million daily users](https://www.sec.gov/Archives/edgar/data/0001562088/000162828026069474/q3fy26duolingo9-30x26share.htm) in Q3 2026, up 29%. The lesson is that game mechanics work, and that serious learners want better teaching inside them. The Competitors tab has the product-by-product notes.

## Learning methods to build in

**The best-supported core is simple: recall from memory, spread over days, with a second try before the answer.** Game mechanics are a wrapper around that core, not a replacement.

| Method                                  | How strong is the evidence                                                                                                                | What it becomes in the app                                           |
|-----------------------------------------|-------------------------------------------------------------------------------------------------------------------------------------------|----------------------------------------------------------------------|
| Recall instead of recognise             | Strong: [recall tests helped more than recognition tests](https://pubmed.ncbi.nlm.nih.gov/25150680/)                                      | Every new item is recalled twice without help before the lesson ends |
| Spaced review                           | Strong: [48 experiments, 3,411 language learners](https://ir.lib.uwo.ca/etd/8600/)                                                        | FSRS scheduler, 90% target recall, 45-day longest gap                |
| Ear training with several voices        | Strong: [79 studies, g = 0.67 against control](https://www.cambridge.org/core/product/6ABB8C1F32D88D53EA8D05A4565E76F6/core-reader)       | “Which did you hear?” game with 3 to 4 voices, about 3 minutes a day |
| Hint, second try, then the answer       | Moderate to strong: [15 classroom studies](https://www.cambridge.org/core/product/4999EE1C8379B2BF026B148EAF373CA1)                       | No instant answer on the first miss                                  |
| Write for shape, type for sound         | Moderate: [learners of Chinese](https://www.lrdc.pitt.edu/perfettilab/pubpdfs/Writing%20strengthens%20Guan%20JEP.pdf), small samples      | Trace twice, write once from memory, then type the reading           |
| Keep related word sets apart            | Moderate: [42.6% against 56.4% recalled](https://www.ncbi.nlm.nih.gov/pmc/articles/PMC9556891/)                                           | Colours, family and weekdays are spread across lessons               |
| Replay a scene with less help each time | Moderate: fluency rose with each repeat, in one lab study                                                                                 | Four takes per scene: watch, choose, build, from memory              |
| Goal-based chat with an AI partner      | Moderate: [16 small studies, g = 0.61](https://www.cambridge.org/core/product/31847710516602398819C5E594038E7B/core-reader)               | “Order ramen, ask the price” missions using N5 words only            |
| Game mechanics                          | Moderate for learning, [not significant for motivation in stricter studies](https://link.springer.com/article/10.1007/s10648-019-09498-w) | Points for correct recall, team goals before leaderboards            |
| Picture mnemonics for kana              | Weak: [no gain after 2 to 5 days](https://jpf.repo.nii.ac.jp/record/337/files/Sekai13_matsunaga.pdf)                                      | A fun first hook that fades, never the main method                   |

The mnemonic result matters for learners in India. The study found no benefit, even straight away, for learners who already read a non-Roman script. Many Indian learners do.

## Real conversations

**The course has 43 scenes and 273 lines, and the learner plays one role in each.** You can play all of them now in the [N5 scene theatre](https://claude.ai/artifact/QpqF9LYjmioWrJzXr1uB3c).

| Set           | Scenes | Situations                                                                                                                                                                        |
|---------------|--------|-----------------------------------------------------------------------------------------------------------------------------------------------------------------------------------|
| Software team | 15     | First day, stand-up, bug report, code review, merge, production outage, online call, asking for help, estimate, planning, sick day, going home, lunch, job interview, client demo |
| Daily life    | 16     | Neighbour, directions, convenience store, restaurant, train, clinic, friends, plans, rubbish days, clothes, lost bag, visit, weather, hobbies, not understanding, taxi            |
| Other jobs    | 12     | Office phone call, business cards, restaurant floor and kitchen, shoe shop, hotel, hospital, care home, building site, classroom, courier, research lab                           |

Two lines from the stand-up:

> 佐藤: 困っていることはありますか。 (Is anything giving you trouble?)
>
> アミット: はい。テスト環境が動きません。 (Yes. The test environment is not working.)

### How it becomes a game

The theatre borrows from kamishibai, the Japanese paper theatre. Each scene is one short show in four takes.

1.  **Watch.** Listen to the scene, then answer one question.

2.  **Choose.** Pick your line from three. If you are wrong, your partner looks puzzled and you get a hint.

3.  **Build.** Put your line together from word tiles, with one tile that does not belong.

4.  **From memory.** See only the English and speak. The page can check your voice where the browser allows it.

An encore then asks for the key phrases. The scene comes back the next day, then after 3 days, then after a week. A closing card changes one detail, so the learner has to adapt the lines, not recite them.

The Conversations tab lists every scene with its goal and key phrase.

## Build order

**Build the loop before the map.** If the loop works on five scenes, the rest is content.

1.  **Kana and sound.** Lessons for units 1 to 8, with ear training and stored audio.

2.  **Five scenes.** Self-introduction, convenience store, stand-up, online call and asking for help. Four takes, encore, spaced return.

3.  **Reviews.** One queue for words, kanji, grammar and scene lines.

4.  **All of N5.** The other lessons and the other 38 scenes.

5.  **Exam mode.** Two timed mocks and a report on weak spots.

6.  **Games and town.** New skins on exercises that already work.

7.  **Mobile.** The same code wrapped for Android, then iPhone.

N4 and N3 then need new content files, not a new app.

## How the Japanese was reviewed

**I wrote every line in my own words, then checked it against dictionaries, corpora and published courses.** No line was copied from them.

| Check          | Result                                                                                                                                                                                                                                                                                                      |
|----------------|-------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------|
| Words          | All 744 course words and readings are in [JMdict](https://www.edrdg.org/jmdict/j_jmdict.html)                                                                                                                                                                                                               |
| Grammar        | 96 of 102 points have two or more sources, mainly [Genki](https://bookclub2.japantimes.co.jp/download/files/genki3/genki-3rd_syllabus_E.pdf), [Irodori](https://www.irodori.jpf.go.jp/assets/data/starter/pdf/X_contents_en.pdf) and [Tae Kim](https://guidetojapanese.org/learn/). 35 cards were corrected |
| Key phrases    | 75 of 87 have a named source. The rest are built from a grammar card                                                                                                                                                                                                                                        |
| Word pairs     | 317 of 441 were found in 112,424 published sentences, including the [Business Scene Dialogue corpus](https://github.com/tsuruoka-lab/BSD) from the University of Tokyo                                                                                                                                      |
| Second reading | A separate review of all 43 scenes found 5 wrong items and 24 unnatural ones. All are fixed                                                                                                                                                                                                                 |

Where the evidence is thinner:

- **Shops, hospitals and building sites.** The corpora hold little of this talk, so those scenes lean on service phrase lists and my judgement.

- **Six grammar points have thin support:** 〜か〜, どうやって, ぐらい, 後で, 分かる and 〜てくださいませんか.

- **Sound.** I reviewed text. Nobody has listened to pitch or rhythm in the voices yet.

- **Exam details.** jlpt.jp was still offline on 24 December 2026, so question counts come from a commercial mock.

The References tab lists every source, and books worth buying next.

# N5 syllabus

Everything a learner needs for N5, in the order the app teaches it. The full lists are in the content pack files.

## The exam, question type by question type

| Paper                       | Question type         | What the learner does                              | About how many | Exercise in the app      |
|-----------------------------|-----------------------|----------------------------------------------------|----------------|--------------------------|
| Vocabulary, 20 min          | Kanji reading         | Pick the kana reading of a kanji word              | 7              | Choose the reading       |
| Vocabulary                  | Orthography           | Pick the kanji or katakana for a word              | 5              | Choose the word          |
| Vocabulary                  | Words in context      | Fill the blank with the right word                 | 6              | Choose the word          |
| Vocabulary                  | Paraphrases           | Pick the line with the same meaning                | 3              | Choose the meaning       |
| Grammar and reading, 40 min | Form of grammar       | Pick the particle or verb form                     | 9              | Particle slot            |
| Grammar and reading         | Sentence order        | Order four pieces, say which lands on the star     | 4              | Find the star            |
| Grammar and reading         | Text grammar          | Fill blanks in a short passage                     | 4              | Particle slot in a story |
| Grammar and reading         | Short passages        | Read about 80 characters                           | 3              | Short passage            |
| Grammar and reading         | Mid-size passage      | Read about 250 characters                          | 1              | Short passage            |
| Grammar and reading         | Find information      | Find one fact in a notice or timetable             | 1              | Read the notice          |
| Listening, 30 min           | Task-based            | Hear a talk, say what happens next                 | 7              | Listen for the task      |
| Listening                   | Key points            | Hear the question first, then listen for one point | 6              | Listen for the task      |
| Listening                   | Utterance expressions | See a picture, pick what to say                    | 5              | Say it in the scene      |
| Listening                   | Quick response        | Hear one line, pick the reply                      | 6              | Dialogue reply           |

Types come from [this N5 guide](https://galvanizetestprep.com/blogs/jlpt-n5-guide/) and [this overview](https://migaku.com/blog/japanese/jlpt-n5-overview). Counts come from a [67-question commercial mock](https://booth.pm/en/items/9238076). Recheck both on jlpt.jp when it is back.

- **Pace:** about 57 seconds per vocabulary question and 109 seconds per grammar or reading question.

- **Listening:** the last two types, 11 of 24 questions, have [no printed answers](https://migaku.com/blog/japanese/jlpt-n5-overview). Practise them without text.

- **Result:** a pass is also shown as [CEFR A1](https://www.jpf.go.jp/e/project/japanese/teach/tsushin/news/202601.html), since December 2025.

## How long N5 takes

| Estimate                                                                             | For whom                                                         |
|--------------------------------------------------------------------------------------|------------------------------------------------------------------|
| [325 to 600 hours](https://en.wikipedia.org/wiki/Japanese-Language_Proficiency_Test) | No kanji background, self-reported by students of a Tokyo school |
| [About 462 hours](https://cotoacademy.com/?p=65931)                                  | General estimate from a language school                          |
| [About 150 hours](https://migaku.com/blog/japanese/jlpt-n5-overview)                 | A minimum quoted for visa courses, not a pass prediction         |

The app’s 273 lessons and daily reviews add up to roughly 70 hours. The rest must come from listening, reading and speaking, so the app needs a listening ladder and a story library, not only lessons.

## Unit plan

| Unit | Title                       | The learner can                         | Words | Kanji          | Grammar | Lessons |
|------|-----------------------------|-----------------------------------------|-------|----------------|---------|---------|
| 1    | First sounds: a, k, s       | Read 15 hiragana and greet people       | 11    |                |         | 5       |
| 2    | Second wave: t, n, h        | Read 30 hiragana, be polite in a shop   | 8     |                |         | 5       |
| 3    | All 46 hiragana             | Read basic hiragana, count to ten       | 15    |                |         | 6       |
| 4    | Dots, circles, nature words | Read voiced sounds such as が and ぱ    | 16    |                |         | 6       |
| 5    | Katakana 1                  | Read a cafe menu                        | 14    |                |         | 7       |
| 6    | Katakana 2                  | Read clothes and home words             | 22    |                |         | 7       |
| 7    | Long and loanword sounds    | Read signs around town                  | 36    |                |         | 10      |
| 8    | Small letters and beat      | Hear きて against きって                |       |                |         | 9       |
| 9    | Meeting people              | Introduce yourself                      | 29    | 人日本学生     | 5       | 9       |
| 10   | This, that and where        | Ask what and where things are           | 38    | 一二三四五名   | 6       | 10      |
| 11   | Time, money and days        | Tell the time, ask a price              | 28    | 六七八九十時   | 5       | 9       |
| 12   | A normal day                | Describe a daily routine                | 33    | 百千万円食飲   | 4       | 9       |
| 13   | Getting around              | Say where, how and with whom            | 36    | 行来車電駅     | 5       | 10      |
| 14   | Where things are            | Say where people and things are         | 33    | 上下中外左右   | 4       | 9       |
| 15   | Describing things           | Describe places and objects             | 31    | 大小高安新古白 | 4       | 9       |
| 16   | Weather and how it was      | Talk about weather and past impressions | 29    | 天気雨山川     | 5       | 9       |
| 17   | Likes, skills, reasons      | Say what you like and why               | 33    | 男女子花魚     | 5       | 9       |
| 18   | Invitations                 | Invite, accept, refuse kindly           | 25    | 月火水木金土会 | 4       | 8       |
| 19   | Shopping and wishes         | Say what you want and buy it            | 20    | 買店長校       | 4       | 7       |
| 20   | Counting and giving         | Order the right number of things        | 34    | 友父母         | 5       | 9       |
| 21   | The て-form                 | Ask someone to do something             | 30    | 見聞話読書言   | 4       | 9       |
| 22   | Right now                   | Say what is happening, describe family  | 33    | 国語先社       | 2       | 8       |
| 23   | Rules                       | Ask permission, read signs              | 29    | 出入立休       | 2       | 8       |
| 24   | Health and duties           | Say what hurts and what you must do     | 28    | 目口耳手足     | 5       | 9       |
| 25   | Abilities and plans         | Say what you can and plan to do         | 17    | 年週毎今何     | 5       | 7       |
| 26   | Experiences                 | Say what you have done, give advice     | 18    | 前後午間分半   | 5       | 7       |
| 27   | Comparing                   | Compare things, pick a favourite        | 39    | 東西南北多少   | 3       | 10      |
| 28   | Casual style and dates      | Write a short diary entry               | 23    | 道空           | 3       | 7       |
| 29   | Changes                     | Say what changed, what is not done      | 12    |                | 3       | 5       |
| 30   | Reasons and guesses         | Explain yourself and guess              | 10    |                | 4       | 6       |
| 31   | How to do it                | Explain how to do something             | 5     |                | 5       | 7       |
| 32   | Longer sentences            | Describe people with whole sentences    | 9     |                | 5       | 7       |
| 33   | Vocabulary review           | Finish the vocabulary paper in time     |       |                |         | 5       |
| 34   | Grammar and reading review  | Finish the grammar paper in time        |       |                |         | 6       |
| 35   | Listening review            | Answer after one play only              |       |                |         | 6       |
| 36   | Full mock exam              | Sit two mocks and read the report       |       |                |         | 4       |

## Grammar in teaching order

The list was compared with [JLPT Sensei](https://jlptsensei.com/jlpt-n5-grammar-list/), [Gokigen](https://blog.gokigen.jp/japanese-grammar/n5/), [Wikibooks](https://en.wikibooks.org/wiki/JLPT_Guide/JLPT_N5_Grammar) and the [Genki I syllabus](https://bookclub2.japantimes.co.jp/download/files/genki3/genki-3rd_syllabus_E.pdf). Items marked (N4 edge) are borderline, so teach them lightly.

| Unit | Patterns                                                                                                     |
|------|--------------------------------------------------------------------------------------------------------------|
| 9    | A は B です · じゃありません · か · も · A の B                                                              |
| 10   | これ それ あれ · この その あの · ここ そこ あそこ · question words · ね · よ                                |
| 11   | 〜時〜分 · から〜まで · いくら · A と B · をください                                                         |
| 12   | ます, ません · を · に for time · いつも, よく, 時々, あまり, 全然                                           |
| 13   | に and へ with 行く, 来る, 帰る · で for means · と for company · ました, ませんでした · A か B              |
| 14   | あります, います · に for place · で for action · 上, 下, 中, 前, 後ろ, 隣                                   |
| 15   | い-adjectives · な-adjectives · adjective + noun · とても, あまり                                            |
| 16   | past of adjectives · past of nouns · が for but · けど · どう, どんな                                        |
| 17   | が好き, が嫌い · が上手, が下手 · が分かる · から for reason · が for subject                                |
| 18   | ませんか · ましょう · ましょうか · にする                                                                    |
| 19   | がほしい · たい · stem + に行く · の for the ... one                                                         |
| 20   | counters · だけ · ぐらい · あげる, もらう · しか〜ない (N4 edge)                                             |
| 21   | てください · てくださいませんか · て、て · てから                                                            |
| 22   | ています for now · ています for a state                                                                      |
| 23   | てもいいです · てはいけません                                                                                |
| 24   | ないでください · なければなりません · なくてもいいです · A は B が + adjective · ないで (N4 edge)            |
| 25   | dictionary form · ことができる (N4 edge) · のが好き · 前に · つもり                                          |
| 26   | た-form · たことがある · たり〜たり · 後で · た方がいい                                                      |
| 27   | より · どちら · の中で一番                                                                                   |
| 28   | plain style · 時 · dates                                                                                     |
| 29   | くなる, になる · もう, まだ · てある (N4 edge)                                                               |
| 30   | ので · でしょう · んです · と思います (N4 edge)                                                              |
| 31   | くて, で · く and に as adverbs · 方 for how to · すぎる (N4 edge) · どうやって                              |
| 32   | sentence before a noun · や〜など · そして, それから, でも, だから · 何か, 何も · と言っていました (N4 edge) |

## Where beginners slip

- **Look-alike kana:** シ ツ ソ ン, ぬ め, ね れ わ, る ろ, は ほ ま, さ き ち.

- **Beat:** おばさん and おばあさん, きて and きって, びよういん and びょういん. Train these by ear.

- **Odd readings:** 4時 is よじ, 9時 is くじ, 300 is さんびゃく, 600 is ろっぴゃく, 1 to 10 of the month.

- **Hidden な-adjectives:** きれい, 有名 and 嫌い end in an i sound but take な.

- **Verbs in disguise:** 帰る, 入る, 走る, 切る, 知る and 要る look like る-verbs but follow the う-verb pattern.

- **Listening traps (my reading of the question design):** a plan that changes halfway, near-miss times such as しちじ and いちじ, and who will do the action.

## Sitting the exam in India

| City         | Host                                                                     | N5 fee, December 2026                                                                                   |
|--------------|--------------------------------------------------------------------------|---------------------------------------------------------------------------------------------------------|
| New Delhi    | [MOSAI](https://mosai.org.in/examination-and-contest/jlpt-december-2026) | ₹2,200                                                                                                  |
| Chennai      | [ABK-AOTS Dosokai](https://www.jlptchennaiindia.com/)                    | ₹2,207 plus gateway fee                                                                                 |
| Bengaluru    | [BNK](https://jlpt.bnkindia.in/)                                         | ₹2,500                                                                                                  |
| Karur        | JALTRA                                                                   | [₹2,400 plus a convenience fee](https://galvanizetestprep.com/blogs/jlpt-exam-fees-registration-india/) |
| Pune, Mumbai | JALTAP                                                                   | Shown after sign-up                                                                                     |
| Kolkata      | IJWCA                                                                    | Not published                                                                                           |

N5 runs in July and December. The 2027 dates are not out yet. The usual first-Sunday pattern gives 4 July and 5 December. Santiniketan hosts July only.

# Conversations

**All 43 scenes use N5 grammar, plus the few set phrases real life needs.** Play them in the [N5 scene theatre](https://claude.ai/artifact/QpqF9LYjmioWrJzXr1uB3c), or read them in full with furigana in the study book.

Five scenes are written out below, then every scene is listed with its goal and main phrase.

## Five scenes in full

### Code review

| Who  | Japanese                                             | English                                                           |
|------|------------------------------------------------------|-------------------------------------------------------------------|
| Sato | プルリクエストを見ました。一つお願いがあります。     | I looked at your pull request. I have one request.                |
| Amit | はい、何ですか。                                     | Yes, what is it?                                                  |
| Sato | この関数は少し長いですね。二つに分けてください。     | This function is a bit long. Please split it in two.              |
| Amit | 分かりました。名前はこれでいいですか。               | Understood. Is the name all right like this?                      |
| Sato | 名前はそれでいいです。でも、コメントがありませんね。 | The name is fine like that. But there are no comments, are there? |
| Amit | すみません。今日直します。                           | Sorry. I’ll fix it today.                                         |
| Sato | お願いします。ほかはとてもいいです。                 | Please do. The rest is very good.                                 |

### Production is down

| Who  | Japanese                                                 | English                                           |
|------|----------------------------------------------------------|---------------------------------------------------|
| Sato | 本番のサーバーが止まっています。                         | The production server is down.                    |
| Amit | えっ、いつからですか。                                   | What? Since when?                                 |
| Sato | 十分前からです。新しいリリースの後です。                 | For ten minutes. Since the new release.           |
| Amit | じゃあ、前のバージョンに戻しましょうか。                 | Then shall I roll back to the previous version?   |
| Sato | はい、お願いします。                                     | Yes, please.                                      |
| Amit | 戻しました。今、動いています。                           | I’ve rolled it back. It’s running now.            |
| Sato | よかった。ありがとうございます。原因は後で調べましょう。 | Good. Thank you. Let’s look into the cause later. |

### Can you hear me?

| Who    | Japanese                                   | English                                          |
|--------|--------------------------------------------|--------------------------------------------------|
| Sato   | 皆さん、聞こえますか。                     | Can everyone hear me?                            |
| Amit   | はい、聞こえます。でも、画面が見えません。 | Yes, I can hear you. But I can’t see the screen. |
| Sato   | すみません。今、共有します。どうですか。   | Sorry. I’ll share it now. How is it?             |
| Amit   | あ、見えました。ありがとうございます。     | Ah, I can see it. Thank you.                     |
| Sato   | 鈴木さん、ミュートになっていますよ。       | Suzuki-san, you’re on mute.                      |
| Suzuki | すみません。聞こえますか。                 | Sorry. Can you hear me?                          |
| Sato   | はい、大丈夫です。じゃあ、始めましょう。   | Yes, it’s fine. Then let’s start.                |

### At the convenience store

| Who   | Japanese                               | English                                 |
|-------|----------------------------------------|-----------------------------------------|
| Staff | いらっしゃいませ。お弁当は温めますか。 | Welcome. Shall I heat up the lunch box? |
| You   | はい、お願いします。                   | Yes, please.                            |
| Staff | 袋は要りますか。                       | Do you need a bag?                      |
| You   | いいえ、大丈夫です。                   | No, I’m fine.                           |
| Staff | お箸は要りますか。                     | Do you need chopsticks?                 |
| You   | はい、お願いします。                   | Yes, please.                            |
| Staff | 六百二十円です。                       | That’s 620 yen.                         |
| You   | カードでお願いします。                 | By card, please.                        |

### Calling a client

| Who       | Japanese                                                                           | English                                                                                      |
|-----------|------------------------------------------------------------------------------------|----------------------------------------------------------------------------------------------|
| Reception | はい、さくら商事です。                                                             | Hello, Sakura Trading.                                                                       |
| Amit      | インドテックのアミットです。いつもお世話になっております。田中さんをお願いします。 | This is Amit from IndoTech. Thank you for your continued support. May I speak to Tanaka-san? |
| Reception | お世話になっております。申し訳ありません。田中は今会議中です。                     | Thank you for calling. I’m very sorry, Tanaka is in a meeting now.                           |
| Amit      | 何時に終わりますか。                                                               | What time does it finish?                                                                    |
| Reception | 三時に終わります。                                                                 | It finishes at three.                                                                        |
| Amit      | では、三時にまたお電話します。                                                     | Then I’ll call again at three.                                                               |
| Reception | はい、お願いします。                                                               | Yes, thank you.                                                                              |

## Software team, 15 scenes

| Scene                      | Goal                                              | Main phrase                                           |
|----------------------------|---------------------------------------------------|-------------------------------------------------------|
| First day on the team      | Introduce yourself to a dev team                  | よろしくお願いします                                  |
| The morning stand-up       | Say what you did, will do and what blocks you     | 以上です, that’s all                                  |
| Reporting a bug            | Ask when a problem started and say you will check | ちょっといいですか, do you have a moment?             |
| Code review                | Take feedback and promise a fix                   | これでいいですか, is this all right?                  |
| Can I merge this?          | Ask permission and hear what not to do            | マージしてもいいですか, may I merge?                  |
| Production is down         | Ask facts and offer a rollback                    | 本番, production                                      |
| Can you hear me?           | Handle sound and screen trouble                   | 聞こえますか, can you hear me?                        |
| Asking a teammate for help | Ask how to use something and thank them           | 教えてもらえますか, could you show me?                |
| How long will it take?     | Give an estimate and ask for more time            | 〜までに, by a deadline                               |
| What comes first?          | Compare tasks and volunteer                       | 私がやります, I’ll do it                              |
| I need a day off           | Report sick and hand over work                    | 休んでもいいですか, may I take the day off?           |
| Leaving for the day        | Leave politely and wish someone well              | お先に失礼します, excuse me for leaving first         |
| Team lunch                 | Say what you eat and agree on a place             | 食べられないものはありますか, anything you can’t eat? |
| The job interview          | Introduce your background and answer why          | 〜と申します, my name is                              |
| Showing the demo           | Explain the steps and take feature questions      | お見せします, let me show you                         |

## Daily life, 16 scenes

| Scene                      | Goal                                        | Main phrase                                    |
|----------------------------|---------------------------------------------|------------------------------------------------|
| Meeting a new neighbour    | Introduce yourself                          | こちらこそ, the pleasure is mine               |
| Which way to the station?  | Ask the way and check you heard it          | もう一度ゆっくりお願いします, once more slowly |
| At the convenience store   | Answer the till questions and pay           | 大丈夫です, no thank you                       |
| Ordering dinner            | Order and ask what is in a dish             | 何名様ですか, how many people?                 |
| Is this the right train?   | Check the train and the travel time         | 〜番線, platform number                        |
| At the clinic              | Say what hurts and follow the medicine rule | どうしましたか, what’s the matter?             |
| How was your weekend?      | Talk in casual style                        | どうだった?, how was it?                       |
| Making plans               | Agree on a day, time and place              | 〜は大丈夫です, that works for me              |
| Which day is rubbish day?  | Ask about rules and repeat them             | 燃えるごみ, burnable rubbish                   |
| Trying on a shirt          | Ask for a colour and a size                 | 試着してもいいですか, may I try it on?         |
| I left my bag on the train | Describe an object                          | 電車に忘れました, I left it on the train       |
| Visiting a friend’s home   | Enter politely, give a gift, choose a drink | お邪魔します, thank you for having me          |
| Cold today, isn’t it?      | Make small talk about the weather           | 本当に寒いですね, it really is cold            |
| What do you do for fun?    | Talk about hobbies and invite someone       | 難しいですね, that’s a hard one                |
| When you do not understand | Keep the talk alive in Japanese             | 〜は英語で何ですか, what is it in English?     |
| Taking a taxi              | Give a destination and ask the time         | 〜までお願いします, to this place, please      |

## Other jobs, 12 scenes

| Job           | Scene                         | Main phrase                                 |
|---------------|-------------------------------|---------------------------------------------|
| Office        | Calling a client              | いつもお世話になっております                |
| Office        | Exchanging business cards     | まだまだです, I still have a long way to go |
| Restaurant    | Seating guests                | お待たせしました, thank you for waiting     |
| Restaurant    | Calling orders to the kitchen | できました, it’s ready                      |
| Shop          | Helping a customer            | 少々お待ちください, one moment please       |
| Hotel         | Checking a guest in           | ごゆっくりどうぞ, please enjoy your stay    |
| Hospital      | Morning round                 | ご気分はいかがですか, how are you feeling?  |
| Care home     | Bath time                     | 〜の時間ですよ, it’s time for this          |
| Building site | Safety first                  | 必ず, without fail                          |
| School        | Running a class               | いい質問ですね, good question               |
| Delivery      | Dropping off a parcel         | サインをお願いします, please sign           |
| Research lab  | Talking about results         | 結果が違います, the results are different   |

## For N4 and N3 later

Keep the same places and people, and raise the demand. At N4 the stand-up explains a delay and proposes a plan. At N3 the learner disagrees politely, estimates risk and writes the incident report. The scene format does not change.

# Learning resources

**You can reach N5 with free material alone.** The weak spot is full mock tests with listening, because the official samples were offline on 23 December 2026.

The “Checked” column is honest about what I saw: **opened** means I read the page, **linked** means a trusted page pointed to it, **found** means it only showed up in search. I did not watch the videos.

## If you only use eight things

1.  [**Irodori Starter**](https://www.irodori.jpf.go.jp/en/) from the Japan Foundation: 18 lessons, free PDF and audio. The spine.

2.  **Tofugu [hiragana](https://www.tofugu.com/japanese/learn-hiragana/) and [katakana](https://www.tofugu.com/japanese/learn-katakana/)**: shapes, audio and drills in one place.

3.  [**ToKini Andy’s Genki playlist**](https://www.youtube.com/playlist?list=PLA_RcUI8km1NMhiEebcbqdlcHv_2ngbO2): 12 long lessons in English, following a textbook its publisher equates to N5.

4.  [**Kaishi 1.5k**](https://github.com/donkuri/Kaishi): an Anki deck with audio and a sentence on each card.

5.  [**Kanji alive**](https://kanjialive.com/): stroke animation and native audio.

6.  [**Comprehensible Japanese**](https://cijapanese.com): easy listening from the first day.

7.  [**Tadoku free readers**](https://tadoku.org/japanese/en/free-books-en/): picture books from almost zero Japanese.

8.  [**Official N5 samples**](https://www.jlpt.jp/e/samples/n5/index.html): the real format. Still offline on 24 December 2026, so try again later. Until then use [Coto’s mock](https://cotoacademy.com/jlpt-n5-mock-test-online-practice/) with [3A’s N5 listening audio](https://www.3anet.co.jp/np/en/resrcs/388820/).

## Free PDFs

| PDF                                                                                                                                                                                                                                             | What it gives                                                             | Checked                |
|-------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------|---------------------------------------------------------------------------|------------------------|
| [Irodori textbooks](https://www.irodori.jpf.go.jp/en/)                                                                                                                                                                                          | Full course books, grammar sheets, word lists. English and Hindi editions | Opened                 |
| [Marugoto Starter wordbook](https://marugoto.jpf.go.jp/assets/docs/download/starter_a/MarugotoStarterWordbook_EN.pdf)                                                                                                                           | A1 word index in English                                                  | Found                  |
| [Marugoto A1 can-do checklist](https://sydney.jpf.go.jp/jpf/jpfmedia/Fillable-Can-do_Nihongo-check-list_Starter-A1.pdf)                                                                                                                         | Fillable self-check, a good model for unit goals                          | Found                  |
| Tofugu [hiragana book](https://www.tofugu.com/japanese/learn-hiragana-book-pdf/) and [katakana book](https://www.tofugu.com/japanese/learn-katakana-book-pdf/)                                                                                  | Memory hints plus writing sheets                                          | Linked                 |
| [Genki I third edition syllabus](https://bookclub2.japantimes.co.jp/download/files/genki3/genki-3rd_syllabus_E.pdf)                                                                                                                             | Publisher’s lesson-by-lesson grammar order                                | Found                  |
| [Tanos N5 lists](https://www.tanos.co.uk/jlpt/jlpt5/)                                                                                                                                                                                           | Word, kanji and grammar lists                                             | Opened                 |
| [Hiragana mini books](https://classroomresources.sydney.jpf.go.jp/resources/hiragana-mini-books/)                                                                                                                                               | Tiny picture books for the first weeks                                    | Linked                 |
| [JLPT Sydney test guide, December 2026](https://sydney.jpf.go.jp/jpf/jpfmedia/JLPT_December_2026_Australia_Test_Guide.pdf)                                                                                                                      | Section times, scoring, test-day rules                                    | Opened                 |
| Official N5 paper: [2018 vocabulary](https://www.jlpt.jp/samples/sample2018/pdf/N5V.pdf), [2018 grammar and reading](https://www.jlpt.jp/samples/sample2018/pdf/N5G.pdf), [older sample booklet](https://www.jlpt.jp/samples/pdf/N5-mondai.pdf) | The real thing. Longer than today’s exam, which was cut in 2020           | Offline on 23 December |
| [Japan Foundation resource list](https://www.jpf.go.jp/e/project/japanese/education/resource/dl/resource_list_r7_e.pdf)                                                                                                                         | Every official tool by level and language                                 | Opened                 |

## Full courses

| Resource                                                      | N5 part                         | Format and price                      | Checked                            |
|---------------------------------------------------------------|---------------------------------|---------------------------------------|------------------------------------|
| [Irodori online course](https://www.irodori-online.jpf.go.jp) | Starter level                   | Web, free                             | Linked                             |
| [JF e-Learning Minato](https://minato-jf.jp/)                 | A1 courses, then the first A2   | Web, mostly free                      | Opened                             |
| [Marugoto](https://www.marugoto.jpf.go.jp/en/)                | Starter A1                      | Free support files, paid book         | Opened                             |
| [Erin’s Challenge](https://www.erin.jpf.go.jp/en/)            | 25 lessons, use the basic skits | Video and web, free                   | Opened                             |
| [NHK Easy Japanese](https://www.nhk.or.jp/lesson/en/)         | 48-lesson story, most of it     | Audio and web, free                   | Linked, my tools could not open it |
| [Tsunagaru Hirogaru Nihongo](https://tsunagarujp.mext.go.jp/) | Levels 00 and 01                | Scene videos, no price shown          | Opened                             |
| [JF New Delhi beginner course](https://nd.jpf.go.jp/?p=4644)  | All, with a tutor               | Live and web, residents of India only | Opened                             |
| [Genki I](https://genki3.japantimes.co.jp/en/intro)           | Lessons 1 to 12                 | Book, paid                            | Opened                             |

## Long videos

| Video                                                                                                          | Length                                  | Use it for                                   | Checked |
|----------------------------------------------------------------------------------------------------------------|-----------------------------------------|----------------------------------------------|---------|
| [Game Gengo: complete N5 grammar](https://www.youtube.com/watch?v=_ojVS-KgDEg)                                 | 2 h 09 min                              | One full review pass, with game examples     | Linked  |
| [ToKini Andy: Genki I](https://www.youtube.com/playlist?list=PLA_RcUI8km1NMhiEebcbqdlcHv_2ngbO2)               | 12 lessons, first two are 30 and 51 min | Learning the grammar the first time          | Linked  |
| [Nihongonomori: N5 grammar](https://www.youtube.com/watch?v=QKbdZPMMfRw)                                       | 1 h 29 min                              | Last revision before the exam                | Linked  |
| [Learn Japanese with Riho: N5](https://www.youtube.com/playlist?list=PLlKYMnvQa9jAgvanSRBNGt5fBLzg9hhLV)       | 76 short lessons                        | One point at a time                          | Linked  |
| [Ohayou Japanese: N5 in Hindi](https://www.youtube.com/playlist?list=PLeYdnJmvMOJzHBJ-oBsLMTIWsoKejvA7D)       | 26 videos, about 22 min each            | Hindi explanations, follows Minna no Nihongo | Linked  |
| [JapanesePod101: hiragana in one hour](https://youtu.be/6p9Il_j0zjc), [katakana](https://youtu.be/s6DKRgtVLGA) | About 1 h each                          | Kana in one sitting                          | Linked  |
| [Japanese Ammo with Misa](https://www.youtube.com/c/JapaneseAmmowithMisa)                                      | Channel                                 | Long, detailed grammar in English            | Linked  |
| [Learn Japanese in Tamil: N5](https://www.youtube.com/playlist?list=PLQW6hqa3Oxmti1ABkXvszCEY3ynKXMXyF)        | 12 lessons                              | Tamil explanations                           | Linked  |

## Grammar

| Resource                                                                         | N5 part                                  | Price                                  | Checked |
|----------------------------------------------------------------------------------|------------------------------------------|----------------------------------------|---------|
| [Tae Kim’s Guide](https://guidetojapanese.org/learn/grammar)                     | Basic grammar, early essential grammar   | Free                                   | Opened  |
| [JLPT Sensei N5 list](https://jlptsensei.com/jlpt-n5-grammar-list/)              | 84 points with examples                  | Free                                   | Opened  |
| [Wikibooks N5 grammar](https://en.wikibooks.org/wiki/JLPT_Guide/JLPT_N5_Grammar) | Short list                               | Free                                   | Opened  |
| [Bunpro](https://bunpro.jp/pricing)                                              | N5 path, grammar with spaced review      | Reading free, reviews from \$5 a month | Opened  |
| [MLC N5 lessons](https://www.mlcjapanese.co.jp/n5.html)                          | Lessons and practice from a Tokyo school | Not checked                            | Found   |

## Kana, kanji and words

| Resource                                                                                                                                                                                                   | Use it for                         | Price              | Checked |
|------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------|------------------------------------|--------------------|---------|
| [Tofugu Kana Quiz](https://kana-quiz.tofugu.com/)                                                                                                                                                          | Fast typed recall                  | Free               | Linked  |
| [Real Kana](https://realkana.com/)                                                                                                                                                                         | Row-by-row drills in several fonts | Not stated         | Linked  |
| Hiragana Memory Hint, [iOS](https://apps.apple.com/us/app/hiragana-memory-hint-english-version/id1023654862) and [Android](https://play.google.com/store/apps/details?id=jp.jfkc.HiraganaMemoryHintApp.En) | Picture hints and four quiz types  | Free               | Linked  |
| [WaniKani](https://www.wanikani.com)                                                                                                                                                                       | Kanji by levels                    | Levels 1 to 3 free | Opened  |
| [open-anki-jlpt-decks](https://github.com/jamsinclair/open-anki-jlpt-decks)                                                                                                                                | N5 word deck, 718 rows             | Free               | Opened  |
| [Jisho](https://jisho.org)                                                                                                                                                                                 | Dictionary lookup                  | Free               | Linked  |

## Listening and reading

| Resource                                                                                                                        | When to start              | Price                                    | Checked |
|---------------------------------------------------------------------------------------------------------------------------------|----------------------------|------------------------------------------|---------|
| [Comprehensible Japanese on YouTube](https://www.youtube.com/@cijapanese)                                                       | From the first day         | Free beginner videos                     | Linked  |
| [Japanese with Shun, Genki 1 level](https://youtube.com/playlist?list=PLUqu4MKiV5q83qPR7zI7w7ucLWerAT0R5)                       | Stage 4 of the route below | Free, transcripts paid                   | Linked  |
| [Nihongo con Teppei for beginners](https://podcasts.apple.com/us/podcast/id1471500012)                                          | Stage 5                    | Free                                     | Found   |
| [Meg’s Diary, N5 podcast](https://podcasts.apple.com/us/podcast/jlpt-n5-japanese-podcast-for-beginners-megs-diary/id1736653108) | Stage 5                    | Free                                     | Found   |
| [Tadoku readers](https://tadoku.org/japanese/en/free-books-en/)                                                                 | Stage 3, level Start       | Free                                     | Opened  |
| [Crunchy Nihongo stories](https://crunchynihongo.com/hiragana-reading-practice/)                                                | Stage 2, hiragana only     | Free                                     | Linked  |
| [Yomujp](https://yomujp.com/)                                                                                                   | Stage 5                    | Free                                     | Linked  |
| [Easy Japanese Stories](https://www.easyjapanesestories.com/)                                                                   | Mid course                 | Free                                     | Linked  |
| [NHK News Web Easy](https://news.web.nhk/news/easy/)                                                                            | After N5                   | Now asks readers to accept NHK ONE terms | Opened  |

## Japanese for work

**Two beginner books from one series fit the software scenes best.** I saw them in the publisher’s catalogue, not on paper.

| Resource                                                                                                                           | Use it for                                                  | Checked                                                    |
|------------------------------------------------------------------------------------------------------------------------------------|-------------------------------------------------------------|------------------------------------------------------------|
| ゲンバの日本語 単語帳 IT, ISBN 978-4-88319-901-3                                                                                   | IT words with example sentences, beginner level, 2022       | [Catalogue](https://www.3anet.co.jp/pdf/2024catalogue.pdf) |
| ゲンバの日本語 基礎編, ISBN 978-4-88319-875-7                                                                                      | Ten workplace situations at late N5 grammar                 | [Catalogue](https://www.3anet.co.jp/pdf/2024catalogue.pdf) |
| [Japan Dev word list](https://japan-dev.com/blog/essential-japanese-for-software-engineers?lang=jp)                                | Stand-up, release and planning words                        | Opened                                                     |
| [TokyoDev on working with Japanese engineers](https://www.tokyodev.com/articles/working-and-communicating-with-japanese-engineers) | How teams talk and disagree                                 | Opened                                                     |
| [June on git words](https://dev.to/jun_f_kirk/the-japanese-you-learned-wont-help-you-say-git-push-4loo)                            | マージする, デプロイする and friends, from a Tokyo engineer | Opened                                                     |
| [Ministry workplace goals](https://www.mhlw.go.jp/content/11800000/000773360.pdf)                                                  | Real beginner can-dos: late, sick, starting work            | Opened                                                     |
| はじめて学ぶ介護の日本語, ISBN 978-4-88319-847-4                                                                                   | Care work, talking to residents                             | [Catalogue](https://www.3anet.co.jp/pdf/2024catalogue.pdf) |

## Mock tests

| Test                                                                               | What it covers                          | Checked                |
|------------------------------------------------------------------------------------|-----------------------------------------|------------------------|
| [Official N5 samples](https://www.jlpt.jp/e/samples/n5/index.html)                 | Every question type, with audio         | Offline on 23 December |
| [Coto Academy N5 mock](https://cotoacademy.com/jlpt-n5-mock-test-online-practice/) | 68 questions with answers, no listening | Opened                 |
| [Nihongo Master N5 test](https://www.nihongomaster.com/jlpt-n5-practice-test)      | Not reviewed                            | Found                  |

## A route through the free resources

Move on when you pass the check, not when a set time is over. The whole route is about 190 hours by my estimate, longer than the app because the material is spread over many sites.

| Stage | Lessons                         | Words and kanji                 | Listening and reading                 | Check                                   |
|-------|---------------------------------|---------------------------------|---------------------------------------|-----------------------------------------|
| 1     | Hiragana                        | None                            | Comprehensible Japanese, 10 min a day | Read all hiragana                       |
| 2     | Katakana, Irodori 1 and 2       | 10 new words a day              | Mini books                            | Read all kana                           |
| 3     | Andy 1 to 3, Irodori 3 to 6     | 10 words a day, 5 kanji a week  | Tadoku level Start                    | Introduce yourself, shop, tell the time |
| 4     | Andy 4 to 6, Irodori 7 to 10    | 10 words a day, 8 kanji a week  | Tadoku level 0, Shun                  | Past tense and て-form                  |
| 5     | Andy 7 to 9, Irodori 11 to 14   | 10 words a day, 10 kanji a week | Teppei, Yomujp                        | Plain forms, grammar checklist          |
| 6     | Andy 10 to 12, Irodori 15 to 18 | 10 words a day, 10 kanji a week | Tadoku level 1                        | Comparisons, plans, wishes              |
| 7     | Game Gengo review               | Fill gaps against the N5 list   | Teppei daily                          | First mock                              |
| 8     | Weak points only                | Missing words                   | 3A listening audio                    | Official samples if back                |
| 9     | Light review                    | Reviews only                    | Same                                  | Second timed mock                       |

Every point where a learner gets stuck on this route is a lesson the app should fix.

## What you may copy into the app

| Source                                                                                                             | Rule                                                                                                                |
|--------------------------------------------------------------------------------------------------------------------|---------------------------------------------------------------------------------------------------------------------|
| [Kanji alive](https://kanjialive.com/)                                                                             | Yes, with credit (CC BY 4.0)                                                                                        |
| [Tanos lists](https://www.tanos.co.uk/jlpt/sharing/)                                                               | Yes, with credit (CC BY)                                                                                            |
| [Tae Kim](https://guidetojapanese.org/learn/grammar)                                                               | Not in a paid app (CC BY-NC-SA)                                                                                     |
| [Irodori](https://www.irodori.jpf.go.jp/en/privacy.html) and [Marugoto](https://marugoto.jpf.go.jp/en/sitepolicy/) | Link only. Commercial use is barred                                                                                 |
| [Kaishi 1.5k](https://github.com/donkuri/Kaishi)                                                                   | Study only. It states no licence                                                                                    |
| [WaniKani](https://www.wanikani.com/terms), Genki, Minna no Nihongo, past JLPT papers                              | Never copy text, hints, examples or questions                                                                       |
| YouTube                                                                                                            | Embed the player only, and [never behind a paywall](https://developers.google.com/youtube/terms/developer-policies) |

# Competitors

**Duolingo owns the habit, LingoDeer and MaruMori own the teaching, Wagotabi owns the fun. Nobody I found combines all three for N5.**

Evidence comes from the WaniKani and Bunpro forums, app stores, Steam, Trustpilot and news. Reddit could not be opened directly and is left out, and Google Play was not checked. User views are paraphrased, and most points rest on one or two people, so they show that a complaint exists, not how common it is.

## Side by side

| Product          | Price                                                                                                                                                                     | Best at                                                     | What users complain about                                                                                   | Lesson for you                                        |
|------------------|---------------------------------------------------------------------------------------------------------------------------------------------------------------------------|-------------------------------------------------------------|-------------------------------------------------------------------------------------------------------------|-------------------------------------------------------|
| Duolingo         | Free with ads and energy. Super about [\$96 a year](https://www.dealnews.com/features/duolingo/cost) in the US                                                            | Habit, polish, one clear next step                          | Thin grammar, wrong audio, daily energy limit                                                               | Copy the clarity, not the limits                      |
| LingoDeer        | [₹9,900 a year](https://apps.apple.com/in/app/lingodeer-learn-languages/id1261193709) in India                                                                            | Grammar notes, native audio                                 | Price, subscription prompts                                                                                 | Good notes at an Indian price is open space           |
| Airlearn         | [₹399 to ₹799 a year](https://apps.apple.com/in/app/unacademy-learn-a-language/id6479639235)                                                                              | Teaches before it quizzes, Hindi and other Indian languages | Feels flat and repetitive next to Duolingo                                                                  | Explaining first is not enough without life           |
| Busuu            | [₹909 to ₹2,549 a year](https://apps.apple.com/in/app/busuu-language-learning/id379968583)                                                                                | Native speakers correct your writing                        | [Barely covers kanji, no JLPT link](https://www.nihongomaster.com/compare/busuu) (a rival’s review)         | Exam alignment matters                                |
| MaruMori         | [\$8.99 a month](https://marumori.io)                                                                                                                                     | Guided path on an island map, warm grammar lessons          | No holiday mode, no easy reset                                                                              | The closest rival. Beat it on free N5 and forgiveness |
| renshuu          | [Free without limits, Pro from \$6.99](https://apps.apple.com/us/app/renshuu/id1542730063)                                                                                | Depth, games, a responsive maker                            | [Cluttered and confusing at first use](https://community.wanikani.com/t/renshuu-is-toooo-underrated/68944)  | Hide options until they are needed                    |
| WaniKani         | [About \$9 a month](https://cotoacademy.com/?p=77425), first 3 levels free                                                                                                | Kanji in a fixed order with memory stories                  | No undo, rigid levels, no writing, no official app                                                          | Add undo from day one                                 |
| Bunpro           | [\$5 a month](https://bunpro.jp/pricing)                                                                                                                                  | Grammar with spaced review                                  | [Unclear which answer it wants, busy screen](https://community.wanikani.com/t/bunpro-should-i-get-it/70810) | Say why a valid answer is not the target              |
| Anki with Kaishi | Free, [paid on iPhone](https://www.tofugu.com/reviews/anki/)                                                                                                              | Power and control                                           | Hard to set up, dated look                                                                                  | Same engine, no setup                                 |
| Migii            | [About \$30 to \$44 a year](https://apps.apple.com/us/app/jlpt-test-n2-n3-n4-n5-mytest/id1463267540)                                                                      | Timed mock exams                                            | Wrong answers, suspected AI content                                                                         | Checked questions are a selling point                 |
| Todaii           | [Free with ads](https://apps.apple.com/us/app/easy-japanese-news-%E7%B0%A1%E5%8D%98%E3%81%AA%E6%97%A5%E6%9C%AC%E3%81%AE%E3%83%8B%E3%83%A5%E3%83%BC%E3%82%B9/id1107177166) | Graded news with tap lookup                                 | Too hard for day one, an update wiped saved data                                                            | Stories with only known words                         |
| Wagotabi         | [\$9.99 once](https://store.steampowered.com/app/2701720/Wagotabi)                                                                                                        | A real game: 98% positive from 1,713 reviews                | [Limited content, hard for beginners](https://vaporlens.app/app/2701720/wagotabi_a_japanese_journey)        | People will pay for real play                         |
| Hibi             | [\$7.99 a month](https://apps.apple.com/app/id6774311698)                                                                                                                 | N5 only: 1,100 words, 45 grammar lessons, tracing           | One rating so far                                                                                           | “N5 only” alone is not unique                         |

## Duolingo’s Japanese course

**It grew from [221 units](https://duolingodata.com/dat/jafen221v2.html) in October 2025 to [1,030](https://duolingodata.com/dat/jafen1030v2.html) in November 2026.** The A1 part is 70 units, which I read as roughly N5. Duolingo Data is a fan-run tracker, not an official page.

What learners say went wrong, all 2024 to 2026 unless marked:

| Complaint                                                                  | Where                                                                                                   |
|----------------------------------------------------------------------------|---------------------------------------------------------------------------------------------------------|
| The particle は read as “ha”, odd pauses inside words, hints split wrongly | [Bunpro forum, Aug 2026](https://community.bunpro.jp/t/duolingo-revamped-japanese-course/205271)        |
| Garbled sentences that look machine-made                                   | [Bunpro forum, Aug 2026](https://community.bunpro.jp/t/duolingo-revamped-japanese-course/205271)        |
| Too little grammar teaching                                                | [Bunpro forum, Jul 2026](https://community.bunpro.jp/t/duolingo-revamped-japanese-course/205271)        |
| Kanji section never explains the two kinds of reading                      | [Bunpro forum, Jul 2026](https://community.bunpro.jp/t/duolingo-revamped-japanese-course/205271)        |
| Only “one” passes for 一つ, “one thing” fails                              | [Bunpro forum, Aug 2026](https://community.bunpro.jp/t/duolingo-revamped-japanese-course/205271?page=2) |
| After the update, it assumes words the learner never met                   | [Bunpro forum, Jul 2026](https://community.bunpro.jp/t/duolingo-revamped-japanese-course/205271)        |
| Restarting to fix that also wipes kana and kanji progress                  | [Bunpro forum, Jul 2026](https://community.bunpro.jp/t/duolingo-revamped-japanese-course/205271)        |
| Repetitive, and little was remembered near day 300                         | [Bunpro forum, Jul 2026](https://community.bunpro.jp/t/duolingo-revamped-japanese-course/205271)        |
| Same word in kanji in one lesson, in hiragana in the next                  | [Migaku review, Dec 2025](https://migaku.com/blog/japanese/duolingo-japanese-review) (a rival)          |
| Word tiles that glue several words together                                | [WaniKani forum, Jan 2024](https://community.wanikani.com/t/story-of-a-duo-refugee-1/64325?page=2)      |
| Kanji writing teaches only one reading                                     | [WaniKani forum, Jan 2024](https://community.wanikani.com/t/story-of-a-duo-refugee-1/64325?page=2)      |
| Wrong readings and weak grammar notes, already in 2022                     | [WaniKani forum, 2022](https://community.wanikani.com/t/using-duolingo-the-horror/51288?page=17)        |

Beyond Japanese, a petition against the energy system has [3,035 signatures](https://www.change.org/p/duolingo-hearts-not-energy). One tester [ran out near the end of the third lesson](https://www.androidauthority.com/duolingo-web-app-trick-3711603/). In a reader poll, [11% said they were quitting](https://www.androidauthority.com/duolingo-course-upgrade-complaints-3685447/) over course updates, and 48% were annoyed but staying.

What they praise: kana practice, the daily habit, timed word matching, and silly sentences that stick.

## How Duolingo’s screens work, and what to take

| Pattern                              | Why it works                                                                                                             | Your version                                                  |
|--------------------------------------|--------------------------------------------------------------------------------------------------------------------------|---------------------------------------------------------------|
| One vertical path, one next step     | [Learners were unsure they were using the old tree correctly](https://blog.duolingo.com/new-duolingo-home-screen-design) | One path with a percent-to-N5 bar, but any node can be opened |
| Short lesson, instant right or wrong | Fast loop, low cost to start                                                                                             | The wrong state also says why in one line                     |
| Mistakes come back at the end        | Errors become practice                                                                                                   | Same, and each miss joins the review queue                    |
| Characters react                     | [Humour lowers the fear of mistakes](https://blog.duolingo.com/shape-language-duolingos-art-style/)                      | An original cast with its own look                            |
| Trace and write characters           | Motor practice                                                                                                           | Canvas tracing from lesson 1                                  |
| Streak with freezes                  | Loss aversion with a net                                                                                                 | A review-only day counts, rest days are planned               |
| Weekly leagues                       | Social comparison                                                                                                        | Opt in, scored on words remembered                            |
| Energy                               | Pushes upgrades                                                                                                          | Do not build it                                               |

## What Duolingo’s own tests showed

These measure return visits, not learning.

| Change                                     | Result                                                                                                                    |
|--------------------------------------------|---------------------------------------------------------------------------------------------------------------------------|
| Sign-up screen moved later                 | [About 20% more daily users](https://review.firstround.com/the-tenets-of-a-b-testing-from-duolingos-master-growth-hacker) |
| Leaderboards                               | [17% more learning time](https://www.lennysnewsletter.com/p/how-duolingo-reignited-user-growth)                           |
| One lesson is enough for the streak        | [3.3% better day-14 retention](https://blog.duolingo.com/improving-the-streak)                                            |
| Reminder 23.5 hours after the last session | [5% more daily users](https://review.firstround.com/the-tenets-of-a-b-testing-from-duolingos-master-growth-hacker)        |
| Weekend streak protection                  | [4% better day-14 retention](https://review.firstround.com/the-tenets-of-a-b-testing-from-duolingos-master-growth-hacker) |
| Limited-moves counter from a puzzle game   | [No change](https://www.lennysnewsletter.com/p/how-duolingo-reignited-user-growth)                                        |

## Patterns worth borrowing from the specialists

- **MaruMori:** a map tied to level, and a reading after every five grammar lessons.

- **Bunpro:** a “read and grade yourself” mode beside typing, and extra repeats of missed items.

- **Wagotabi:** English fades out as the learner grows, and regions act as chapters.

- **Satori Reader:** furigana only on kanji the learner does not know yet.

- **jpdb:** teach the parts, then the kanji, then the word.

- **renshuu:** story pages as a reward for study.

## Where beginners get stuck before N5

- **No structure.** One learner kept [restarting at kana for two years](https://community.wanikani.com/t/hi-i-wanted-to-ask-what%E2%80%99s-the-best-step-by-step-way-to-learn-japanese/72644). Others in the thread describe too much choice.

- **Listening speed.** Even simple sentences outrun someone who translates each word, as a [Bunpro user](https://community.bunpro.jp/t/getting-past-the-n5-hurdle/207818) put it.

- **First reading.** The easiest stories in a good reader app were still too hard after two years.

- **Katakana** takes longer than hiragana, because of look-alikes and less exposure.

- **Review pile-ups.** Items you keep failing and cannot pause are demotivating.

Particles and counters are widely assumed to be hard. I found no source for that, so test it with your own users.

## Ranked openings

1.  **One guided N5 path** that says what to do today, on a clean screen. Medium effort.

2.  **Forgiving reviews:** undo, daily cap, holiday mode, reset, help for repeat misses. Small.

3.  **A listening ladder** made for N5. Medium.

4.  **Tiny stories** that use only learned words. Medium.

5.  **Fair answer checking** that explains near misses. Medium.

6.  **Checked content** with a public fix log. Medium, ongoing.

7.  **Mock exams whose mistakes feed your reviews.** Medium.

8.  **A real game loop** across all of N5. Large, so grow it on top of 1 to 4.

Before you build, spend an hour inside each of MaruMori, renshuu, Bunpro and Hibi. I read about these apps but did not use them.

# Learning science

**Three things carry most of the weight: recall, spacing and ear training.** The rest of the app should make people come back and do those three.

I read abstracts, page summaries and search extracts, not full papers. Recheck a number before you print it in marketing.

## What the papers support

| Method                 | What was found                                                                                                                                                              | Limits                                                                                                                                                         | Build it as                                                                        |
|------------------------|-----------------------------------------------------------------------------------------------------------------------------------------------------------------------------|----------------------------------------------------------------------------------------------------------------------------------------------------------------|------------------------------------------------------------------------------------|
| Recall practice        | [Recalling an answer helped more than recognising it](https://pubmed.ncbi.nlm.nih.gov/25150680/) (Rowland 2014, a review of many studies)                                   | Mostly students in labs                                                                                                                                        | Two unaided recalls per new item. Multiple choice for at most 40% of later prompts |
| Spacing                | [Medium to large effect](https://ir.lib.uwo.ca/etd/8600/) across 48 language experiments. Equal and growing gaps did equally well (Kim and Webb)                            | Varies by task                                                                                                                                                 | Growing gaps, because they save time, not because they teach better                |
| Gap length             | [Best gap was 20 to 40% of a one-week delay, 5 to 10% of a one-year delay](https://pubmed.ncbi.nlm.nih.gov/19076480/) (Cepeda 2008, over 1,350 people)                      | One review only                                                                                                                                                | Let gaps grow to several weeks once recall is steady                               |
| Several voices         | [Clear gain in hearing hard sounds, g = 0.67 against control](https://www.cambridge.org/core/product/6ABB8C1F32D88D53EA8D05A4565E76F6/core-reader), kept later (79 studies) | Gains flatten after about 400 minutes                                                                                                                          | 3 minutes a day of long and short vowels, っ and ん                                |
| Mixed speeds           | [Training only on fast speech gave no solid overall gain](https://www.isca-archive.org/interspeech_2006/hirata06_interspeech.html) for Japanese vowel length (Hirata 2006)  | Abstract only                                                                                                                                                  | Slow, normal and fast audio in the same drill                                      |
| Prompt before answer   | [Making learners fix the error beat handing them the answer](https://www.cambridge.org/core/product/4999EE1C8379B2BF026B148EAF373CA1) (Lyster and Saito 2010, 827 learners) | Classroom speaking, not apps                                                                                                                                   | Hint, second try, then the answer with one reason                                  |
| Clear grammar teaching | [Explicit teaching 1.13 against implicit 0.54](https://issuu.com/betifca/docs/libro_ingles/33) (Norris and Ortega 2000)                                                     | [A later review found only a minor difference](https://figshare.com/collections/Thirty-five_years_of_ISLA_on_form-focused_instruction_A_meta-analysis/4163639) | A rule card of 40 words and two examples, then practice                            |
| Handwriting            | [Writing helped shape, typing helped sound](https://www.lrdc.pitt.edu/perfettilab/pubpdfs/Writing%20strengthens%20Guan%20JEP.pdf) (Guan 2011)                               | Learners of Chinese, about 30 people each                                                                                                                      | Trace twice, write once from memory, type the reading                              |
| Repeated meetings      | [Medium link, r = 0.34](https://zendy.io/title/10.1111/lang.12343) between number of encounters and words learned (Uchihara 2019)                                           | Correlation                                                                                                                                                    | Each word in at least 3 sentences and 8 meetings                                   |
| Easy reading           | [Small to medium effect](https://scholarspace.manoa.hawaii.edu/items/b52a5591-ec04-4026-816f-434361a4e899), larger for adults and web stories (Jeon and Day 2016)           | Mostly learners of English                                                                                                                                     | One tiny story per unit, almost all known words                                    |
| Related words together | [Recall 42.6% for related sets, 56.4% for unrelated](https://www.ncbi.nlm.nih.gov/pmc/articles/PMC9556891/) (2022, 102 students)                                            | Only after 8 meetings                                                                                                                                          | Spread colours, family and weekdays over lessons                                   |
| Mixing look-alikes     | [Mixing helps overall, but hurt word learning](https://pubmed.ncbi.nlm.nih.gov/31556629/) (Brunmair and Richter 2019)                                                       | Few language studies                                                                                                                                           | Teach in a small block, then mix シ with ツ and は with が from day 2              |
| Goal-based AI talk     | [g = 0.61](https://www.cambridge.org/core/product/31847710516602398819C5E594038E7B/core-reader), best when there was a task to finish                                       | 16 small studies, signs of bias                                                                                                                                | Missions such as “order ramen, ask the price”                                      |

## Learning fast and keeping it

**These five methods shape the conversation scenes.** I read abstracts and search extracts, not the full papers.

| Method                                         | What was found                                                                                                                                                                                                                                                                                                                                                                                 | How sure                          | In the app                                      |
|------------------------------------------------|------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------|-----------------------------------|-------------------------------------------------|
| Recall until right, then relearn on later days | [Each extra session raised recall a week later](https://journals.sagepub.com/doi/full/10.1177/09637214221100484), and [about three may be enough](https://www.psychologicalscience.org/?p=193451)                                                                                                                                                                                              | Strong, more than a dozen studies | Next day, 3 days, 7 days                        |
| Repeat the same speaking task                  | [Pauses kept falling up to the fourth try](https://eprints.lancs.ac.uk/78248/1/Taskrepetion_SSLA_Authorversion.pdf), whatever the level. An [earlier study of 24 students](https://www.lrdc.pitt.edu/perfettilab/pubpdfs/de%20Jong%20Language%20Learning.pdf) used repeated speeches                                                                                                           | Moderate                          | Four takes of one scene                         |
| Learn set phrases whole                        | [Phrase use and speaking speed were linked, r = 0.56](https://pmc.ncbi.nlm.nih.gov/articles/PMC9501997). [Teaching phrases](https://teslcanadajournal.ca/index.php/tesl/article/download/1271/1106) helped a small group                                                                                                                                                                       | Moderate, small samples           | Two key phrases per scene                       |
| Say it aloud                                   | [Words said aloud are remembered better](https://journals.sagepub.com/doi/10.1177/0963721417691356), also for [second-language words](https://cris.iucc.ac.il/en/publications/the-effect-of-vocal-production-on-vocabulary-learning-in-a-second/). It helps [memory, not understanding](https://uwaterloo.ca/memory-attention-cognition-lab/sites/default/files/uploads/documents/mc-2024.pdf) | Strong for memory                 | Take 4 and the encore                           |
| Act a role                                     | A [review of drama in class](https://journals.sagepub.com/doi/10.3102/0034654314540477) was positive. [One thesis](https://etd.auburn.edu/handle/10415/4591) found no gain in speech or words                                                                                                                                                                                                  | Mixed                             | A reason to enjoy practice, not the main method |

## What is weaker than it looks

- **Kana picture hints.** [No benefit after 2 to 5 days](https://jpf.repo.nii.ac.jp/record/337/files/Sekai13_matsunaga.pdf) among 66 beginners. Keep them as a fun opening, then fade them.

- **Coloured kanji parts with autoplay strokes.** [They lowered accuracy at first and made no difference a week later](https://pmc.ncbi.nlm.nih.gov/articles/PMC9403612). Play stroke order only on tap.

- **Shadowing.** It is [popular and looks helpful for listening](https://journals.sagepub.com/doi/10.1177/0033688218771380), but I found no pooled effect size. Offer it with no score.

- **Learning styles.** [No adequate evidence](https://www.psychologicalscience.org/news/releases/learning-styles-debunked-there-is-no-evidence-supporting-auditory-and-visual-learning-psychologists-say.html) for matching lessons to “visual” or “auditory” people. Skip the quiz.

- **Kana before romaji.** Common advice, and my advice too, but I found no study that tested it.

## Games, streaks and habit

- Games gave [a real gain in learning, g = 0.49](https://link.springer.com/article/10.1007/s10648-019-09498-w). The gain in motivation was not significant in the stricter studies.

- Competition worked better [when mixed with teamwork](https://link.springer.com/article/10.1007/s10648-019-09498-w). Build team quests before leaderboards.

- The shine fades: gains were [1.87 for under a week and 0.52 for one to three months](https://pmc.ncbi.nlm.nih.gov/articles/PMC10591086/). Plan something new around weeks 2, 5, 9 and 14.

- A visibly broken streak [lowers later effort](https://udspace.udel.edu/items/42ce576b-8e1f-429a-8541-e29e48dbcfbb), and a way to repair it softens the harm. Show “5 of 7 days” and let one review set repair a miss.

- Habits took [66 days on average](https://www.ucl.ac.uk/news/2009/aug/how-long-does-it-take-form-habit) in one study of 96 people, with a wide range. Never promise 21 days.

- In one semester of French, [minutes spent in the app mostly did not predict gains](https://www.cambridge.org/core/product/68C0E7E296669798089C84CDC7F3BB9E/core-reader). Measure recall after 7 and 30 days instead.

## An 8-minute lesson

| Minute | Step          | What happens                                               |
|--------|---------------|------------------------------------------------------------|
| 0:00   | Warm-up       | 8 to 10 due reviews, mixed types                           |
| 1:30   | Learn         | 4 to 6 new items with sound, picture and one sentence      |
| 3:00   | Recall        | Each new item twice without help. Hint, second try, answer |
| 4:30   | Ear game      | 10 quick “which did you hear?” rounds                      |
| 5:30   | Write or type | New characters only                                        |
| 6:15   | Mini scene    | A 3 to 4 line dialogue using today’s items                 |
| 7:30   | Exit check    | Three recalls, then “you can now order a drink”            |

No paper says 8 minutes is the best length. Test 6, 8 and 12 and compare recall a week later.

## Review scheduler settings

| Setting        | Value                                                                                                      |
|----------------|------------------------------------------------------------------------------------------------------------|
| Algorithm      | FSRS through [ts-fsrs](https://github.com/open-spaced-repetition/ts-fsrs), default weights, version pinned |
| Target recall  | 90%, with a light mode at 85%                                                                              |
| Longest gap    | 45 days, so everything returns before the exam                                                             |
| Cards per item | Start with one. Add a “say or write it” card after 7 days for grammar and the top 300 words                |
| Daily cap      | 100 reviews. Spread any backlog over a week                                                                |
| Grading        | Automatic: wrong, right after a hint, or right                                                             |

A simulation of one learner taking the course at a steady pace, not real user data, gives this load:

| Setup              | Reviews a day | Minutes a day | Busiest week     |
|--------------------|---------------|---------------|------------------|
| One card per item  | 33            | 9             | 11 minutes a day |
| Two cards per item | 66            | 13            | 18 minutes a day |

Real people forget more and miss days, so plan for 20 to 30% extra.

## Do not build

1.  Hearts or energy that block practice after a mistake.

2.  Guilt messages, sad mascots or paid streak repair.

3.  A leaderboard that is on by default.

4.  A whole colour, family or counter set in one lesson.

5.  Listening drills with one voice or one speed.

6.  Romaji left on after the kana units.

7.  Any claim in marketing that has no checked source.

# Product design

**One line that sets the app apart: “Review builds your town, mistakes never lock you out, and every sentence is checked.”**

## First ten minutes

1.  Hear あ, tap あ. The first correct answer comes within 60 seconds, before any sign-up.

2.  Read a real word, いえ (house), by the end of lesson 1.

3.  Pick a pace and a first set of scenes: daily life, software team or another job.

4.  Fill in one sentence: “After \_\_\_, I will study at \_\_\_.”

5.  After lesson 2, offer “Add to home screen”. Ask for an account by day 7, once there is progress to protect.

6.  Offer a kana test-out for anyone who already reads some.

## Exercise types

Eight ship with the first version. The rest arrive with the full N5 course. Every game is a new skin on one of these.

| Exercise                            | Trains                   | Phase         |
|-------------------------------------|--------------------------|---------------|
| Choose the meaning, reading or word | Recognition              | First version |
| Hear and pick                       | Listening                | First version |
| Near-twin sounds, きて or きって    | Ear                      | First version |
| Match pairs                         | Speed                    | First version |
| Trace the stroke                    | Writing                  | First version |
| Type in kana                        | Recall                   | First version |
| Tile order, one word per tile       | Word order               | First version |
| Particle slot                       | Grammar                  | First version |
| Conjugate                           | Verb and adjective forms | Full N5       |
| Write from memory                   | Writing                  | Full N5       |
| Find the star                       | Exam format              | Full N5       |
| Reply to a line                     | Listening, exam format   | Full N5       |
| Say it in the scene                 | Listening, exam format   | Full N5       |
| Listen for the task, one play       | Listening, exam format   | Full N5       |
| Read the notice                     | Reading, exam format     | Full N5       |
| Short passage                       | Reading, exam format     | Full N5       |
| Shadow the line                     | Speaking                 | Full N5       |
| Which rule was broken?              | Grammar                  | Full N5       |

## Conversation play

**A scene is a two-minute show the learner performs four times.** The working version is the [N5 scene theatre](https://claude.ai/artifact/QpqF9LYjmioWrJzXr1uB3c).

| Step        | What the learner sees                              | On a mistake                                                |
|-------------|----------------------------------------------------|-------------------------------------------------------------|
| Watch       | Both speakers, sound, furigana, English            | A wrong answer to the question sends them back to the scene |
| Choose      | The English of their line and three Japanese lines | The partner looks puzzled, and the first word is shown      |
| Build       | Word tiles, one of which does not belong           | A hint about order or the odd tile, then the line           |
| From memory | Only the English. They speak, then compare         | The line comes back later in the same take                  |
| Encore      | The English of two key phrases                     | The phrase returns until recalled                           |

Rules that keep it fun and fair:

- A missed line comes back at most twice in a take, so nobody gets stuck.

- The partner’s face is the feedback. There are no hearts and no red screens.

- A last card changes one fact, such as Friday to Monday or a shirt in the wrong size. The learner says the scene again with the change.

- Scenes with grammar from later units open early as set phrases. The pack marks which patterns those are.

- Each scene lists its sources, so a learner can see where a phrase comes from.

## Ten game ideas

| Game                 | What it teaches                  | How it plays                                                                                                                      | Effort          |
|----------------------|----------------------------------|-----------------------------------------------------------------------------------------------------------------------------------|-----------------|
| Particle switchyard  | は が を に で へ と も          | A train carries a noun and a verb. Set the switch to the right particle. A wrong switch plays a funny scene of what you just said | Small           |
| Te-form forge        | Verb groups and て-form          | Drop a verb in the right furnace, hammer the ending. Faulty ones come back later                                                  | Small           |
| Ekiben builder       | Word order                       | Pack a lunch box with word tiles, matching the star question                                                                      | Small           |
| Kana dojo            | Reading speed, strokes           | Clean strokes split bamboo. Duels between シ and ツ, ぬ and め                                                                    | Small to medium |
| Konbini counter      | Counters, prices, polite phrases | Customers order by voice. Pack 三本, 二枚, 一つ, then say the total                                                               | Medium          |
| Izakaya memory       | Listening, food words            | Hear a table’s order with no text, then serve it. Later guests change their minds                                                 | Medium          |
| Lost phone detective | Reading notices, dates, times    | Read tiny messages and timetables to find the owner                                                                               | Medium          |
| 47-stop rail trip    | Progress over the whole course   | Each lesson earns a ticket. Each prefecture brings a dish, a sight and a few words                                                | Medium          |
| Lantern relay        | Team review                      | Two to four friends light lanterns together by clearing reviews                                                                   | Medium          |
| Neighbourhood town   | Long-term memory                 | Each building is a topic. It gains detail as recall gets stronger, and never falls into ruin                                      | Large           |

Build the first three straight after the first version. They are skins on exercises you already have. Leave the town for last.

## Rules for rewards

| System            | Rule                                                                                              |
|-------------------|---------------------------------------------------------------------------------------------------|
| Points            | Correct recall of due items pays more than replaying easy lessons                                 |
| Streak            | One lesson or one review set counts. Two free freezes refill weekly. Pause for exams and holidays |
| Hearts and energy | None. Suggest a stop after a healthy load: “You are done for today”                               |
| Quests            | Three a day: one review, one new, one skill you avoid. One free swap                              |
| Boss rounds       | End of each world, in exam format. Free retries, and the report shows weak spots                  |
| Leagues           | Late, small and opt-in                                                                            |
| Collectibles      | Prefecture stamps and dishes tied to learned words. No random paid boxes                          |

## Screens

- **Home:** the map, one big “Continue” button, a percent-to-N5 bar and today’s review count. Nothing else.

- **Lesson:** progress bar on top, prompt in the middle, answers in the lower half where the thumb is, one fixed button at the bottom.

- **Right answer:** short sound, small mascot move, reading shown.

- **Wrong answer:** a hint first, then a second try, then the answer with one line that says why. It never moves on by itself after a mistake.

- **Review:** undo the last answer, skip for today, mark as known, “my answer should count”.

- **Progress:** four bars for words, kanji, grammar and listening, plus the latest mock score with the pass line drawn on it.

## Showing Japanese well

- Set lang="ja" on every Japanese span and load a Japanese font. Without it, characters such as 直 and 骨 can appear in Chinese shapes.

- Use [Klee One](https://github.com/google/fonts/tree/main/ofl/kleeone) wherever a learner copies a character. Rounded fonts join the strokes of さ and き, which confuses beginners.

- Show furigana for kanji the learner has not mastered, tap to reveal for the rest. In the [common N5 word list](https://github.com/jamsinclair/open-anki-jlpt-decks), only 79 of 450 kanji are tagged N5.

- Keep room for furigana so the text does not jump. Line height near 1.9, study items at 28 px or larger.

- Put spaces between words in early units, then remove them. The exam has none.

## Works for everyone

- Targets of [at least 44 px](https://raw.githubusercontent.com/w3c/wcag/main/understanding/22/target-size-minimum.html), and a tap option for [anything that can be dragged](https://raw.githubusercontent.com/w3c/wcag/main/understanding/22/dragging-movements.html).

- Right and wrong use colour, icon, text and sound together. Blue and orange are safer than green and red.

- “Can’t listen now” and “can’t speak now” swap the exercise instead of failing it.

- Respect reduced motion, and offer a calm mode with no timers.

- Writing never blocks progress. The JLPT does not test it.

## Mascot and art

- One original mascot in twelve poses beats 300 mixed stock pictures.

- Generate images in one fixed style, with no text inside them, and pick by hand. Do not prompt with brand names or living artists.

- Ideas that are not an owl: a paper lantern spirit, a small daruma, a station cat with a conductor’s cap.

- Give the cast fixed characters, for example a strict tea master and a cheerful konbini clerk, so stories write themselves.

## What to measure

- **Main number:** learners with three or more study days this week.

- **Learning:** share of due cards recalled, by skill, and mock score by section.

- **Content quality:** reports per 1,000 exercises. Aim for fewer than 3.

- **First-week check:** finishes lesson 1 and recalls five kana the next day.

Public retention figures for education apps disagree widely, with day-30 numbers of [8%](https://getstream.io/blog/app-retention-guide) and [2%](https://www.businessofapps.com/?p=98187). Track your own weekly groups instead.

# Tech and licences

**One React codebase: an installable web app first, then the same app wrapped with Capacitor for Android and iPhone.** Prices and versions were checked on 23 December 2026.

<img src="images/image2.png" style="width:6in;height:3.95536in" alt="How the parts fit: content pipeline, device, hosting, server" />

How the parts fit: content pipeline, device, hosting, server

## From web to mobile

| Route                           | Good for                                                     | Cost to you                                                                                                                        |
|---------------------------------|--------------------------------------------------------------|------------------------------------------------------------------------------------------------------------------------------------|
| Web app + Capacitor (pick this) | Reuses nearly all the code, the drawing canvas and the audio | A Mac with [Xcode 27](https://capacitorjs.com/docs/next/main/reference/support-policy) for iPhone builds                           |
| Expo or React Native            | Best native feel                                             | The whole lesson screen is rewritten, and [four major versions](https://registry.npmjs.org/expo) came out between May and December |
| Flutter                         | Smooth graphics                                              | A new language and no reuse                                                                                                        |

- On iPhone, [web push works only after the app is added to the home screen](https://firt.dev/notes/pwa-ios/). There is no install prompt, so show people how.

- Google Play costs [25 USD once](https://support.google.com/googleplay/android-developer/answer/6112435?hl=en). Apple’s fee is commonly given as 99 USD a year, but I could not open the page to confirm it.

## Stack

| Job               | Pick                                                                              | Why                                                          |
|-------------------|-----------------------------------------------------------------------------------|--------------------------------------------------------------|
| Front end         | React 19, TypeScript, Vite 8, Tailwind 4                                          | The widest choice of ready parts. The app is all client side |
| Lesson flow       | XState                                                                            | A lesson is a set of states: ask, check, explain, repeat     |
| Motion            | Motion, later one Rive mascot                                                     | Covers most feedback without a game engine                   |
| Local data        | Dexie on IndexedDB                                                                | Free, simple, works offline                                  |
| Reviews           | [ts-fsrs](https://github.com/open-spaced-repetition/ts-fsrs)                      | MIT licence. Pin the version and keep every raw answer       |
| Typing            | [wanakana](https://www.npmjs.com/package/wanakana)                                | Romaji turns into kana as people type                        |
| Server            | [Supabase](https://supabase.com/pricing.md)                                       | Accounts, database and access rules in one place             |
| Hosting and audio | [Cloudflare](https://developers.cloudflare.com/workers/platform/pricing/index.md) | Free static files, 10 GB of free storage                     |
| Content pipeline  | Python with SudachiPy                                                             | Checks furigana and word lists before anything ships         |
| Analytics         | [PostHog](https://posthog.com/pricing)                                            | One million free events a month                              |

Python is enough for the content tools. The learner app does not need its own server until live AI chat ships.

## Five decisions to make before the first screen

1.  **Progress belongs to words, not map positions.** This is what keeps updates from scrambling people’s progress.

2.  **Every answer goes into a log that is never edited.** Streaks, points and review dates are worked out from it. Two offline devices then merge cleanly.

3.  **Content is versioned data.** Adding N4 later means new files, not new code.

4.  **Sentences store their words, readings and grammar.** Furigana, tap to look up and answer checking all come from that.

5.  **The day rolls over at 3 or 4 in the morning, local time.** Late-night study then counts, and flights never break a streak.

## Checking answers fairly

- Accept kanji, kana and romaji, unless the script is the thing being tested.

- Be forgiving about spelling variants such as si and shi. Never be forgiving about the particle, the tense, a long vowel or a small っ.

- When it is wrong, name the kind of mistake: particle, tense, long vowel, word order. This needs rules, not AI.

- Check only after the Japanese keyboard has finished converting, or Enter will submit half a word.

## Strokes

Compare each stroke with the known one for start, direction, shape and length. No machine learning is needed. [Hanzi Writer](https://github.com/chanind/hanzi-writer) shows a good method, but its Japanese data has no kana. The pack uses KanjiVG, which has both.

## Using AI safely

- **Draft offline, then check every line against sources.** In one study, raters rejected [8% of real corpus sentences and 13 to 16% of generated ones](https://arxiv.org/html/2506.03580v1).

- **Do not trust an “N5” label from a model.** One classifier scored [84% on its own data and 38% on official exam sentences](https://arxiv.org/html/2506.03580v1). Use word lists.

- **Prompting alone will not hold beginner level.** Learners understood [39.4% of prompted chat and 83.3% with controlled output](https://arxiv.org/html/2506.04072v2), in a test with six people.

- **An open model can do the drafting.** [GPT-OSS-Swallow](https://swallow-llm.github.io/gptoss-swallow.en) is a Japanese-tuned open model in 20B and 120B sizes under Apache 2.0. Use the large one as writer and the small one as critic.

## Audio

| Source                                                                 | Cost                                                                      | Use for                            |
|------------------------------------------------------------------------|---------------------------------------------------------------------------|------------------------------------|
| [Kanji alive](https://github.com/kanjialive/kanji-data-media)          | Free, CC BY 4.0                                                           | Native recordings of example words |
| [Google Cloud voices](https://cloud.google.com/text-to-speech/pricing) | \$30 per million characters for the best tier, first million a month free | All sentences and dialogues        |
| [VOICEVOX](https://voicevox.hiroshiba.jp/term/)                        | Free with a visible credit                                                | The mascot’s voice                 |
| Two native speakers                                                    | A few hours of recording                                                  | Kana and near-twin sounds          |

All N5 audio is about 32,000 characters, so one full pass costs around a dollar. Choose by quality. Compare every single-word clip with the pitch number in the pack, because voices often place the accent wrongly.

## What you may ship

| Data                                                                    | Licence                                     | Your duty                                                       |
|-------------------------------------------------------------------------|---------------------------------------------|-----------------------------------------------------------------|
| [JMdict and KANJIDIC2](https://www.edrdg.org/edrdg/licence.html)        | CC BY-SA 4.0                                | Credit on an About screen, share changed data, update regularly |
| [KanjiVG strokes](https://github.com/KanjiVG/kanjivg)                   | CC BY-SA 3.0                                | Credit with a link, share changed stroke files                  |
| [Tanos word levels](https://www.tanos.co.uk/jlpt/sharing/)              | CC BY                                       | Credit                                                          |
| [Kanji alive](https://github.com/kanjialive/kanji-data-media)           | CC BY 4.0                                   | Credit                                                          |
| [Tatoeba sentences](https://tatoeba.org/en/downloads)                   | CC BY 2.0 FR, part CC0                      | Credit each author, and have every sentence checked             |
| [Klee One, Noto Sans JP](https://github.com/google/fonts/tree/main/ofl) | OFL 1.1                                     | Keep the licence file with the font                             |
| [Twemoji](https://github.com/jdecked/twemoji)                           | CC BY 4.0 for art                           | Credit                                                          |
| [Irasutoya](https://www.irasutoya.com/p/terms.html)                     | Free up to 20 images per commercial product | Not enough for a picture deck                                   |

## Legal traps

- **Hidden copies in “open” lists.** The popular [kanji-data](https://github.com/davidluzgouveia/kanji-data) file carries WaniKani fields, and one common word deck carries textbook lesson tags. Both are left out of your pack.

- **AGPL code.** [KanaDojo](https://github.com/lingdojo/kana-dojo) is the closest open app to your idea. Study it, but copying its code would oblige you to publish yours.

- **Duolingo.** Its [annual report](https://www.sec.gov/Archives/edgar/data/1562088/000162828026012494/duol-20251231.htm) lists marks on the name, logos and owl. Paths, streaks and points are common ideas. Its art, names, sounds and text are not yours to use.

- **The exam name.** Say “prepares you for JLPT N5” with a line that you are not affiliated. Do not use the logo or past papers.

- **Children.** India’s rules for under-18s need [verified parental consent](https://taxguru.in/corporate-law/dpdp-act-status-2027-readiness.html) and bar behaviour tracking. They are due on 13 May 2027.

This is a reading of public pages, not legal advice. Get a lawyer to look before you charge money.

## Open projects to study

| Project                                                      | Licence             | Look at                                          |
|--------------------------------------------------------------|---------------------|--------------------------------------------------|
| [KanaDojo](https://github.com/lingdojo/kana-dojo)            | AGPL v3, study only | Kana drills, four game modes, themes             |
| [Hanabira](https://github.com/tristcoil/hanabira.org)        | MIT code            | JLPT grammar pages, credits page                 |
| [duolingo-clone](https://github.com/sanidhyy/duolingo-clone) | MIT                 | Lesson path and payments wiring. Replace all art |
| [Yomitan](https://github.com/yomidevs/yomitan)               | GPL v3, study only  | Dictionary popup, undoing verb forms             |

## Cost

| Stage          | Monthly                                    | Once               |
|----------------|--------------------------------------------|--------------------|
| Test group     | \$0 plus a domain                          |                    |
| Android launch | \$0                                        | \$25               |
| iPhone launch  | \$0                                        | Apple’s yearly fee |
| Growth         | About \$30 (Supabase \$25, Cloudflare \$5) |                    |

Supabase’s free plan pauses after a week without activity, so keep a daily check running.

## When each phase is done

| Phase         | Done when                                                                                                                                    |
|---------------|----------------------------------------------------------------------------------------------------------------------------------------------|
| Risk tests    | Each risk has a written yes or no                                                                                                            |
| First version | A new user finishes the first lesson in under 10 minutes with no help, it works in flight mode, and 20 people used it for 2 weeks            |
| Full N5       | Every item has two exercise types and three checked sentences, both mocks run on time, and recall on due cards is 85% or better over 4 weeks |
| Mobile        | Play’s closed test passes, 99.5% of sessions are crash-free, and it starts in under 3 seconds on a cheap phone                               |

# References for the Japanese

**These are the sources I checked the Japanese against.** The content pack lists them again beside each grammar point and each key phrase.

## Dictionaries and data

| Source                                                             | By                  | Used for                                    |
|--------------------------------------------------------------------|---------------------|---------------------------------------------|
| [JMdict](https://www.edrdg.org/jmdict/j_jmdict.html)               | EDRDG               | Meaning and reading of all 744 course words |
| [KANJIDIC2](https://www.edrdg.org/wiki/index.php/KANJIDIC_Project) | EDRDG               | Kanji readings, meanings, stroke counts     |
| [KanjiVG](https://kanjivg.tagaini.net)                             | Ulrich Apel         | Stroke order                                |
| [Kanjium](https://github.com/mifunetoshiro/kanjium)                | mifunetoshiro       | Pitch accent numbers                        |
| [UniDic with fugashi](https://github.com/polm/fugashi)             | NINJAL, Paul McCann | Second opinion on every furigana reading    |
| [JLPT Resources](https://www.tanos.co.uk/jlpt/)                    | Jonathan Waller     | The common N5 word list, an estimate        |

## Textbooks and grammar guides

| Source                                                                                                                                                                                                                                                                                 | By                   | Used for                           |
|----------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------|----------------------|------------------------------------|
| [Genki, 3rd edition syllabus](https://bookclub2.japantimes.co.jp/download/files/genki3/genki-3rd_syllabus_E.pdf)                                                                                                                                                                       | The Japan Times      | Lesson where each point is taught  |
| Irodori [Starter](https://www.irodori.jpf.go.jp/assets/data/starter/pdf/X_contents_en.pdf), [Elementary 1](https://www.irodori.jpf.go.jp/assets/data/elementary01/pdf/Y_contents_jp.pdf), [Elementary 2](https://www.irodori.jpf.go.jp/assets/data/elementary02/pdf/Z_contents_en.pdf) | The Japan Foundation | Grammar points and real-life goals |
| [Marugoto Starter wordbook](https://marugoto.jpf.go.jp/assets/docs/download/starter_a/MarugotoStarterWordbook_EN.pdf) and [can-do list](https://sydney.jpf.go.jp/jpf/jpfmedia/Fillable-Can-do_Nihongo-check-list_Starter-A1.pdf)                                                       | The Japan Foundation | Phrases and goals                  |
| [A Guide to Japanese Grammar](https://guidetojapanese.org/learn/)                                                                                                                                                                                                                      | Tae Kim              | How each pattern is built          |
| [N5 grammar list](https://jlptsensei.com/jlpt-n5-grammar-list/)                                                                                                                                                                                                                        | JLPT Sensei          | Level check                        |
| [N5 grammar](https://en.wikibooks.org/wiki/JLPT_Guide/JLPT_N5_Grammar)                                                                                                                                                                                                                 | Wikibooks            | Level check                        |

## Published Japanese

I searched these for our phrases and word pairs. None of their text is in the pack.

| Source                                                                                     | By                  | Holds                                                          |
|--------------------------------------------------------------------------------------------|---------------------|----------------------------------------------------------------|
| [Business Scene Dialogue corpus](https://github.com/tsuruoka-lab/BSD)                      | University of Tokyo | 24,171 lines of business talk, written by professionals        |
| [AMI Meeting Parallel Corpus](https://github.com/tsuruoka-lab/AMI-Meeting-Parallel-Corpus) | University of Tokyo | 24,000 meeting lines, translated from English, so weaker proof |
| [Tanaka Corpus](http://www.edrdg.org/wiki/index.php/Tanaka_Corpus), a subset               | EDRDG               | 51,000 everyday sentences                                      |
| [Tatoeba](https://tatoeba.org), from Kanjium                                               | Volunteers          | 13,253 everyday sentences                                      |

## Software and work

| Source                                                                                                                                                                                                                                                                                                         | Supports                                   |
|----------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------|--------------------------------------------|
| [Hiranabe Kenji on the 朝会](https://blogs.itmedia.co.jp/hiranabe/2012/02/daily-scrum-or-standup-meeting.html)                                                                                                                                                                                                 | 昨日やったこと, 今日やること, テストが通る |
| [@IT on a 15-minute 朝会](https://atmarkit.itmedia.co.jp/ait/spv/1109/30/news129_2.html)                                                                                                                                                                                                                       | What a stand-up reports                    |
| [Japan Dev word list](https://japan-dev.com/blog/essential-japanese-for-software-engineers?lang=jp)                                                                                                                                                                                                            | 朝会, 本番環境, 機能, 原因                 |
| [TokyoDev](https://www.tokyodev.com/articles/working-and-communicating-with-japanese-engineers)                                                                                                                                                                                                                | 直す, and how teams talk                   |
| [June, DEV Community](https://dev.to/jun_f_kirk/the-japanese-you-learned-wont-help-you-say-git-push-4loo)                                                                                                                                                                                                      | マージする, デプロイする, レビューする     |
| [GitHub Docs in Japanese](https://docs.github.com/ja/pull-requests/how-tos/review-pull-requests/reviewing-proposed-changes-in-a-pull-request)                                                                                                                                                                  | Review and merge words                     |
| [Mynavi News](https://news.mynavi.jp/article/20210810-1939735/) and [Native Camp](https://nativecamp.net/blog/20221117-zoom)                                                                                                                                                                                   | 画面を共有します, 聞こえますか             |
| Ministry of Health, Labour and Welfare: [goal tool](https://www.mhlw.go.jp/content/11800000/000773360.pdf), [teacher manual](https://www.mhlw.go.jp/content/11650000/000881321.pdf)                                                                                                                            | Beginner goals at work                     |
| [Square Japan](https://squareup.com/jp/ja/townsquare/helpful-english-phrases-for-serving-customers-at-restaurants), [tsunagu Japan](https://www.tsunagujapan.com/ja/12-phrases-at-convenience-stores-with-responses/), [Coto Academy](https://cotoacademy.com/ja/industry-specific-japanese-training-phrases/) | Restaurant, shop and hotel phrases         |

## What the review changed

- **35 grammar cards.** For example, relative clauses now say that な-adjectives keep な, and くれる has its own line.

- **Service speech.** Shop and restaurant staff now say ございます, よろしいですか and お持ちします.

- **The client call.** It now opens with いつもお世話になっております.

- **A scolding neighbour.** 夜に出してはいけませんよ became 夜は出さないでくださいね.

- **A classic learner sentence.** どうして日本で働きたいですか became 働きたいんですか.

## Before you print a citation

- Genki lesson numbers come from the publisher’s syllabus PDF. Compare them with a printed copy.

- I read web pages through a text tool. Open the link and find the phrase before quoting a page.

- Most sources may be cited but not copied. The Business Scene Dialogue corpus is licensed for non-commercial use only.
