# Status

Updated with every pull request. The task details are in `plan.md`, the reasons in `decision.md`.

## Now

| | |
|---|---|
| Phase | 2, first usable web app |
| Check on GitHub | About 8 minutes. Browser tests run two at a time |
| Live site | None yet. F-09 is set up for Azure and waits for the token |
| Hindi | Text and sound for all 1,434 lines. Not heard by a person |
| Japanese sound | Starter voice, 2,098 clips |

## Waiting for the owner

- W-27: confirm the six scenes open from the first day: c_d02, c_d03, c_d04, c_d05, c_d06, c_d15 (`content/survival.json`).

- B-01: create the Supabase project and apply `supabase/migrations` (both files).

- [x] Put the Sarvam key in `.env`
- [x] Run `python tools/sarvam/make_hindi.py` once more, to make the sound of the 382 corrected lines (C-13)
- [ ] When the app is done: Azure Static Web App (Free), its token as the repo secret `AZURE_STATIC_WEB_APPS_API_TOKEN`, then your domain (F-09)
- [ ] Listen to a few clips and choose a better Japanese voice (C-04)

## Tasks

| Task | What | State |
|---|---|---|
| F-01 | Private repository | Done |
| F-02 | Commit rules, decision log, status page | Done |
| F-03 | Workspace skeleton | Done |
| F-04 | App shell | Done |
| F-05 | Tests, lint and one check command | Done |
| F-06 | Checks on GitHub | Done |
| F-07 | ECC skills and review agents (came with the starter files) | Done |
| F-08 | Look and base parts | Done |
| C-01 | Bring in the content pack | Done |
| C-02 | Shapes and unit bundles | Done |
| C-03 | Content checks in CI | Partly. The corpus text rule is left out, see decision.md |
| C-07 | Mini scenes for the kana units | Done |
| K-01 | Actions and the learner's day | Done |
| K-02 | Answer checker | Done |
| K-03 | Review scheduler | Done |
| K-04 | Daily review list | Done |
| K-05 | Lesson builder | Done |
| K-06 | Scene engine | Done |
| K-07 | Streak, points and progress | Done |
| K-08 | Doors to the device | Done |
| W-01 | Save on the device | Done |
| C-12 | First Hindi call | Done |
| C-13 | Hindi for the whole course | Done. Not heard by a person |
| W-02 | Web sound and speech | Done, not yet heard in a real browser |
| W-03 | Lesson player | Done. Not yet tried with a real screen reader |
| W-04 | Choose and hear | Done |
| W-05 | Match pairs and sound-alikes | Done, sound-alikes not yet heard by a person |
| W-06 | Typing in kana | Done, not yet tried with a real Japanese keyboard |
| W-07 | Tiles and particles | Done, drag not yet tried with a finger |
| W-08 | Stroke pad and judge | Done, not yet tried with a finger or pen |
| W-09 | Trace exercise | Done |
| W-10 | Feedback sheet | Done. The one second is not yet tried by a person |
| W-17 | Grammar notes | Done. 21 points have one example |
| B-01 | Server and action table | Done in the repo. No Supabase project yet |
| W-18 | Change the form, find the star | Done. Only four star questions until the exam papers are built |
| W-19 | Write from memory | Done. Not yet tried with a finger or pen |
| W-20 | Reply, repeat aloud, say why | Done. Repeat aloud is by ear, no recording |
| W-46 | Hindi beside each grammar point | Done. The Hindi still needs a second reader |
| W-23 | Units 1 to 16 checked in the app | Done. Needs a person with a phone and a Japanese speaker |
| W-27 | All 43 scenes and the job track | Done. The six survival scenes need your yes |
| W-26 | Unit check and test-out | Done. Not timed with a person |
| W-32 | Mascot and small sounds | Done. Sounds not heard by a person |
| W-28 | Progress page | Done. "Learned by heart" and the order of the weakest ten need your yes |
| W-48 | "This one is hard" | Done. In reviews only; the 30 days is my choice |
| W-24 | Units 17 to 24 checked in the app | Done. Stories and sound not played; a Japanese speaker should confirm reply pairs and word orders |
| W-41 | Particle switchyard game | Done. The voice has not been heard on a real device |
| W-42 | て-form forge game | Done. Drag tried with a mouse only, not by touch |
| W-43 | Konbini counter game | Done except three-item orders. A Japanese speaker should read the order lines |
| Small fixes | Romaji, "Sit it again", time running out, error pages | Done |
| Use it | A short task at the end of units 1 to 32 | Done. English situations not checked by a second reader |
| Story rows | "Scene and game" in units 1 to 32 | Done: each plays the unit's short talk. The per-unit games are not built. Not heard by a person |
| F-09 | Preview for every pull request | Set up for Azure. Off until the token is added, not tried |
| W-40 | Units 33 to 36 | Done. Exams, mistake review and final report are on Home. Not tried on a phone |
| W-39 | Score report | Done. An estimate; only missed words go into reviews. Counts not rechecked (C-11) |
| W-38 | Exam player | Done at /exam/x1 and /exam/x2, reached from unit 36. Not tried on a phone |
| W-44 | Last four question types | Done: in lessons with C-09 and C-10, silent in the exam with W-38 |
| W-21 | Listening ladder | Done. Not tried on a phone or by ear |
| W-34 | Public pages | Built, not deployed. Privacy page still needs the owner's name and contact |
| W-35 | Safety headers and release check | Done except on a real host: rollback is untried |
| C-10 | Exam questions: listening | In the lessons with starter clips. The clips have not passed an audio check (C-06), and no pictures yet |
| C-09 | Exam questions: reading | Done. 15 questions in three sets; lessons show the first set. Not read by a native speaker |
| C-08 | Exam questions: words and grammar | Done. Practice paper x0 is in units 33 and 34; sets x1 and x2 wait for exam mode. Not read by a native speaker |
| W-25 | Units 25 to 32 checked in the app | Done. Review screen not played; some right word orders are still marked wrong; a Japanese speaker should confirm |
| W-29 | Settings | Done. Speed and effects not heard by a person |
| W-30 | Access for everyone | Done except the screen reader pass, which a person has to do |
| W-31 | Speed | Done, but for one case: a lesson opened with no saved copy takes about 4 to 5 s on a slow network |
| W-47 | Why, and My doubts | Done. No "Why?" for exam questions or talk replies |
| W-22 | Tap to look up, and search | Done. Speed not tried on a phone |
| W-45 | Meaning in Hindi, English or both | Some conversation word lists have no Hindi |
| W-16 | Whole-flow tests | Six flows at phone and laptop size |
| W-15 | Install and offline | Units and reviews work offline. The sound of scenes near your unit is saved. All sound can be saved from Settings (11.6) |
| W-11 | Scene theatre | Done for five scenes. Not yet tried with a real microphone |
| W-12 | Review screen | Done. "I know this" cannot be undone yet |
| W-13 | Home and map | Done, not yet tried with three new people |
| W-14 | First ten minutes | Done. Not yet timed with a new person |

Android: the app is in its own repository, learn_japanese_android. This one only behaves differently inside it: no second copy of sound, no service worker, page links by file name.
