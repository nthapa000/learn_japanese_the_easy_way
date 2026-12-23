# N5 content pack

Data for a Japanese N5 course: 36 units, 273 lessons, 43 real-life conversations, 8 kana scenes and 201 exam questions. Built 24 December 2026.

Read this first:

- There is no official N5 list. These lists are the common estimates, cleaned up. Say "N5 aligned" in the app, never "official".
- Claude wrote the meanings, hints, grammar notes, sentences and conversations, and reviewed the Japanese against dictionaries, corpora, textbook contents and published phrase lists. REVIEW.md says what was checked and where the evidence is thin. REFERENCES.md lists every source.
- Sound is next door in `content/audio`. See "Audio" below.

## Files (json folder, with CSV copies of the main ones)

| File | Rows | What it holds |
|---|---|---|
| units | 36 | World, title, can-do goal, game idea, kana, words, kanji, grammar, dialogue |
| lessons | 273 | What each lesson introduces: 188 new, 32 story, 32 check, 21 exam |
| kana | 225 | Kana, digraphs and loanword kana: sound, unit, stroke count, hint, look-alikes |
| kana_rules | 6 rules | Small tsu, long vowels, particle spelling and so on, with near-twin pairs for ear training |
| vocab | 744 | Word, how N5 text usually shows it, kana, meaning, word class, verb group, pitch, unit, theme |
| conjugations | 194 | 14 verb forms and 9 adjective forms, in kanji and in kana. Wish and "let's" forms are empty for verbs such as 降る |
| kanji | 103 | Meanings, readings, strokes, hint, example words, unit. 79 core, 24 extended |
| grammar | 102 | Pattern, meaning, how to build it, common mistake, level, sentence ids, references |
| sentences | 190 | Japanese, kana, furigana markup, English, words used, words ahead of the unit |
| dialogues | 24 | Four or five lines each, with one question and three options |
| conversations | 43 | 15 software team, 16 daily life and 12 other job scenes. 273 lines, key phrases with evidence, a question, a variation, a tip, extra words, grammar ids and references |
| mini_scenes | 8 | One kana-only scene for each of units 1 to 8, in the same shape as conversations |
| mock_exams | 3 sets | 67 questions each, with options, scripts for listening, and a reason for every answer |
| references | 1 | Every source, and books to check next |
| counters | 18 | Readings from 1 to 10 (1 to 12 for hours), with the irregular ones marked |
| numbers_dates | 1 | Hundreds, thousands, months, days of the month, relative time words |
| exercise_types | 20 | What each type trains and which phase to build it in |
| mock_exam_blueprint | 3 papers | Minutes, parts, estimated item counts, pass marks |
| sample_lessons | 3 | Fully worked lessons to copy as templates |
| strokes | 259 | Stroke paths in order, in a 109 by 109 box |

The strokes folder has the same characters as SVG files.

## Field notes

- Furigana markup is {kanji|kana}. Example: {私|わたし}は {学生|がくせい}です。 Turn it into ruby tags, or drop the braces for plain text.
- vocab.display is what to show. In units 1 to 8 show vocab.kana instead, since no kanji has been taught yet.
- sentences.gloss_ids are words taught in a later unit. Show their meaning on tap.
- grammar.level is core or border. Border points sit between N5 and N4.
- vocab.pitch is the accent position, and 0 means flat. A comma means more than one is in use. 73 words have none.
- vocab.same_gloss_ids and kana.same_sound list items that share an answer. Never use them as wrong options for each other.
- conversations.open_from_unit is where a scene fits the grammar. learned_as_whole_phrase_first lists grammar that comes later, so teach those lines as fixed phrases.
- In conversations the first option is always the right one. Shuffle the options in the app.
- vocab.source is waller_n5 (the common list) or added (words that list lacks, such as コンビニ and スマホ).

## Audio

- Starter clips for everything are in `content/audio/ja`, made with a free voice. They read correctly but sound robotic.
- Kanji Alive has native recordings of example words under CC BY 4.0.
- Everything else can be made once with a cloud voice and stored as files. The whole pack is only a few thousand characters.
- Check every clip against the kana field. Voice engines that guess kanji readings are how apps end up reading words wrongly.

## Before launch

1. Refresh the dictionary fields (word class, kanji readings) from jmdict-simplified. The copy used here dates from about 2020, and the dictionary licence asks for regular updates.
2. Recheck mock_exam_blueprint against jlpt.jp, which was offline on 24 December 2026.
3. Listen to every generated voice clip. The text has been reviewed, the sound has not.
4. Copy the credits text into your About screen.
