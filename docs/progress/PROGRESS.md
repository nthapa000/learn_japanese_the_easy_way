# How the app is being built

The story in order, newest at the bottom. Reasons for each choice are in [decision.md](../../decision.md), the task list is in [status.md](../../status.md), and every review is a comment on its pull request.

## How each step goes

1. One task, one branch.
2. A test that fails first, then the code that passes it.
3. `pnpm check` (format, types, lint, tests, build), then browser tests for screens.
4. Pull request, then a review by a reviewer that did not write the code. Each round is posted on the pull request.
5. Fix until a round is clean, then merge.

## 23 December 2026: foundations

| Step | What was built |
|---|---|
| F-01 to F-03 | Repository, rules, five packages. The learning engine cannot touch the browser |
| F-04 | App shell with one page per screen |
| F-05 to F-07 | Lint, tests, a scan that refuses AI credit lines, checks on every pull request |
| F-08 | Colours, type and base parts |

Base parts, light and dark:

<img src="img/f-08-parts-light-0.png" width="300"> <img src="img/f-08-parts-dark-0.png" width="300">

## 23 to 24 December: course files and learning engine (no screens)

| Pull request | What was built | What review found |
|---|---|---|
| [#1](https://github.com/nthapa000/learn_japanese_the_easy_way/pull/1) | Course cut into small checked files | Lessons could teach items from another unit (fixed in #3) |
| [#2](https://github.com/nthapa000/learn_japanese_the_easy_way/pull/2) | Answer checker, review timing, lessons, scenes, points. All 188 lessons and 75 talks are tested | The checker passed some wrong answers. Three rounds, then clean |
| [#3](https://github.com/nthapa000/learn_japanese_the_easy_way/pull/3) | The missing content checks | Clean |

## 24 December: saving and Hindi

| Pull request | What was built | What review found |
|---|---|---|
| [#4](https://github.com/nthapa000/learn_japanese_the_easy_way/pull/4) | Progress saved on the device, export and import as one file | Imported lines were not fully checked. Fixed, then clean |
| [#5](https://github.com/nthapa000/learn_japanese_the_easy_way/pull/5) | Hindi text for all 1,434 lines | Wrong meanings, wrong speaker gender, bracketed notes read aloud. Fixed |

## 24 December: sound, then the first real screen

| Pull request | What was built | What review found |
|---|---|---|
| [#6](https://github.com/nthapa000/learn_japanese_the_easy_way/pull/6) | Playing clips (also slowly), the device voice as a stand-in, speech listening. No screen of its own | Clips were not fully loaded before a tap, a missing clip counted as present, late speech was lost. Fixed, then clean. A tap started sound in 41 ms |

**Lesson player (W-03).** A whole lesson can now be done: new item, question, hint, second try, summary. It opens again at the same question after closing, and a finished lesson is saved in one go.

<img src="img/w-03-lesson.png" width="900">

From left: a new letter, a question, after a wrong answer, the end; then the dark theme. The browser test answered by guessing, which is why it ends at "Nearly there".

Review of [#7](https://github.com/nthapa000/learn_japanese_the_easy_way/pull/7), round 1: the hint gave the answer away, a shown answer lost its reading, keyboard focus got lost, a unit check said "Lesson done" without asking anything, and a failed load looked like a missing lesson. All fixed; most have a test that failed first (not the shown reading, tile focus or summary focus). Round 2: ready to merge. Unit checks now ask their 12 questions; scene lessons say "Not built yet".

**Home and map (W-13).** The front page has one large Start or Continue button, a bar for how much of N5 is remembered, and all 36 units in 9 worlds. A locked unit says what opens it; the four exam units say "Coming".

<img src="img/w-13-home.png" width="800">

Left to right: home, further down the map, then the dark theme. Not done: the plan's test with three people who have never seen it.

Checks: 213 unit tests and 32 browser tests pass. Review of [#8](https://github.com/nthapa000/learn_japanese_the_easy_way/pull/8), round 1: the exam units asked you to finish something that could not be finished, an item counted as remembered after one day, folded units did not look tappable, and a screen reader did not hear "Locked". Round 2: at very large text "Coming" was printed over a title. All fixed.

## 24 December: typing in kana

- A learner with no Japanese keyboard can now type `kitte` and see きって under the box.
- Enter does not submit while a Japanese keyboard is still converting.

![Typing in latin letters](img/w-06-typing.png)

- Review round 1 asked for one fix: a browser test waited a fixed time, and now waits for the save itself. Small fixes too: `kotchi` now reads as こっち, full width letters show a preview, and the hint is linked to the box.
- Checks: 217 unit tests and 34 browser tests.
- Not done: not tried with a real Japanese keyboard.

## 24 December: tiles and particles

- Sentence tiles can be tapped or dragged, and one tile does not belong.
- A particle blank offers three or four choices.

![Building a sentence, and a particle blank](img/w-07-tiles.png)

- Review round 1 found two drag faults: a shaky tap moved a tile, and two tiles could not be swapped by dragging rightwards. Both are fixed.
- Checks: 229 unit tests and 38 browser tests.
- Not done: dragging with a real finger.

## 24 December: reviews

- What was learned comes back: the home screen shows how many cards are due.
- A review can be undone, skipped for the day, or marked as known. It stops at 60 a day.

![Home with reviews due, and a review card](img/w-12-review.png)

- Review round 1 found three faults: Undo reached back past a skip, a double tap could mark two items as known, and skipping everything said there was nothing to review yet. All are fixed.
- Checks: 234 unit tests and 43 browser tests. The browser tests caught an empty review screen after a lesson not passed.
- Not done: "I know this" cannot be taken back. Writing cards wait for the pad.

## 24 December: install and offline

- The app can be installed from the browser.
- All lesson text is saved at install. Sound up to your current unit, and the next one, is saved after. It then works with no network.
- A new version is offered on the home screen only, never in the middle of a lesson.

![A unit 2 lesson opened with the network off](img/w-15-offline.png)

- Review round 1 found the check failing on GitHub, saved units going missing after an update, and three faults in how files were saved. All are fixed.
- Review round 2 found that an update applied while offline could empty the saved lessons. Fixed: an update now waits for all lesson text, and old sound stays until the new sound arrives.
- Review round 3 found that saving an early unit could delete saved sound of later units. Fixed: saved sound is only ever replaced.
- Checks: 235 unit tests and 51 browser tests, eight of them for offline use.
- Not done: scenes are not built, so they are not saved yet. No button to download other units. Not installed on a real phone. The update notice has not been seen with a real second version.

## 24 December: number keys

- Keys 1 to 4 pick a choice and Enter checks it. The four kinds of choice question were already there.
- Added to the plan from the owner's video: Hindi beside each grammar point, "Why?" with a list of doubts, and "This one is hard". None is built yet.
- No screen changed, so there is no new screenshot.
- Review found that Enter did nothing after pressing the number of an already picked choice. Fixed.
- Checks: 235 unit tests and 54 browser tests.
- Not done: turning number keys off.

## 24 December: match the pairs

- Lessons now have a "Match the pairs" step: five signs or words, joined to their reading or meaning. A wrong pair costs nothing.
- A clock counts up. It never runs out and can be hidden for good.
- "Which did you hear?" now also asks sound-alike words such as いえ and いいえ, in two voices.

![Five pairs waiting to be joined](img/w-05-match.png)

- Checks: 238 unit tests, and the browser tests including dark theme and large text for this screen.
- Not done: the sound has not been heard by a person, and the pair screen has not been tried with a screen reader.

## 24 December: the writing pad

- Trace and write kana and kanji with a finger, pen or mouse. Each stroke is judged: which way, where it starts, how long, what shape and in what order.
- "Watch how it is drawn" plays the strokes. "Skip writing" is always there.

![Second stroke of あ being traced](img/w-08-pad.png)

- Review round 1 found that short strokes accepted almost any slant, that a resting palm could spoil a pen stroke, and that writing from memory did not say which script. All fixed.

- Checks: 255 unit tests and 63 browser tests.
- Not done: not tried with a real finger or pen, so the strictness may need tuning. Tracing twice, the fading guide and writing in reviews come next.

## 24 December: trace twice, then fade

- A new shape is traced twice over a clear guide and then once over a faint one. "Skip writing" stays there the whole time.

![The faint guide round](img/w-09-faint.png)

- Review found that on a short phone the next-round button hid under the bottom bar. Fixed, and the keyboard now follows the rounds.
- Writing still does not come back in reviews. The plan makes that a choice, which the settings screen will offer.
- Checks: 255 unit tests and 66 browser tests.

## 24 December: the scene theatre

- Five conversations can be played: first day, stand-up, convenience store, online call and asking for help. Each goes through four takes with less help each time, then the key phrases.
- The curtain says when to play it again and shows what the scene rests on.

<img src="img/w-11-watch.png" width="300"> <img src="img/w-11-build.png" width="300">

<img src="img/w-11-memory.png" width="300"> <img src="img/w-11-curtain.png" width="300">

- Found while building: on a small phone the word tiles hid under the buttons, two sentences could be glued into one tile, and large text ran past the edge. All fixed.
- Review round 1 found that "Start take 2" repeated take 1 after a wrong answer, a wrong tense was praised as clear, a failed save left "Saving" on screen, partners cheered failed turns, and large text let the bottom bar cover the screen. Round 2 found a wrong count on the curtain. All fixed. Round 3 was clean.
- The check on GitHub failed at first: its browser offers speech recognition, and the test robot kept pressing "Speak" until time ran out. The tests now behave the same on every machine.
- Not done: not tried with a real microphone or by ear. The other 38 scenes come with W-27.

## 24 December: the first ten minutes

- A new learner lands on one screen: hear あ, tap あ. Then how long, which conversations, and whether kana can already be read.
- Passing a ten sign check marks the kana units done, so words come first.

<img src="img/w-14-hear.png" width="300"> <img src="img/w-14-pace.png" width="300">

<img src="img/w-14-kana.png" width="300"> <img src="img/w-14-check.png" width="300">

- Checks: 266 unit tests. The browser tests for this screen include large text, dark theme and a browser that cannot save.
- Review round 1 found that the chosen conversations could be lost by leaving at once, a double tap answered two signs or saved twice, and a dropped network threw away a passed check. The check on GitHub caught the first one too. All fixed. Round 2 found that two taps on a slow network could leave the check stuck, also fixed.
- Not done: the 60 seconds has not been timed with a real new person. The minutes chosen are saved but nothing uses them yet. No question about English or Hindi until that setting exists.

## 24 December: a faster check

- The browser tests on GitHub now run two at a time, because one at a time had grown to 7 of the 11 minutes allowed.
- Result on GitHub: 7.2 to 6.4 minutes, all 96 passed, and the review found nothing to fix. Smaller than the gain on a local machine.
- Not done: new tests will use up the margin. Splitting into two jobs is the next step if so.

## 24 December: the answer sheet

- A right answer moves on by itself after a second, unless there is a tip to read. A miss always waits.
- After a miss on a typed or built answer you can press "My answer should count".

<img src="img/w-10-miss.png" width="300">

- Review round 1 found that noted answers could not be traced or were saved as the wrong text, the line saying why was missing, and large text let the sheet cover the question. All fixed.
- Choices with no memory aid show only the answer after two misses.
- Not done: nobody reads the noted answers yet, and the one second has not been tried by a person.

## 24 December: whole-app tests

- Six paths through the app are now tested on a phone size and a laptop size.
- They found that with animations off, a conversation's answers could sit partly under the bottom button. Fixed.
- Checks: all passed. Review round 1 found nothing that had to change; a test was added so the scroll fix cannot be lost unnoticed.
- Not done: three passing runs in a row on GitHub are counted over several pushes, not one run.

## 24 December: meaning in Hindi

- Meanings show in Hindi, English or both, with a button that speaks the Hindi.
- Asked once at the start, and changeable in the new Settings page.
- In conversations, takes 2 to 4 hide the meaning until you answer.
- Found on the way: the Play and Slow buttons spilled off a small screen at large text. Fixed.
- Review found three faults, now fixed with tests: the device voice ran Hindi words together, Hindi-only showed some answers in English, and two choices could read the same.
- Not done: 382 Hindi recordings are still to be made (`python tools\sarvam\make_hindi.py`), and nobody has heard them on a real phone.

| Settings | Conversation | New word |
|---|---|---|
| <img src="img/w45-settings.png" width="220" alt="settings"> | <img src="img/w45-scene.png" width="220" alt="conversation with Hindi"> | <img src="img/w45-word.png" width="220" alt="word with Hindi"> |

## 24 December: grammar notes

- Each of the 102 grammar points has a short card: a sentence, the pattern, how to build it, one trap and its sources.
- The card can be opened again after answering a question about that point.
- Not done: 21 points have only one example sentence.
- Review round 1 found that the card could give away a later answer in a unit check, showed raw reading marks, and crowded large text. Fixed.
- Review round 2 found that the fix left old questions on screen and hid the button behind the bottom bar. Fixed, with tests.

<img src="img/w17-card.png" width="220" alt="grammar card">

## Where the app stands

- Works: the first visit, the home map, lessons, unit checks, reviews and five conversations.
- Not built: the other 38 conversations, exams, settings.
- Not tried: a real screen reader, and sound heard by a person.

## 25 December: change the form, find the star

- Grammar lessons, unit checks and some reviews now ask you to type a new form of a word, such as the て form.
- "Find the star" in unit 34 works, in the exam's own layout.
- The review found some right kanji spellings marked wrong, and a few questions on words not yet taught. Both fixed, with tests.
- Not done: there are only four star questions until the exam papers are built. Not tried with a real Japanese keyboard.

<img src="img/w18-star.png" width="220" alt="find the star">

## 25 December: writing from memory

- After tracing a character you can try it with no guide, ask for one hint, and then see your strokes laid over the model, one at a time.
- A test draws the model strokes of all 259 characters and each one passes.
- The review found wrong colour wording in dark mode and the comparison hidden under the bottom bar. Both fixed.
- Not done: not tried with a finger or a pen.

<img src="img/w19-compare.png" width="220" alt="comparing strokes">

## 25 December: reply, say it, say why

- The unit check now plays a line from the unit's conversation and asks what you would reply.
- Each grammar lesson has one sentence to say along with the voice. Nothing is recorded.
- When you miss a sentence question, the lesson then asks which rule the sentence used. It is left out where another rule might be the one you broke.
- Checks: 308 unit tests, the build, and 3 new browser tests in light, dark and 200% text.
- The review found that the rule question could mark the rule you really broke as wrong. Fixed, and the second review was clean.
- Not done: no listening by a person, so whether every wrong reply is clearly wrong is untested.

![say it, which rule, reply](img/w20-talk.png)

## 25 December: Hindi beside grammar

- Built by a second agent working in parallel. The grammar card compares the Japanese and Hindi patterns and says whether they match.
- 32 points have a Hindi map; 11 are marked as different.
- Checks: `pnpm check` and the grammar browser tests. The review asked for these notes and found no code problem.
- Not done: the Hindi still has no second reader.

<img src="img/w46-card.png" width="220" alt="Hindi beside a grammar point">

## 25 December: tap a word, and search

- Built by a second agent. Tap a word in a sentence to see its reading and meaning and add it to your reviews.
- Search by kana, kanji, latin letters or English, with a page for each word and kanji.
- The first review found three problems, all fixed: the search box broke Japanese typing, forms like 食べます found nothing, and the speed test would have failed at random.
- Not done: speed is measured on a test machine, not a phone.

<img src="img/w22-look-up.png" width="660" alt="looking a word up">


## 25 December: the server's table

- The table that will hold your progress online, and the rules that let each person see only their own lines. Built and tested on a local database.
- Found before it could bite: the planned table would have refused every line the app sends.
- Checks: 23 rule tests, and the same tests fail when the protection is removed. No screen changed, so no screenshot.
- Not done: no real Supabase project; you create it. The app does not send anything yet.

## 25 December: settings

- Furigana, romaji, voice speed, sound effects, daily amount, calm mode and theme, each working at once.
- "I can't listen now" and "I can't speak now" swap the exercise instead of stopping you.
- The review found wrong romaji for borrowed words, for example "fuooku" for "fooku". Fixed, and every katakana word in the course was run through it.
- "Sound" turns off effects only, not the voice. Five minutes a day now means 30 reviews, not 60.
- Not done: writing does not come back in reviews yet. Nobody has listened to the speeds.

<img src="img/w29-settings-light.png" width="220" alt="Settings"> <img src="img/w29-settings-dark.png" width="220" alt="Settings in the dark theme">

## 25 December: all 43 scenes

- Scenes in three sets (daily life, software team, other jobs) with search. A scene opens when you reach its unit.
- Six survival scenes are open from the first day in two of their four takes, with romaji. I chose the six; please confirm them.
- Review found four failing tests and a list where a newcomer saw only locked cards. Fixed. One offline test had never really waited for the sound.
- Not done: the 43 stages have not been looked at one by one by a person.

<img src="img/w27-scenes.png" width="220" alt="The scene list">

## 25 December: units 1 to 16 played through

- A script played every new and check lesson of units 1 to 16 with right answers, to find questions that judge wrongly.
- Fixed: right words and natural word orders that were marked wrong, and wrong choices that were also correct answers.
- No Japanese line was written or changed.
- Not done: nobody has played them by hand with sound, and a Japanese speaker should confirm the extra word orders.

<img src="img/w23-tiles.png" width="220" alt="Sentence tiles in unit 16">

## 25 December: unit check and test-out

- A unit check is now ten questions, 8 right to pass. Missed ones come back in reviews the next day; lessons stay done.
- You can test out of any unit or whole world from the map, also locked ones.
- Not done: no person has been timed reaching unit 9.

<img src="img/w26-check.png" width="220" alt="The test-out result">

## 25 December: progress page

- A new page shows four bars (words, kanji, grammar, listening), words due this week, the weakest ten and scenes learned by heart. Every number opens what it counts.
- My reading, please confirm: a scene counts as learned by heart after the full play and all three replays; the weakest ten put a word you just missed first, then rank by how long the memory lasts.
- Not done: no screen reader or real phone check.

<img src="img/w28-progress.png" width="220" alt="The progress page">

## 25 December: Chochi and small sounds

- The mascot appears beside some questions and at the end of a lesson, with a streak pose when your streak grows.
- Sounds for a tap, a finished lesson and a streak. The Sound setting mutes them.
- My reading, please confirm: calm mode now also silences the right and wrong chimes. Voices still play.
- Not done: nobody has listened to the sounds, and nothing was tried on a real phone.

<img src="img/w32-mascot.png" width="220" alt="The mascot in a lesson">

## 25 December: this one is hard

- A review card has a "This one is hard" switch. For 30 days that item comes back twice as soon, without counting as wrong. You can turn it off.
- Review round 1 found two faults, both fixed with a test that failed first: the switch forgot its mark after an undo from the end screen, and "I know this" could be lost when due days were worked out from a saved snapshot.
- Checks: 474 code tests and the browser tests for this screen and for reviews pass.
- Not done: the switch is not in lessons, and a card already due tomorrow cannot come sooner.
- A shortened wait given inside the 30 days stays after they end.

<img src="img/w48-hard.png" width="220" alt="A review card marked hard">

## 25 December: units 17 to 24 checked

- All 59 word, grammar and check lessons of units 17 to 24 were played at 360 px with right answers. No errors, nothing running off the side.
- Fixed: right answers that were marked wrong (に for へ, other polite endings, other word orders, なぜ, 見て for 観て).
- Fixed: wrong choices that were also right (six replies, some "Which rule was it?" lists, matching pairs).
- Fixed: tiles that glued two parts together in the て-form units.
- Not done: story lessons and the review screen were not played, no sound was listened to, and long question lists were only read in part.
- Review round 1 found that the new rule for other kanji also accepted 熱い for 暑い and 取る for 撮る. It is now a list with 観る and 見る only.
- To confirm with a Japanese speaker: the reply pairs, the new word orders, and odd drills such as 分かりましょう.

<img src="img/w24-unit.png" width="220" alt="Word tiles in unit 21">

## 25 December: the て-form forge

- A new game. Drop a verb into the furnace for its group (tap, keys 1 to 3, or drag), then type its て form.
- It opens from Home after the first lesson of unit 21. It makes no review cards.
- Checks: 498 code tests; the full browser suite passed before the last merge of main, and 19 tests for this game, talk and flows after it.
- Review round 1 found two small faults, both fixed with a test that failed first: the verb could follow the mouse with no button held, and a round with everything wrong still earned points.
- Not done: drag was tried with a mouse only, not on a phone.

<img src="img/w42-forge.png" width="220" alt="The forge with a verb and three furnaces">

## 25 December: units 25 to 32 checked

- All 48 word, grammar and check lessons of units 25 to 32 were played at 360 px. No errors, nothing running off the side.
- Fixed: right answers marked wrong (sentences mixing kanji and kana, dates in digits, other word orders, a polite answer where casual was meant).
- Fixed: wrong choices that were also right, and tiles that glued two parts together.
- Review round 1 found that reading typed kanji back to kana accepted wrong particles (二 for に, 歯 for は). Rebuilt so a kanji counts only where the sentence has it, with a failing test first.
- Still marked wrong although right: some orders, such as 日本へ来年行くつもりです, and 猫と犬で made with a spare tile.
- Not done: story lessons are not built for these units, the review screen was not played, no sound was listened to.
- To confirm with a Japanese speaker: the new reply pairs, word orders and word pairs.

<img src="img/w25-unit.png" width="220" alt="Word tiles in unit 28">

## 25 December: exam practice questions

- 114 exam-style questions load: words, grammar, the star question and text with gaps. Practice paper x0 opens as lessons in units 33 and 34.
- Sets x1 and x2 are loaded and tested but have no screen until exam mode is built.
- Review: nothing blocking. Left for later: on a small phone a long passage needs a scroll to reach the choices, and a screen reader does not announce the underline.
- Fixed on the way: one reason explained the wrong particle, and with romaji on, two katakana spelling questions gave away their answer.
- Checks: 506 code tests and the browser tests for exam, home, settings and lessons.
- Not done: the timed paper, review cards from misses, and a read by a native speaker. Long passages wrap unevenly.

<img src="img/c08-exam.png" width="220" alt="An exam question with a marked word">

## 25 December: access for everyone

- An automatic accessibility check now runs on every screen, light and dark, at normal and 200% text. It found no serious fault that stays.
- Fixed: keyboard focus was lost in one scene step, right and wrong were not always shown by colour, icon and sound, and matching words broke apart at 200% text.
- New: a switch in Settings to turn the number keys off.
- Not done: no screen reader was run. A person has to try one lesson and one scene. Furigana may be read out twice.
- The new tests add about 3 minutes here; on GitHub they added far more than the 1.5 to 2 minutes estimated: the run took 15.1 of its 16 minutes. The review caught it, and the 200% contrast passes were dropped.
- Review round 1 also found: a green or red mark on a line that nobody judged, the screen reader line in English for a Hindi learner, the keyboard lost after a failed Speak, and a matching test that could not fail. All fixed, with tests.

<img src="img/w30-access.png" width="220" alt="A screen from the access check">

## 25 December: "Why?" and My doubts

- After a wrong answer in a lesson or a review, "Why?" opens the note for that kana, word, kanji or grammar pattern.
- "Keep as a doubt" puts it on a new screen, My doubts, linked from Home. Each one can be opened and cleared.
- Changed: after a right answer on the second try, the screen now waits for Continue.
- Not done: no "Why?" for exam questions or talk replies. Not tried on a real phone.
- Review and the GitHub check found: the note box went blank after looking up a word in it (this broke "Grammar note" too), and My doubts was not on the accessibility list. Both fixed, with tests.

<img src="img/w47-doubts.png" width="220" alt="The My doubts screen">

## 25 December: speed

Measured on a slowed phone and slow 4G, on a test server (not a real phone).

| Screen, first time | Before | After | Plan limit |
|---|---|---|---|
| First visit | 4.8 s | about 2.5 s | 2.5 s |
| Lesson, unit 1 | 5.7 s | 4.2 s | 2.5 s |
| Lesson, unit 10 | 6.9 s | 5.7 s | 2.5 s |
| Any later visit | 0.4 s | 0.3 s | 2.5 s |

- The build now fails if a screen needs more than 200 KB of code.
- Not met: a lesson opened before anything is saved is over the limit, and the first visit sits right on it. The automatic test allows 3.2 s on the first visit, so that a slow test machine does not fail it at random.
- Not tried on a real phone or the real host.
- Review round 1 found: the timing test ran beside other tests, and the size check missed the writing pad and four screens. Both fixed. A writing lesson is 196.7 KB, 3.3 KB under the limit.
- The GitHub browser run is now allowed 19 minutes, not 16: recent runs took up to 15.1.

## 25 December: particle switchyard

- A new game, linked from Home after a unit 9 lesson: pick the right small word to switch the sentence onto its track.
- A wrong switch shows the sentence you made, marked "You said", and reads it aloud.
- No new Japanese. It uses the lesson's own sentences.
- Not done: the voice has not been heard on a real device. Early rounds are short (2 sentences).
- Review round 1 found: a right answer marked wrong (から between two days, in lessons too), "Hear it right" cut off, and the bottom bar covering the screen at large text and on short phones. All fixed, with tests.

<img src="img/w41-switchyard.png" width="220" alt="The particle switchyard game">

## 25 December: konbini counter

- A new game, linked from Home after a unit 20 lesson: hear an order, pack it, then type the total price.
- Practises counters whose sound changes, most of all 本.
- The orders are put together from the course's own patterns and counter tables. A Japanese speaker has not read the combinations.
- Not done: orders have one or two things, not three. The microphone has not been tried with real speech.
- Review round 1 found: a second miss ended the shift early and saved nothing, a 10,000 yen total showed "undefined", and a right total without です was marked wrong. All fixed, with tests. The umbrella and boxed lunch now cost 400 yen.

<img src="img/w43-konbini.png" width="220" alt="The konbini counter game">

## 25 December: listening ladder

- After you miss a listening question, "Listen step by step" appears: slow, normal, read the words, normal again, say it aloud.
- Finishing it is saved as a listening review. Closing part way saves nothing.
- No new Japanese. The words come from the course files.
- Not done: scenes do not offer it, and nobody has listened to the clips at these speeds.
- Review round 1 found: finishing the ladder and leaving a lesson could save a missed line as remembered. Fixed: the ladder is logged but never moves a card. It now loads only after a miss.
- Review round 2 found: a finished ladder hid the "days in a row" line on the lesson summary. Fixed, with a test.

<img src="img/w21-listening.png" width="220" alt="The listening ladder">
## 25 December: public pages

- Seven pages that open without the app: welcome, privacy, credits, sources, delete account, kana chart and a sample scene.
- Settings now links to About, Privacy and Credits.
- The privacy page says only what the code does today.
- Not done: nothing is online yet, the privacy page names no owner or contact, and there is no preview picture until there is a web address.
- Review round 1 found: the heading font had no credit or licence, the stroke data named the wrong licence version, and two word-list sources were not credited. All fixed, with a test.

<img src="img/w34-welcome.png" width="220" alt="The welcome page">

## 25 December: safety headers and release check

- The build now tells the host to let the app load only its own files and to ask for no permission but the microphone.
- A release list is in docs/release.md, with the way back if a release is bad.
- Ten browser test files changed and one was added, as the new rules refuse the style tags they added.
- Not done: nothing is on a real host yet, so going back in under five minutes is not proven. No screen changed.
- Review round 1 found: a release that changed only the headers would not reach people who already have the app. Fixed, with a test.

## 25 December: exam reading questions (C-09)

- Short texts, one longer text and a notice now work in the exam lessons of unit 34.
- Notices are real tables. All three fit a 360 px phone.

<img src="img/c09-reading.png" width="660" alt="Three exam notices as tables on a narrow phone, each with its question and four choices">

- Review round 1 found the question jumping after an answer, and a cut title and stacked letters at large text. Fixed with a failing test first; round 2 found nothing else.
- Checks: 560 unit tests, exam and access browser tests.
- Not done: exam mode with a clock (W-38), a native speaker's read.

## 25 December: exam listening questions (C-10)

- The four listening lessons of unit 35 now work: play, slow, answer, then read what was said.

<img src="img/c10-listening.png" width="660" alt="Three listening questions with Play and Slow buttons, and one answered with its line shown">

- Review round 1 found the talk running on after a wrong answer, the exam clips not saved for offline use, and spoken choices not played. All fixed with failing tests first.
- Checks: 563 unit tests; exam, access and offline browser tests.
- Not done: the clips are starter voices and nobody has checked their readings (C-06). No pictures. One play only comes with exam mode (W-38).

## 25 December: the last Hindi sound (C-13)

- The owner ran the Sarvam tool for the 382 corrected lines. Every course line now has Hindi sound.
- Checks: `python tools/content/check.py --hindi` finds no problem; the text is the same on the laptop and in the project.
- The GitHub check found the lesson screen over its size limit with the longer clip list. The list now loads only when sound is saved (196 KB, was 200).
- Not done: nobody has listened to the clips.

## 25 December: the exam player (W-38, and the end of W-44)

- A mock exam at `/exam/x1` and `/exam/x2`: three timed papers, no marks until the end, a rest between papers that is not timed.
- Written papers have flags, a list of all questions and a way back. The listening paper plays each talk once and only goes forward.

<img src="img/w38-exam.png" width="260" alt="A vocabulary question in the mock exam with the clock at the top">

- Checks: a full 67-question mock was finished with the network off. The clock, the time running out, flags, gaps, one play only, 360 px, dark theme and 200% text have tests.
- Not done: the score report (W-39), a link from Home (W-40), and a try on a real phone. Safari may refuse to start a talk by itself; then there is a Try again button.
- Review round 1 found that a talk which failed to load counted as played. Fixed, with tests; also the double tap, the mark on the current question and a wrong "0 without an answer".

## 25 December: the score report (W-39)

- A finished mock shows both sections against their pass marks, then "A clear pass", "Close" or "Not yet".
- Every wrong or empty answer is listed with the right answer and the reason. Where the course has the word a missed question turned on, it comes back in reviews.

<img src="img/w39-report.png" width="260" alt="The report: total, a note that it is an estimate, and the first missed question opened">

- Not done: it is an estimate, grammar and listening misses are not scheduled, and the item counts still need checking against jlpt.jp (C-11).
- Review round 1 found the missed words added but never asked, as their unit was not noted. Fixed, with a next-day browser test; text blanks, the star sentence and the listening setting are now shown too.

## 25 December: the exams on Home (W-40)

- Units 33 to 36 are open: practice by part, three timed papers, two mock exams, the mistake review and the final report.
- The mistake review is the report of mock 1; the final report is that of mock 2. Each asks for its mock first.
- A single timed paper shows how many were right, with no pass marks.
- Checks: unit tests; mock, home, exam, test-out and flow browser tests. The new screens were checked at 360 px, dark theme and 200% text.
- Not done: not tried on a real phone.

<img src="img/w40-paper.png" width="260" alt="The start page of a timed paper">

- Review round 1 found that "Sit it again" on a mock wiped its mistake review. The last finished mock is now kept apart, with a browser test; the advice on the report no longer names a button that is not there.

## 26 December: ready for Azure (F-09)

- The app can be put on Azure Static Web Apps, with a preview for each pull request. It uses the same safety headers as before.
- The deploy does nothing until the token is added to the repo, which the owner will do when the app is done.
- Checks: unit tests for the host file. No screen changed.
- Not done: never run against Azure, so the addresses, the headers and going back are untried.

- Review round 1: a merge could cancel the live deploy, the token was visible while building, and a failed build showed the wrong error. All three fixed.
- Review round 2: the error could still be hidden when the header step itself failed. Fixed.

## 26 December: the scene lessons

- The 32 "Scene and game" rows in units 1 to 32 said "Coming". Each now plays the unit's short talk, then leads on to the unit check.
- Units 1 to 8 have two takes with romaji; later units have all four.
- Checks: unit tests; story, lesson, home, flow, test-out and scene browser tests. The end screen was checked at 360 px, dark theme and 200% text.
- Not done: the games named for each unit are not built. Nobody has heard these talks.

<img src="img/story-end.png" width="260" alt="The end of a unit's scene: a clean run, a tip and a Continue button">

- Review round 1: tapping a word in these scenes offered a link that lost the play, speaker names read "B You (you)", and one sound was not saved for offline use. All three fixed.

## 26 December: "Use it" at the end of each unit

- After the unit check, each of units 1 to 32 now has a "Use it" task: a few lines to read, three situations, pick the line that fits. A wrong pick shows what that line says and can be tried again.
- The Japanese is only words and sentences already in the course. The build refuses a task that uses something not taught by its unit.
- The next unit now opens after this task.

![Use it task](img/use-it.png)

- Review round 1: most tasks could be solved by tapping from the top, and two situations had two fair answers. The lines are now shown in a mixed order and the wording is fixed.
- Checks: 600 unit tests, all 291 browser tests before those fixes; the task and accessibility tests again after them.
- Not done: no one has checked whether each situation has only one fair answer, apart from the review. Nobody has tried it on a real phone.

## 26 December: four small fixes

- Romaji no longer writes an apostrophe between ん and the particle を.
- "Sit it again" on a mock report now asks before the report leaves the screen.
- When the clock hands a paper in, the next screen says that time ran out.
- The error page and the "page not here" page have full size buttons.

![Asking before sitting again](img/sit-again.png)
- Checks: GitHub would not start them (billing). Run here instead: 601 unit tests and all 292 browser tests passed. Review round 2 was clean.

## 26 December: save all the sound for offline use

- Settings has "Without internet": one button saves the sound of every unit, scene and listening paper, with the size shown first and a progress bar.
- If the network drops or the device is full it says so, and tapping again carries on with what is missing.
- Not done: not tried on a real phone, where the browser may clear saved files when space runs low.

![Save all sound](img/download.png)

- Review: an old recording that failed to update could be reported as saved. Fixed, and round 2 was clean. Checks run here: 602 unit tests, all 295 browser tests.

## 26 December: small fixes, second batch

- "Save all sound" now goes on while other screens are open.
- Near unit 35, the listening paper is saved before the older units.
- The end of a mock exam is saved in one step.
- The exam notice now reads 土 and 日 as ど and にち.
- Lesson loading was measured again as real hosting would serve it: 3.8 to 4.8 s on a slow network with nothing saved. Left as it is.
- Not done: not tried on a real phone.
- Review round 1: changing the meaning language just after tapping Save could report Hindi as saved when it was not. Fixed, with a test that failed first.
- Review round 2: clean. Checks run here: 603 unit tests, 296 browser tests in three parts, and the download tests again after the fix.

## 26 December: ready for the Android app

- Inside the app, sound is no longer copied a second time, and About, Privacy and Credits open.
- Nothing changes in the browser.
- Not done: not run on a phone.

