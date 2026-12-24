# N5 Japanese app: build plan for web and Android

Written 24 December 2026. Working name: N5.

## 1. The short version

**One React app, delivered two ways: a website you can install, and an Android app built from the same code.** The lesson engine, content and saved progress are shared. Only sound, speech, storage backup and reminders differ, and they sit behind one small interface.

- **111 tasks in 9 phases.** Each task is one branch and one pull request. No dates.
- **First thing people can use:** the end of phase 2. Kana lessons, reviews and five real conversations, working offline on the web.
- **Android is tested early,** in phase 3, on a real phone, before the full app is built around it.
- **Claude commits and pushes under your name.** Settings, a git hook and a GitHub check all refuse an AI credit line.
- **The content is in this repo:** course text, 51 scenes, 201 exam questions, a starter Japanese voice, mascot, fonts and icons.
- **Hindi is made once, by you, with one command** (section 10.2b). The app then shows and speaks Hindi under each Japanese line.

| Phase | Result | Tasks |
|---|---|---|
| 0. Setup | A repo with checks, previews and your name on every commit | 9 |
| 1. Engine and content | Lessons, answers, reviews and scenes work in tests, without screens | 17 |
| 2. First web app people can use | Kana lessons, reviews and five conversations, offline on the web | 17 |
| 3. Android risk check | Proof on a real phone that sound, speech, storage and speed work | 6 |
| 4. All of N5 | Every lesson to unit 32, all 43 scenes, look-up, progress, settings | 16 |
| 5. Accounts, sync and web launch | The public website, with optional accounts | 12 |
| 6. The Android app | A finished app on a list of test phones | 14 |
| 7. Google Play | The app in the store | 9 |
| 8. Exam mode and games | Units 33 to 36, two mock exams, three games | 11 |

Phase 8 can run beside phases 5 to 7. A-21, the Play account, can start any day.

## 2. Decisions, with a default for each

Work starts with the default. Change any of them before the task in the last column.

| Decision | Default | Why | Before |
|---|---|---|---|
| App name | "N5" as a working title | The store page needs a real name later | A-17 |
| Repo name | `n5-app`, private | Easy to rename | F-01 |
| Android app id | A domain you own, reversed, such as `dev.example.n5` | It can never change after the first upload to Play | A-01 |
| Android method | Capacitor around the web app | One lesson engine to build and fix | A-06 |
| Japanese voice | The starter clips in the repo, then a cloud voice | The starter voice is clear but robotic. About 10,600 characters per voice, so a better one costs little | C-04 |
| Meaning language | Hindi and English, learner picks one or both | Both come from the same line | W-45 |
| Hindi supplier | Sarvam AI: `mayura:v1` for text, `bulbul:v4-flash` for sound | It takes the speaker's gender, which Hindi verbs need | C-12 |
| Sign-in | Email code | Same on both apps, no password | B-02 |
| Audience on Play | 18 and over at first | Rules for children add consent and tracking limits | A-24 |
| Price | Free, no ads | Learn what people value before charging | W-37 |

## 3. Only you can do these

Claude prepares the text and files around them. The step itself is yours.

- [ ] Make the GitHub repo and run `gh auth login` on your machine (F-01).
- [ ] Make a Cloudflare account and add its token to GitHub secrets (F-09).
- [ ] Put your Sarvam key in `.env`, then run the two commands in section 10.2b (C-12, C-13).
- [ ] Make a Google Cloud key for a better Japanese voice, and set a spending limit (C-04).
- [ ] Make the Supabase project and add its keys (B-01).
- [ ] Buy a domain (W-37).
- [ ] Open the Play developer account: fee, identity check, a real Android phone (A-21).
- [ ] Create and keep the signing key and its passwords (A-22).
- [ ] Accept store terms and send the Play forms (A-24, A-27).
- [ ] Find 20 to 30 web testers and 15 to 20 Android testers (W-36, A-26).

Never paste a password, key or token into a chat with Claude.

## 4. What already exists

| Piece | Where | Use |
|---|---|---|
| Content pack, 20 JSON files | `content/pack` | The whole course as data |
| Japanese sound, 2,075 clips, 48 minutes | `content/audio/ja`, list in `ja.json` | Every word, line, kana and listening paper |
| Effect sounds, 6 | `content/audio/fx` | Right, wrong, tap, lesson, streak, scene |
| Japanese to Hindi grammar map, 32 patterns | `content/hindi_bridge.json` | Grammar notes in W-17 and W-45 |
| Cast list | `content/cast.json` | Voice and Hindi gender of each speaker |
| Mascot, 12 poses | `app/public/mascot` | W-32 |
| Fonts, cut to the course | `app/public/fonts` | F-08 |
| App icons and splash screens | `app/public/icons`, `app/assets` | W-15, A-17 |
| Tools | `tools` | Remake sound, Hindi, fonts and art, and check the content |
| Scene theatre prototype | `prototype`, or [N5 scene theatre](https://claude.ai/artifact/QpqF9LYjmioWrJzXr1uB3c) | Source for W-11: stage, puppets, four takes |
| Playbook | `docs/research`, or [Research playbook](https://claude.ai/artifact/Q9rBZfG9A5ZpAu1Z51xWAV) | Reasons, evidence, competitor notes, licences |
| Study book, 107 pages | `docs/N5-study-book.pdf` | Reading and checking on paper |

### Content you already have

| File | Rows | Used by |
|---|---|---|
| units, lessons | 36 units, 273 lessons (188 new, 32 story, 32 check, 21 exam) | Lesson builder, map |
| kana, kana_rules | 225 kana, 6 rule cards | Units 1 to 8 |
| vocab | 744 words | All lessons and reviews |
| kanji, strokes | 103 kanji, 259 stroke drawings | Kanji lessons, stroke pad |
| grammar | 102 points, each with sources | Notes, exercises |
| conjugations | 194 sets | Change-the-form exercise |
| sentences | 190 | Tiles, particles, reading |
| dialogues | 24, units 9 to 32 | Story lessons |
| conversations | 43 scenes, 273 lines | Scene theatre |
| mini_scenes | 8 scenes, 36 lines, kana only, same shape as conversations | Story lessons in units 1 to 8 |
| mock_exams | 3 sets of 67 questions, with scripts and reasons | Units 33 to 36, exam mode |
| counters, numbers_dates | 18 counters | Lessons, konbini game |
| exercise_types, sample_lessons, mock_exam_blueprint | 20 types, 3 samples, 3 papers | Engine and exam design |

### What is still missing

| Missing | Size | Task |
|---|---|---|
| Hindi text and sound | 1,434 lines | C-12, C-13: needs your key |
| A natural Japanese voice | Same clip list | C-04 to C-06 |
| Exam pictures | 15, prompts are in `docs/image-prompts.md` | C-10 |
| A listen by ear | Nobody has listened to the starter clips yet | C-06 |

## 5. Tools and versions

I installed this exact set together on 24 December 2026. The type check, web build and unit test passed, and the Android project was created. I could not compile the Android app itself, because this workspace has no Android tools. A-01 does that first.

| Job | Pick | Version | Note |
|---|---|---|---|
| Language | TypeScript | **6.0.3, not 7** | The lint tool (typescript-eslint 8.77) accepts only versions below 6.1 |
| Runtime for tools | Node | 24 | Capacitor 9 and ts-fsrs 6 need it |
| Screens | React | 19.3.1 | |
| Build | Vite | 8.4.5 | |
| Styles | Tailwind | 4.3.5 | |
| Pages | React Router | 8.5.5 | |
| Movement | motion | 15.0.3 | Small movements only |
| Lesson states | XState | 5.33.5 | For lessons and scenes only |
| Local data | Dexie | 4.4.7 | Same on web and Android |
| Review timing | ts-fsrs | 6.0.1 | |
| Romaji to kana | wanakana | 5.3.1 | |
| Data shapes | zod | 4.6.7 | |
| Offline web app | vite-plugin-pwa | 2.0.0 | |
| Server | Supabase | supabase-js 2.121.0 | |
| Android shell | Capacitor | 9.2.1 | Android 8 or newer, builds for level 37 |
| Android speech in | @capacitor-community/speech-recognition | 9.0.0 | |
| Android spare voice | @capacitor-community/text-to-speech | 9.0.0 | Only for text with no clip |
| Tests | Vitest 5.1.2, Playwright 1.66.1, fast-check 5.0.1 | | |
| Packages | pnpm | 12.30.1 | |

Android builds also need [Android Studio 2026.1.4 or newer](https://capacitorjs.com/docs/updating/9-0).

## 6. How the parts fit

```
 content pack (JSON + sound)
        |  checked and cut into units
        v
 +--------------------- core (plain TypeScript) --------------------+
 |  lesson builder   answer checker   review timing   scene engine  |
 +------------------------------------------------------------------+
        |  steps, results                     ^  actions replayed
        v                                     |
 +--------------------- app (React) ------------------------+
 |  map   lesson player   reviews   scene theatre   exam     |
 +-----------------------------------------------------------+
        |  every answer                |  play, listen, remind
        v                              v
  action log on the device       platform doors
        |                          |            |
        v                          v            v
  Supabase (optional account)   web browser   Android
```

Two rules hold the design together:

1. **Content is data.** N4 later means new files, not new code.
2. **Every answer is a line in a log that is never edited.** Review dates, streaks and progress are worked out from it. Two offline phones can then merge with no conflict.

### Folders

```
n5-app/
  plan.md  CLAUDE.md  CREDITS.md
  .claude/        settings.json, skills/, agents/
  .githooks/      commit-msg
  .github/        workflows/check.yml, android.yml
  docs/adr/       one short note per decision
  content/        pack/ (data), src/ (shapes, unit bundles, checks), own/ (new scenes, exam)
  core/           src/ events, day, check, sched, queue, lesson, scene, score
  platform/       src/ index, fake, web, android
  app/            src/ routes, parts, exercises, scene, store
                  capacitor.config.ts, android/
  e2e/            whole-flow tests
  tools/audio/    clip list, maker, checker
  supabase/       migrations/, functions/, tests/
```

## 7. Git rules

**Claude writes commits and pushes them with your login. Your name is the only one on them.**

- One task, one branch, one pull request. Branch name: `w-11-scene-theatre`.
- Commit style: `feat(scene): add the four takes`. The task id goes in the pull request title.
- Claude pushes branches freely. Merging, force pushes, releases and store uploads wait for your yes.
- Claude uses the login already on your machine (`gh auth login`). It never needs to see a token.

Three layers keep the credit line out, because a setting alone has [failed for some people](https://github.com/anthropics/claude-code/issues/77830).

**Layer 1: `.claude/settings.json`**

```json
{
  "attribution": { "commit": "", "pr": "", "sessionUrl": false },
  "permissions": {
    "allow": [
      "Bash(pnpm check)",
      "Bash(pnpm test *)",
      "Bash(git add *)",
      "Bash(git commit *)",
      "Bash(git push origin *)"
    ],
    "ask": [
      "Bash(git push --force *)",
      "Bash(git push origin main *)",
      "Bash(gh pr merge *)",
      "Bash(gh release *)"
    ],
    "deny": [
      "Read(./.env)",
      "Read(./.env.*)",
      "Read(./**/*.jks)",
      "Read(./**/*.keystore)"
    ]
  }
}
```

**Layer 2: `.githooks/commit-msg`** (tested: it blocked a co-author line, a session link and a wrong author, and let normal messages through)

```sh
#!/bin/sh
# keeps commits under the owner's name only
if grep -Eqi '^co-authored-by:.*(claude|anthropic)|^claude-session:|generated with \[?claude' "$1"; then
  echo "Commit blocked: remove the AI credit line." >&2
  exit 1
fi
if git var GIT_AUTHOR_IDENT | grep -qi 'anthropic\.com'; then
  echo "Commit blocked: set your own git user.name and user.email." >&2
  exit 1
fi
```

**Layer 3:** the same search runs in CI over every commit of a pull request (F-06). It catches commits made on a machine without the hook.

If you use Claude Code on the web, check the author of the first commit before merging. That session runs on another machine, so your local git name does not reach it by itself.

## 8. Skills taken from ECC

I went through the 328 skills in your fork at commit `4adeee6` and picked 18, plus 4 review agents. All are Markdown, with two small SQL examples. The licence is MIT. I read the opening of 14 of them and the description of the rest, so F-07 asks for one full read before they go in.

| Skill | Use it for |
|---|---|
| vite-patterns, react-patterns, typescript-patterns | F-03, F-04 and every screen |
| react-performance | W-31 |
| tdd-workflow, react-testing | All of phase 1, W-03 |
| e2e-testing, browser-qa | W-16, W-36 |
| verification-loop | Before every pull request |
| click-path-audit | W-03, W-11, A-10: buttons that undo each other |
| accessibility | W-30, A-18. It covers Android as well |
| motion-foundations, make-interfaces-feel-better | F-08, W-10, W-32 |
| postgres-patterns, database-migrations, security-review | Phase 5 |
| conventional-commit-review, architecture-decision-records | Commits, `docs/adr` |

Agents: `react-reviewer`, `typescript-reviewer`, `security-reviewer`, `database-reviewer`.

```sh
git clone https://github.com/nthapa000/ECC ../ECC
git -C ../ECC checkout 4adeee6732a12d1540f49a4d50a38ce8c97f9a53
mkdir -p .claude/skills .claude/agents
for s in vite-patterns react-patterns react-performance react-testing \
  typescript-patterns e2e-testing tdd-workflow verification-loop accessibility \
  motion-foundations make-interfaces-feel-better postgres-patterns \
  database-migrations security-review click-path-audit browser-qa \
  conventional-commit-review architecture-decision-records; do
  cp -r "../ECC/skills/$s" .claude/skills/
done
for a in react-reviewer typescript-reviewer security-reviewer database-reviewer; do
  cp "../ECC/agents/$a.md" .claude/agents/
done
cp ../ECC/LICENSE .claude/ECC-LICENSE
```

- **Copy folders. Do not run ECC's installer or hooks for this project.** I did not review them, and 18 skills are enough.
- **Ignore the Next.js parts.** `motion-foundations` asks for `"use client"` and server-matched first frames. This app has no server rendering.
- **Leave the Kotlin and Compose skills.** Take `kotlin-patterns` only if A-06 decides to write a native screen.

## 9. Working with Claude Code

Put this in `CLAUDE.md`:

```md
# N5 app
- plan.md holds the work. Read section 6, the component section for the task, and the task itself. Do not read the rest.
- One task per branch and pull request. Do nothing outside the task. Write new ideas under "Later" in docs/later.md.
- Core logic: failing test first. Screens: check at 360 px, dark theme and 200% text.
- Run `pnpm check` before every push. Never skip hooks.
- No AI credit lines in commits or pull requests.
- Only `platform` may touch speech, sound, storage backup or @capacitor packages.
- Japanese text: never write or change a line without a source. Follow content/pack/REVIEW.md.
- Short names in code. Short comments that say why.
- Never open, print or commit `.env`. The Sarvam key is only for `tools/sarvam`, never for app code.
- After changing content, run `python tools/content/check.py`.
- Ask before merging, force pushing, deleting data, adding a paid service or adding a package over 20 KB.
```

One session per task. Start it like this:

```
Do task W-08 from plan.md. Read its component section first.
Show me the test list, then build it part by part.
Stop at "Done when" and open a pull request.
```

Ticking the boxes in this file is part of each pull request, so the plan always shows the real state.

## 10. Shared engine, part by part

### 10.1 Content (C-01 to C-03)

- **Job:** turn the pack into small, safe files the app can load.
- **How:** zod shapes read every file. A build step writes `index.json` (units, titles, counts), one bundle per unit, and one for scenes. Names carry a hash, so a file never changes after release.
- **Size:** all 20 files are 233 KB compressed. One unit should stay under 60 KB.
- **Trap:** in units 1 to 8, show `vocab.kana`, not `vocab.display`. No kanji has been taught yet.
- **Trap:** the right answer is always first in `conversations`. Shuffle in the engine.

### 10.2 Sound files (C-04 to C-06)

- **Job:** a clear Japanese voice for every word, sentence and line.
- **How:** clips are made once and stored. Nothing is spoken live, so sound works offline and a mistake can be fixed.
- **Reading errors are the main risk.** Send kana for single words. Turn each clip back to text and compare.
- **Pitch is the second risk.** Machines cannot confirm it well. Listen to the 100 most common words against the pitch number in the pack.
- **Two voices** are needed for scenes and for ear training.

**Starter clips are already here.** `tools/audio/make_ja.py` made them offline with Open JTalk and its free Mei voice, in four pitches so a scene has clear speakers. Every clip was forced to the kana in the pack, and 671 words were given the pitch accent in the pack. They sound robotic. Use them to build and test the app, then replace them in C-04 and C-05. Clip ids stay the same.

| Clip id | What it is |
|---|---|
| `v0101`, `s0001` | Word, sentence |
| `d12-3`, `c_s02-1`, `c_m01-2` | Line 3 of dialogue 12, line 1 of a scene, line 2 of a mini scene |
| `c_s02-p1`, `c_s02-w1`, `c_s02-q` | Key phrase, new word and question of a scene |
| `k_ka` | Kana sound |
| `x1_44-s`, `-q`, `-1`, `-o1` | Listening paper: setting, question, script line, spoken option |

### 10.2b Hindi text and sound (C-12, C-13, W-45)

- **Job:** under each Japanese line, show the Hindi meaning and play it aloud.
- **How:** Sarvam does not accept Japanese for translation. Every line in the pack already has English, so the tool sends English and stores the Hindi. It runs once on your computer. The app only reads finished files, so it works offline and your key never goes into the app.
- **Hindi verbs change with the speaker.** The tool sends the gender from `content/cast.json`, and picks a man's or a woman's voice to match.
- **Polite and friendly lines differ.** Lines ending in です or ます are translated in a formal tone, the rest in a modern everyday tone.

**Commands.** Run them at the top of the repo.

1. Make the file for your key. On Mac or Linux use `cp`, on Windows use `copy`:

```sh
cp .env.example .env
```

2. Open `.env` and put your key after `SARVAM_API_KEY=`. Git ignores this file.

3. Make the first call. Nothing has to be installed, and any Python from 3.7 works. It prints one line in three languages and saves its sound:

```sh
python tools/sarvam/first_call.py
```

4. See the size and cost, try 20 lines, then make the rest:

```sh
python tools/sarvam/make_hindi.py --count
python tools/sarvam/make_hindi.py --limit 20
python tools/sarvam/make_hindi.py
```

- **Cost:** about Rs 100 for everything at [Sarvam's prices](https://docs.sarvam.ai/api/getting-started/pricing.md) of 24 December 2026, about half text and half sound. New accounts get Rs 100 of free credit. Add `--no-sound` to make text only.
- **Safe to stop.** It saves after every line and carries on where it stopped.
- **To correct a line,** add its id and your Hindi to `content/hindi_fixes.json`, such as `{"v0002": "नमस्ते"}`, and run it again. Read the single words first. A word without a sentence is where a translator slips most.
- **Rights:** Sarvam says you may ship sound made with your credits in an app, free credits included, but not resell its voices as a product. [Licence page](https://docs.sarvam.ai/api/getting-started/commercial-licensing). It does not cover translated text by name, so read the terms before launch.
- **Not tested against the real service.** The scripts passed tests with a stand-in server. The first call in step 3 is the real test.

**What the learner sees**

| Place | Behaviour |
|---|---|
| Settings | Meaning in Hindi, English or both |
| Under a Japanese line | Hindi text with its own small speaker button |
| Take 1, watch | Japanese plays first, then Hindi if switched on |
| Takes 2 to 4, reviews | Hindi stays hidden until the learner has answered |
| Grammar card | One row from `hindi_bridge.json`: で works like से, with "same" or "different" |

### 10.3 Action log (K-01)

```ts
// core/src/events.ts: everything the learner does, never edited
export type Kind = 'seen' | 'review' | 'lesson' | 'scene' | 'exam' | 'setting'
export type Skill = 'read' | 'hear' | 'recall' | 'write'
export interface Ev {
  id: string          // UUID v7, made on the device
  dev: string         // device id
  kind: Kind
  item?: string       // 'v0101', 'desu', 'c_s02'
  skill?: Skill
  grade?: 1 | 2 | 3 | 4
  data: Record<string, unknown>
  at: string          // UTC time
  day: string         // learner's local date, day starts at 04:00
  cv: number          // content version
}
```

- **Skills open one at a time.** `read` first. `hear` opens after `read` was right on two different days, then `recall`. `write` is a choice. Otherwise daily reviews grow four times as fast.

### 10.4 Answer checker (K-02)

| Mistake type | Example | What the learner sees |
|---|---|---|
| Particle | 学校を行きます | "行く goes with に or へ: 学校に行きます" |
| Verb or adjective form | 昨日、食べます | "昨日 is past, so 食べました" |
| Long vowel | おばさん for おばあさん | "Hold the あ: おばあさん is grandmother" |
| Small っ | きて for きって | "Stop for one beat: きって" |
| Word order | 食べます、パンを | "The verb goes last" |
| Different word | 犬 for 猫 | "That is dog. You need cat" |

- **Be kind about** spaces, full and half width, si or shi, ha for は, wo for を, kanji or kana.
- **Never forgive** a particle, a tense, a long vowel or a small っ. These change the meaning.
- **Rules, not AI.** The checker must work offline and give the same answer every time.

### 10.5 Review timing (K-03)

| What happened | Grade |
|---|---|
| Right first time, normal speed | 3 |
| Right, with a hint or over 2.5 times your usual time | 2 |
| Wrong first time, even if right on the second try | 1 |

I ran the real scheduler with a 90% target and a 45-day limit. The gaps, in days:

| Learner | Gaps |
|---|---|
| Right every time | 3, 14, 45, 45 |
| Slow every time | 2, 4, 9, 15, 23, 32 |
| One miss on the third review | 3, 14, miss, 2, 5, 13, 29 |

### 10.6 Lesson recipe (K-05)

A new lesson brings at most eight items and takes 7 to 9 minutes.

| Step | What | Count |
|---|---|---|
| Warm up | Two or three due reviews | 3 |
| Meet | One screen per item: sound, picture or word, hint | up to 8 |
| Notice | Hear and pick, choose the meaning | 1 per item |
| Recall 1 | Two or more questions later: type, build or say | 1 per item |
| Use | A sentence or a line from a scene | 2 to 3 |
| Recall 2 | Near the end, mixed order | 1 per item |
| Exit | Three quick recalls. A miss goes to tomorrow | 3 |

The three rows in `sample_lessons.json` are the model answers for this builder.

### 10.7 Scene engine (K-06)

| Take | Help left | Learner does |
|---|---|---|
| 1 Watch | Sound, furigana, English | Listens, then answers one question |
| 2 Choose | English of the line, three choices | Picks the line |
| 3 Build | English, word tiles | Builds the line |
| 4 Memory | English only | Says it, then compares |
| Encore | English of the key phrases | Recalls each until right |

- A wrong choice makes the partner look puzzled. That is the feedback.
- **Trap for romaji:** は, へ and を as particles sound like wa, e and o. The word spacing in the pack shows them at the end of a group. A group that is only はは (mother) is not a particle.

### 10.8 Device doors (K-08)

```ts
// platform/src/index.ts: the only door to browser or phone features
export type Heard = { text: string[] } | { err: 'denied' | 'none' | 'busy' }
export interface Platform {
  kind: 'web' | 'android'
  audio: {
    play(id: string, o?: { slow?: boolean }): Promise<void>
    stop(): void
    get(unit: number, onPct?: (p: number) => void): Promise<void>
  }
  speech: { ready(): Promise<boolean>; listen(ms: number): Promise<Heard>; stop(): void }
  haptic(k: 'tap' | 'good' | 'miss'): void
  remind: { ask(): Promise<boolean>; daily(h: number, m: number): Promise<void>; off(): Promise<void> }
  backup: { save(json: string): Promise<void>; load(): Promise<string | null> }
  back(fn: () => boolean): () => void
}
```

Everything the web and Android do differently is in this list. If a task needs something new from the device, it goes here first.

## 11. Web app, part by part

### 11.1 Screens

| Route | Screen | Task |
|---|---|---|
| `/` | Home: Continue, reviews due, map | W-13 |
| `/start` | First ten minutes | W-14 |
| `/lesson/:id` | Lesson player | W-03 |
| `/review` | Reviews | W-12 |
| `/scenes`, `/scene/:id` | Scene list and theatre | W-11, W-27 |
| `/look/:kind/:id`, `/search` | Word, kanji, grammar pages | W-22 |
| `/me` | Progress | W-28 |
| `/settings` | Settings, account, export, delete | W-29, B-05 |
| `/exam/:id` | Mock exam and report | W-38, W-39 |
| Public pages | Home, privacy, credits, delete account | W-34 |

### 11.2 Lesson player (W-03)

```
load -> ask -> check -> right ------------------> next -> ... -> summary
                 |                                 ^
                 +-> hint -> second try -> right --+
                                |                  |
                                +-> show why ------+  (item comes back later)
```

- The state is saved after every answer. A phone may close the page at any time.
- The next step waits for the learner after a mistake.
- One fixed button at the bottom: Check, then Continue.

### 11.3 Exercise types

| Group | Types | Task |
|---|---|---|
| Choose | meaning, reading, word, hear and pick | W-04 |
| Fast ears | near twins, match pairs | W-05 |
| Produce | type kana, tiles, particle | W-06, W-07 |
| Write | trace, from memory | W-09, W-19 |
| Forms | change the form, find the star | W-18 |
| Talk | reply, repeat aloud, say why | W-20 |
| Exam only | picture and speech, listen for the task, notice, short text | W-44 |

Every type takes the same input (question, right answers, wrong options, hint) and gives the same result (right, mistake type, time, hint used). A new game is a new look on one of these.

### 11.4 Stroke judge (W-08)

1. Scale the drawing to the 109 by 109 box used by the stroke data.
2. Turn both strokes into 32 evenly spaced points.
3. Compare in this order: start point, direction, shape, length.
4. Say which one failed: "Start higher", "Draw from left to right", "This is stroke 3".

- One number sets how strict it is. It starts loose and tightens as the character is learned.
- Set `touch-action: none` on the pad only, or the page will not scroll.
- Writing is not in the exam, so it can always be skipped.

### 11.5 Saving on the device (W-01)

- Dexie holds the log, a snapshot of the cards, and the settings.
- The snapshot is only for speed. If it is lost, the log rebuilds it.
- A learner with no account can export a file and import it anywhere.

### 11.6 Offline and updates (W-15)

| What | When it is saved |
|---|---|
| App files | At install |
| Current and next unit | When a unit opens |
| Sound for those units | With the unit |
| Other units | On request, with the size shown |

An update waits until the lesson is over. Old and new content can both read the same log, because progress belongs to words, not to map positions.

### 11.7 Look

- Start from the theatre: sunny yellow, deep indigo, red for the one main action. Yellow becomes deep indigo at night.
- Japanese at 28 px or more in exercises, line height near 1.9, so furigana never jumps.
- Touch targets of 44 px or more. Blue and orange, plus an icon, for right and wrong.
- Movement must show a change or guide the eye. Everything has a calm version.

## 12. Android app, part by part

### 12.1 What differs from the web

| Need | Web | Android | Task |
|---|---|---|---|
| Play clips | Web Audio | The same, with files inside the app | A-07, A-14 |
| Spare voice | Browser voice | Voice plugin. [The web view has none](https://issues.chromium.org/41172064) | A-07 |
| Listen to speech | Browser, where offered | Speech plugin. The web view has none | A-08 |
| Saved data | Browser storage | Browser storage, plus a private file copy | A-09 |
| Reminders | None at first | Local reminder | A-12 |
| Back | Browser back | A table of actions | A-10 |
| Google sign-in | Google page | Android's own account sheet | A-15 |
| Updates | At once | Through Play | A-29 |

### 12.2 Why Capacitor, and when to change your mind

- The same lesson, scene and review code runs on both. A fix lands once.
- A native Kotlin app would feel smoother, but every exercise would be written and tested twice.
- **Phase 3 is the proof.** If drawing, sound or start time fails on a cheap phone, only that screen goes native.

### 12.3 Shell (A-01)

```ts
import type { CapacitorConfig } from '@capacitor/cli'

const c: CapacitorConfig = {
  appId: 'dev.example.n5',
  appName: 'N5',
  webDir: 'dist',
  backgroundColor: '#17143a',
  plugins: {
    SystemBars: { insetsHandling: 'native' },
    SplashScreen: { launchAutoHide: false },
    LocalNotifications: { smallIcon: 'ic_stat_n5', iconColor: '#d8321c' },
  },
}
export default c
```

- New projects draw behind the system bars. Use `env(safe-area-inset-*)` in CSS.
- `minSdk` 26, `compileSdk` and `targetSdk` 37. Play has asked for [level 36 or higher since 31 August 2026](https://support.google.com/googleplay/android-developer/answer/11926878?hl=en).
- Release builds shrink code by default. Test the release build, not only the debug one.
- The app loads no code from the internet. Lessons and sound ship inside it.

### 12.4 Sound and speech (A-07, A-08)

- Capacitor already allows sound without a tap. Still start it from a tap, so both apps behave alike.
- Speech settings: `ja-JP`, three guesses, pop-up off. With the pop-up on, partial results do not work.
- The plugin cannot list languages on Android 13 and newer. Try to listen, and handle the failure.
- Compare what was heard with the line in kana. Over 0.8 is clear, over 0.6 is close. The learner can always overrule it.
- Tell people that Google's speech service may process the audio. The app keeps no recording.

### 12.5 Saved data (A-09)

[Android can clear web view storage](https://capacitorjs.com/docs/guides/storage) when a phone runs low on space. Three guards:

1. Ask for lasting storage at first start.
2. Copy the action log to a private file after each lesson.
3. With an account, the server holds a copy too.

**If A-04 fails:** move the log to the SQLite plugin. It adds a native library, so also check that it supports 16 KB memory pages.

### 12.6 Back button and app life (A-10)

| Where | Back does |
|---|---|
| Sheet or menu open | Closes it |
| Lesson or scene | Asks "Leave? Your place is saved" |
| Any other screen | Goes to the screen before |
| Home | Closes the app |

Android stops apps without warning. The rule from W-03 covers it: save after every answer, and open at the same question.

### 12.7 Reminders (A-12)

- Set them on the phone. No push server is needed.
- Plan the next seven days each time the app opens, then replace them next time.
- Text states a fact: "12 cards due, about 3 minutes". No guilt.

### 12.8 Getting on Play (phase 7)

| Rule | What it means here |
|---|---|
| [Closed test](https://support.google.com/googleplay/android-developer/answer/14151465?hl=en) for new personal accounts | 12 testers in for 14 days in a row, then a form, then a review of about seven days |
| [Delete account](https://support.google.com/googleplay/android-developer/answer/13327111?hl=en) | A button in the app and a public web page |
| Identity check | Google is [extending it worldwide from January 2027](https://kodevane.com/blog/android-developer-verification-2027), also for apps shared as files. No date for India is given in the pages I read |
| Data forms | They must match what the app sends |

### 12.9 Android test list (A-19)

| Area | Cases |
|---|---|
| Start | First start with no network, after an update, after the phone restarts |
| Sound | Call, headphones, silent mode, another app playing |
| Speech | Allowed, refused, refused for good, no Japanese, no network |
| Data | Storage full, web view data cleared, two devices |
| Screen | Gesture and button bars, largest text, dark, split screen, turned sideways |
| Life | App stopped in a lesson, in take 4, and in a mock exam |
| Input | Japanese keyboard, English keyboard, pen, hardware keyboard |

## 13. Accounts and sync

The app is complete without an account. An account adds a copy on the server and a second device.

```sql
-- one row per learning action, never edited
create table public.events (
  id      uuid primary key,
  user_id uuid not null default auth.uid() references auth.users (id) on delete cascade,
  dev     uuid not null,
  kind    text not null check (kind in ('seen','review','lesson','scene','exam','setting')),
  item    text,
  skill   text,
  grade   smallint check (grade between 1 and 4),
  data    jsonb not null default '{}' check (octet_length(data::text) < 4000),
  at      timestamptz not null check (at < now() + interval '1 day'),
  day     date not null,
  cv      integer not null,
  seq     bigint generated always as identity
);
create index events_pull on public.events (user_id, seq);
alter table public.events enable row level security;
create policy read_own on public.events for select to authenticated using (user_id = (select auth.uid()));
create policy add_own  on public.events for insert to authenticated with check (user_id = (select auth.uid()));
grant select, insert on public.events to authenticated;
```

I ran this in a test database. A user could add and read their own rows. Sending the same row twice stored it once. Another user could not read or forge them, nobody could edit or delete a row, and deleting the account removed them all.

- **Send:** actions not yet marked as sent, 200 at a time. The server ignores ids it already has.
- **Fetch:** everything after the last `seq`, minus an overlap of 200, because two devices can finish out of order.
- **Merge:** join both lists, sort by time, replay. Settings take the newest value.
- **Never** put the service key in the app. Only the delete function on the server has it.

## 14. Tasks

**Size:** S is one small pull request. M is one normal pull request. L is split into the parts listed, one pull request each. "Needs" must be done first. Tasks with no shared need can run side by side.

### Phase 0: Setup

**Gate:** A pull request with a red check cannot merge, and a commit with an AI credit line is refused.

**Order:** F-01, then F-02 + F-03, then F-04 + F-05 + F-07, then F-06 + F-08, then F-09.

#### F-01 Create the repo (you)

Size S. Needs: nothing.

- [ ] On GitHub, make a new empty private repo. `n5-app` is the working name.
- [ ] On your machine run `gh auth login`, then clone the repo.
- [ ] Set `git config user.name` and `git config user.email` to your GitHub name and email.
- [ ] Protect `main`: changes need a pull request and a green check.

**Done when:** `git log` after the first commit shows only your name and email.

#### F-02 Commit rules and Claude settings

Size S. Needs: F-01.

- [ ] Add `.claude/settings.json` and `.githooks/commit-msg` from the "Git rules" section.
- [ ] Point git at the hook folder with a `prepare` script: `git config core.hooksPath .githooks`.
- [ ] Add `CLAUDE.md` from the "Working with Claude Code" section.
- [ ] Copy this file to the repo root as `plan.md`.

**Done when:** A test commit with a Claude co-author line is refused. A normal commit goes through.

#### F-03 Workspace skeleton

Size M. Needs: F-01.

- [ ] pnpm workspace with five parts: `content`, `core`, `platform`, `app`, `e2e`.
- [ ] Pin Node 24 in `.nvmrc` and `engines`. Pin TypeScript 6.0.
- [ ] Strict TypeScript, including `noUncheckedIndexedAccess`.
- [ ] `core` may not import React, the browser or Capacitor.

**Done when:** The type check passes on empty packages.

#### F-04 App shell

Size M. Needs: F-03.

- [ ] Vite, React, Tailwind and React Router with one blank page per route in the screen list.
- [ ] An error page that offers "Try again" and never loses progress.
- [ ] Load each route only when it is opened.

**Done when:** `pnpm dev` shows every route, and `pnpm build` works.

#### F-05 Tests, lint and one check command

Size S. Needs: F-03.

- [ ] Vitest for units, Playwright for whole flows, ESLint and Prettier.
- [ ] `pnpm check` runs types, lint, unit tests, content checks and the build.
- [ ] A lint rule blocks `speechSynthesis`, `SpeechRecognition` and `@capacitor/*` outside `platform`.

**Done when:** `pnpm check` finishes green, and breaking the lint rule turns it red.

#### F-06 Checks on GitHub

Size S. Needs: F-02, F-05.

- [ ] `.github/workflows/check.yml` runs `pnpm check` and Playwright on every pull request.
- [ ] A second step reads every commit in the pull request and fails on an AI credit line.
- [ ] Store no secrets in the repo.

**Done when:** A pull request cannot merge while a check is red.

#### F-07 Copy the chosen ECC skills

Size S. Needs: F-02.

- [ ] Run the copy commands in the "Skills taken from ECC" section.
- [ ] Read each copied file once before you commit it.

**Done when:** 18 skills and 4 review agents sit in `.claude`, with the MIT licence beside them.

#### F-08 Look and base parts

Size M. Needs: F-04.

- [ ] Tokens for colour, type, spacing, radius and motion, in light and dark.
- [ ] Parts: Button, Option, Tile, Card, Sheet, Progress, Toast, `Ja` (Japanese text with furigana).
- [ ] `Ja` sets `lang="ja"` and has three furigana modes: always, on tap, off.
- [ ] The fonts are ready in `app/public/fonts`: Klee One where learners copy a character, Noto Sans JP elsewhere, Noto Sans Devanagari for Hindi.
- [ ] Load the two Klee files only on screens that use them. They are 480 KB each.

**Done when:** A page of all parts reads well at 360 px, in both themes, with text at 200%.

#### F-09 Preview for every pull request

Size S. Needs: F-04, F-06.

- [ ] Cloudflare static hosting for `app/dist`, with a preview link on each pull request.
- [ ] You create the account and add the token as a GitHub secret.

**Done when:** Opening the preview link on a phone shows the pull request's version.

### Phase 1: Engine and content

**Gate:** The robot player finishes every lesson and all scenes in tests.

**Order:** C-01 + K-01 + K-08, then C-02 + C-04 + C-07 + K-03 + C-12, then C-03 + C-05 + K-02 + K-04 + K-07 + C-13, then C-06 + K-05 + K-06.

#### C-01 Bring in the content pack

Size S. Needs: F-03.

- [ ] The pack is already in `content/pack`. Run `python tools/content/check.py`.
- [ ] Keep `REFERENCES.md`, `REVIEW.md` and `CREDITS.md` next to the data.
- [ ] Keep the share-alike files (vocab, kanji, conjugations, strokes) in their own folder with their licence.

**Done when:** 20 JSON files load, and the counts match the "Content you already have" table.

#### C-02 Shapes and unit bundles

Size M. Needs: C-01.

- [ ] A zod shape for every file. Types come from the shapes, never by hand.
- [ ] A build step writes one small file per unit, one index, and one file for conversations.
- [ ] File names carry a hash, and the index carries a content version number.

**Done when:** A unit loads with one request of 60 KB or less, and a broken field stops the build.

#### C-03 Content checks in CI

Size S. Needs: C-02, F-06.

- [ ] Port the rules in `validate.py`: ids exist, readings are kana, every grammar point has sources.
- [ ] New rule: words that share a meaning are never each other's wrong option.
- [ ] New rule: no text from the checking corpora in the pack.

**Done when:** Each rule has one deliberately broken sample that fails.

#### C-04 Pick the voices

Size S. Needs: C-01.

- [ ] Starter clips exist. Make 30 clips with three better voices: ten single words, ten pairs such as きて and きって, ten scene lines.
- [ ] Include words whose accent changes the meaning, such as 雨 and 飴.
- [ ] Listen, score each voice, then pick two: one lower, one higher.

**Done when:** The choice and the clips are saved with a decision note. Needs your voice account key.

#### C-05 Audio maker

Size M. Needs: C-04, C-02.

- [ ] `tools/content/clips.py` already lists every clip. Copy `tools/audio/make_ja.py` and change only the part that makes the sound.
- [ ] Send the kana reading for single words, so the voice cannot guess a wrong one.
- [ ] Even out loudness, trim silence, save as mono MP3 at 48 kbps. Keep the clip ids. The build adds the hash.
- [ ] Skip clips that already exist. Update `ja.json`: clip id, text, voice, length.

**Done when:** All 2,075 clips are made, and a second run makes nothing new.

#### C-06 Audio check

Size M. Needs: C-05.

- [ ] Turn every clip back into text with a speech model and compare it with the kana.
- [ ] Flag clips that are too short, too long, silent or clipped.
- [ ] Compare the accent of 100 common words with the pitch number by ear.

**Done when:** Every flagged clip is remade or approved by name in a list.

#### C-07 Mini scenes for the kana units

Size S. Needs: C-01.

- [ ] `mini_scenes.json` holds one scene for each of units 1 to 8. Link each to the story lesson of its unit.
- [ ] In units 1 to 4 ask the question in English, from `question.en`. The Japanese question uses kana not taught yet.

**Done when:** The eight story lessons open their scene in tests.

#### K-01 Actions and the learner's day

Size S. Needs: F-03.

- [ ] Types from the "Action log" section, with time-sortable ids made on the device.
- [ ] A day starts at 04:00 local time. Store the local date with each action.
- [ ] Tests: midnight, a flight across time zones, clock set wrong.

**Done when:** Reading at 01:30 counts for the evening before, in every test zone.

#### K-02 Answer checker

Size L. Needs: C-02.

- [ ] Part 1: clean the answer. Full and half width, spaces, punctuation, romaji to kana.
- [ ] Part 2: compare with every accepted answer, then name the mistake type from the table.
- [ ] Part 3: one plain sentence per mistake type, filled with the real words.
- [ ] Test with 300 hand-made answers, including ha for は and wo for を.

**Done when:** No accepted answer is refused, and all six mistake types are named correctly.

#### K-03 Review scheduler

Size M. Needs: K-01.

- [ ] Wrap ts-fsrs: 90% recall target, 45 days longest gap, `enable_short_term` off. The lesson handles same-day repeats.
- [ ] One card per item and skill. Rebuild all cards by replaying the action log.
- [ ] Grade from the answer, hints and time, as in the grade table. Never ask the learner to grade.

**Done when:** Replaying 5,000 shuffled actions gives the same cards every time.

#### K-04 Daily review list

Size M. Needs: K-03, C-02.

- [ ] Weakest memory first, then mix words, kanji, grammar and scene lines.
- [ ] Cap at 60 a day by default. Over 100 due, suggest reviews before new lessons.
- [ ] Keep words with the same meaning at least five cards apart.

**Done when:** Tests cover an empty day, a normal day, and a return after 30 days away.

#### K-05 Lesson builder

Size L. Needs: C-02, K-02.

- [ ] Part 1: turn a `lessons.json` row into steps with the lesson recipe.
- [ ] Part 2: make wrong options from the same unit, the same word class and look-alikes.
- [ ] Part 3: story, check and test-out lessons.
- [ ] Same lesson and same seed give the same steps, so bugs can be repeated.

**Done when:** All 188 new lessons build. Every item is recalled twice without help. No question has two right answers.

#### K-06 Scene engine

Size M. Needs: C-02, K-02.

- [ ] States: watch, question, choose, build, from memory, key phrases, curtain.
- [ ] A missed line returns at most twice in a take.
- [ ] Replays after 1, 3 and 7 days.

**Done when:** The robot player finishes all 43 scenes, always right and always wrong.

#### K-07 Streak, points and progress

Size M. Needs: K-01, K-03.

- [ ] Streak from local days, two free freezes a week, pause for exams.
- [ ] Points for correct recall of due items, fewer for replaying easy lessons.
- [ ] Progress bars: share of words, kanji, grammar and listening recalled at a gap of 7 days or more.

**Done when:** Recounting from the log always gives the number on screen.

#### K-08 Doors to the device

Size S. Needs: F-03.

- [ ] The `Platform` interface from the "Device doors" section.
- [ ] A fake version for tests, and a web version that only logs for now.

**Done when:** The app starts with the fake, and no other package touches a browser speech or phone feature.

#### C-12 First Hindi call

Size S. Needs: C-01.

- [ ] Follow steps 1 to 3 in section 10.2b with your own key.
- [ ] Listen to the clip. If you want another voice, change `SPEAK` in `tools/sarvam/common.py`.

**Done when:** One Japanese line prints with its Hindi, and the sound plays. Needs your Sarvam key.

#### C-13 Hindi for the whole course

Size S. Needs: C-12.

- [ ] Run `make_hindi.py --count`, then a trial of 20, then everything.
- [ ] Read the 744 words and the 51 scenes. Put corrections in `content/hindi_fixes.json` and run it again.
- [ ] Read `hindi_bridge.json` once too. Claude wrote it and no second reader has checked it.

**Done when:** `python tools/content/check.py --hindi` finds no missing line or clip.

### Phase 2: First web app people can use

**Gate:** A beginner opens the link on a phone, turns on flight mode, and finishes a lesson, a review and a scene. Show it to five learners before phase 4.

**Order:** W-01 + W-02 + W-08, then W-03 + W-11 + W-13, then W-04 + W-05 + W-06 + W-07 + W-09 + W-10 + W-15, then W-12 + W-14 + W-45, then W-16.

#### W-01 Save on the device

Size M. Needs: K-01, F-04.

- [ ] Dexie tables: actions, cards snapshot, settings, sent marker.
- [ ] Write the action first, then update the screen from it.
- [ ] Ask the browser for lasting storage after the first finished lesson.
- [ ] Export and import all progress as one file.

**Done when:** Closing the tab in the middle of a lesson loses at most the current question.

#### W-02 Web sound and speech

Size M. Needs: K-08, F-04.

- [ ] Start with the browser's Japanese voice, so nothing waits for the clips.
- [ ] Play clips by id, stop the last one, slow playback without changing pitch.
- [ ] Load a unit's clips when the unit opens.
- [ ] Listening for speech in Japanese where the browser has it. A clear message where it does not.

**Done when:** Sound starts within 100 ms of a tap once the clip is loaded.

#### W-03 Lesson player

Size L. Needs: K-05, W-01, F-08.

- [ ] Part 1: the state machine in the "Lesson player" section, tested without a screen.
- [ ] Part 2: the frame. Progress on top, question in the middle, one fixed button below.
- [ ] Part 3: leave and come back to the same question. Summary at the end.

**Done when:** A full lesson works by touch, by keyboard and with a screen reader.

#### W-04 Choose and hear-and-pick

Size M. Needs: W-03, W-02.

- [ ] One part with four modes: meaning, reading, word, sound.
- [ ] Keys 1 to 4 pick an option. Options never move after they appear.

**Done when:** Four of the first ten exercise types work.

#### W-05 Match pairs and near twins

Size S. Needs: W-03, W-02.

- [ ] Five pairs with a soft clock that never fails anyone.
- [ ] Near twins, such as きて and きって, with at least two voices.

**Done when:** Both types work, and calm mode hides the clock.

#### W-06 Typing in kana

Size M. Needs: W-03, K-02.

- [ ] Romaji turns into kana while typing. A phone's Japanese keyboard works too.
- [ ] Check only after the keyboard has finished converting.

**Done when:** Typing `kitte` gives きって, and Enter during conversion never submits.

#### W-07 Tiles and particles

Size M. Needs: W-03, K-02.

- [ ] Tap or drag tiles. Every drag has a tap way.
- [ ] One tile that does not belong, except in the exam format.
- [ ] Particle blank with the four likeliest choices.

**Done when:** Both types work at 360 px with long tiles.

#### W-08 Stroke pad and stroke judge

Size L. Needs: C-02, F-08.

- [ ] Part 1: the judge. Start, direction, shape and length against the known stroke.
- [ ] Part 2: the drawing pad for finger, pen and mouse, with page scrolling locked on the pad only.
- [ ] Part 3: help steps. Watch, trace, fading guide, memory.

**Done when:** Good strokes of 20 test characters pass. Reversed and wrong-order strokes fail with the right message.

#### W-09 Trace exercise

Size S. Needs: W-08, W-03.

- [ ] Trace twice, then once with a fading guide.
- [ ] "Skip writing" always there. Writing never blocks progress.

**Done when:** The tenth exercise type works.

#### W-10 Feedback sheet

Size S. Needs: W-03, K-02.

- [ ] Right: short sound, the reading, one second.
- [ ] First miss: a hint and a second try. Second miss: the answer and one line that says why.
- [ ] "My answer should count" saves the case for review.

**Done when:** The sheet never closes by itself after a mistake.

#### W-11 Scene theatre

Size L. Needs: K-06, W-02, W-01.

- [ ] Part 1: move the stage, puppets and backgrounds from the prototype into React parts.
- [ ] Part 2: the four takes on top of the scene engine.
- [ ] Part 3: speaking check, key phrases, curtain, replay dates, sources panel.

**Done when:** Five scenes work end to end: first day, stand-up, convenience store, online call, asking for help.

#### W-12 Review screen

Size M. Needs: K-04, W-04, W-06.

- [ ] Uses the same exercise parts as lessons.
- [ ] Undo last answer, skip today, mark as known.
- [ ] Stop message after a healthy amount: "You are done for today".

**Done when:** A 60-card session runs with no wait between cards.

#### W-13 Home and map

Size M. Needs: K-07, W-01.

- [ ] Nine worlds, 36 units, one large Continue button, reviews due, a percent-to-N5 bar.
- [ ] Say in words why something is locked.

**Done when:** A new learner knows what to tap within three seconds, in a test with three people.

#### W-14 First ten minutes

Size S. Needs: W-04, W-13.

- [ ] Hear あ, tap あ, before any sign-up or settings.
- [ ] Then pace, a first scene set (daily, software, other job), and a kana test-out.

**Done when:** First right answer within 60 seconds of opening.

#### W-15 Install and offline

Size M. Needs: W-02, C-02, C-05, W-13.

- [ ] App files are saved at install. Units, scenes and sound are saved when used, plus the next unit.
- [ ] "New version ready" shows only between lessons.

**Done when:** In flight mode, the current unit, the next unit and the five scenes work with sound.

#### W-16 Whole-flow tests

Size M. Needs: W-05, W-07, W-09, W-10, W-11, W-12, W-14, W-15.

- [ ] First lesson, wrong answers, offline lesson, leave and resume, one scene, one review.
- [ ] Run at phone and laptop size.

**Done when:** Six flows pass in CI three times in a row.

#### W-45 Show and play Hindi

Size M. Needs: W-02, W-10, W-11, C-13.

- [ ] Setting: meaning in Hindi, English or both. Ask once in the first ten minutes.
- [ ] A `Meaning` part shows the text and a speaker button. It sets `lang="hi"` and uses the Hindi font.
- [ ] Hide it until the answer in recall steps and in takes 2 to 4.
- [ ] Grammar notes in W-17 add one row from `hindi_bridge.json`.

**Done when:** In flight mode, a scene line shows and speaks Hindi, and no recall step gives the answer away.

### Phase 3: Android risk check

**Gate:** A-06 is written: stay with one app, or name the screen that goes native.

**Order:** A-01, then A-02 + A-03 + A-04 + A-05, then A-06.

#### A-01 Android shell

Size S. Needs: W-02, W-11.

- [ ] `cap add android`, app id, Android 8 or newer, target level 37.
- [ ] Buttons in `package.json` to build the web app, copy it in and open Android Studio.

**Done when:** The app opens on your phone and one scene plays.

#### A-02 Phone test: sound

Size S. Needs: A-01.

- [ ] Play 50 clips fast, slow playback, headphones, a phone call in the middle, screen off.

**Done when:** A yes or no for each case in `docs/adr`.

#### A-03 Phone test: speech

Size S. Needs: A-01.

- [ ] The web view has no speech features, so try the listening plugin and the voice plugin.
- [ ] Test with flight mode on, permission refused, and no Japanese pack.

**Done when:** 20 scene lines spoken by two people, with the share recognised written down.

#### A-04 Phone test: saved data

Size S. Needs: A-01.

- [ ] Ask for lasting storage and note the answer. Fill the phone, restart, wait a day.
- [ ] Test the copy-to-file idea from the Android storage section.

**Done when:** Progress survives every case, or the app restores it from the copy.

#### A-05 Phone test: feel

Size S. Needs: A-01.

- [ ] Drawing, dragging, Japanese keyboard, start time on the cheapest phone you can borrow.

**Done when:** Start under 3 seconds, and strokes follow the finger without a visible gap.

#### A-06 Decide: stay or switch

Size S. Needs: A-02, A-03, A-04, A-05.

- [ ] Stay with one shared app if all four tests pass, or if a plugin fixes the failure.
- [ ] Switch only the failing screen to native code, not the whole app.

**Done when:** One decision note. No Android feature work starts before it.

### Phase 4: All of N5

**Gate:** A tester plays units 1 to 32 with no open problem.

**Order:** W-17 + W-18 + W-19 + W-20 + W-21 + W-22 + W-26 + W-27 + W-29 + W-32, then W-23 + W-28, then W-24, then W-25, then W-30 + W-31, then W-46 + W-47 + W-48.

#### W-17 Grammar notes

Size M. Needs: W-03.

- [ ] One 30-second card before a new point: pattern, meaning, how to build it, one trap, two examples.
- [ ] The note comes after the learner has met the pattern in a scene or sentence.
- [ ] Sources open on tap.

**Done when:** All 102 cards render, and each opens from any exercise that uses it.

#### W-46 Hindi beside each grammar point

Size S. Needs: W-03. Asked for by the owner on 24 December, after a study-method video.

- [ ] The new grammar card shows the Japanese and Hindi patterns side by side, from `content/hindi_bridge.json` (already built into the unit files).
- [ ] It says plainly when the two do not match, using the note.

**Done when:** Every grammar point with a Hindi map shows it. The Hindi still needs a second reader.

#### W-47 Why, and My doubts

Size M. Needs: W-12, W-17.

- [ ] A wrong answer offers "Why?", which shows the note for that word, kana or pattern. No new Japanese is written for it.
- [ ] "Keep as a doubt" adds it to a list the learner can open and clear.

**Done when:** A doubt kept in a lesson is in the list after a restart, and clearing it is a new log line.

#### W-48 This one is hard

Size S. Needs: W-12, K-03.

- [ ] A button on a card brings it back more often for a while, without counting it as wrong. "Skip today" only moves it to tomorrow and changes nothing after that.

**Done when:** A marked card comes back sooner than an unmarked one with the same history.

#### W-18 Change the form, find the star

Size M. Needs: W-07.

- [ ] 194 conjugation sets, with all right spellings accepted.
- [ ] Skip forms the pack marks as empty.
- [ ] Star question in the exam's own layout.

**Done when:** Two more exercise types work.

#### W-19 Write from memory

Size S. Needs: W-09.

- [ ] No guide, one hint on request, then compare stroke by stroke.

**Done when:** Works for all 259 characters in the stroke file.

#### W-20 Reply, repeat aloud, say why

Size M. Needs: W-04, W-11.

- [ ] Hear a line and pick the best reply.
- [ ] Hear a line, repeat over it, compare by ear.
- [ ] After a miss, pick which rule was broken.

**Done when:** Three more exercise types work.

#### W-21 Listening ladder

Size M. Needs: W-02, W-12.

- [ ] Slow, normal, read the words, normal again, repeat aloud.
- [ ] Offered for any line the learner missed by ear.

**Done when:** Finishing a ladder counts as a listening review.

#### W-22 Tap to look up

Size M. Needs: W-01, C-02.

- [ ] Tap a word in any sentence for reading, meaning, and "add to my reviews".
- [ ] Pages for each word, kanji and grammar point, with search in kana, kanji, romaji and English.

**Done when:** Search answers within 50 ms offline.

#### W-23 Units 1 to 16 checked in the app

Size M. Needs: W-16, W-17, W-18, W-22, C-06, C-07.

- [ ] Play every lesson once as a beginner would. Log each odd question.
- [ ] Fix the content or the builder, not the single question.

**Done when:** No open problem in units 1 to 16.

#### W-24 Units 17 to 24 checked in the app

Size M. Needs: W-23, W-19, W-20.

- [ ] Same method. Watch the て-form units closely.

**Done when:** No open problem in units 17 to 24.

#### W-25 Units 25 to 32 checked in the app

Size M. Needs: W-24.

- [ ] Same method. Watch plain forms and relative clauses.

**Done when:** No open problem in units 25 to 32.

#### W-26 Unit check and test-out

Size M. Needs: K-05, W-13.

- [ ] Ten mixed questions. 80% passes. Misses go to reviews, not to a restart.
- [ ] Anyone can test out of any unit or world.

**Done when:** A learner who knows kana reaches unit 9 in under 15 minutes.

#### W-27 All 43 scenes and the job track

Size M. Needs: W-11, W-13.

- [ ] Scene list by daily life, software team and other jobs, with search.
- [ ] Six survival scenes open from unit 1 in takes 1 and 2, with romaji help.
- [ ] All four takes open at the unit given in the pack.

**Done when:** All 43 scenes pass the robot player inside the app.

#### W-28 Progress page

Size M. Needs: K-07, W-26.

- [ ] Four bars, words due this week, weakest ten items, scenes learned by heart.

**Done when:** Every number can be tapped to see what is behind it.

#### W-29 Settings

Size M. Needs: W-13.

- [ ] Furigana, romaji, English, voice speed, daily amount, calm mode, sound, theme.
- [ ] "I can't listen now" and "I can't speak now" swap the exercise.

**Done when:** Each setting works at once and survives a restart.

#### W-30 Access for everyone

Size M. Needs: W-25, W-29.

- [ ] Keyboard, screen reader, 200% text, reduced motion, colour contrast.
- [ ] Right and wrong use colour, icon, words and sound together.
- [ ] Automatic checks in CI, plus one lesson and one scene by screen reader.

**Done when:** No serious problem in the automatic check on any screen.

#### W-31 Speed

Size M. Needs: W-25.

- [ ] Limits in the "Quality bars" section, checked in CI.
- [ ] Cut the first load by loading exercise types, scenes and the pad only when needed.

**Done when:** All limits pass on a mid-range phone setting.

#### W-32 Mascot and small sounds

Size M. Needs: W-13.

- [ ] Chochi, the paper lantern, is ready in twelve poses. Give each pose its moment: lesson done, miss, streak, listening.
- [ ] Six sounds are ready in `content/audio/fx`. Animate only the outer group, and hold still in calm mode.

**Done when:** Sounds and motion can be switched off together.

### Phase 5: Accounts, sync and web launch

**Gate:** Strangers can use it, sync two devices, and delete their account.

**Order:** B-01 + W-33, then B-02 + B-03, then B-04 + B-05 + B-07, then B-06 + W-34 + W-36, then W-35, then W-37.

#### B-01 Server and action table

Size M. Needs: K-01.

- [ ] One Supabase project. The table and rules from the "Accounts and sync" section.
- [ ] Every change to the database is a numbered file in `supabase/migrations`.

**Done when:** The rule tests in that section pass in CI.

#### B-02 Sign in with an email code

Size M. Needs: B-01, W-29.

- [ ] A six-digit code by email. No password.
- [ ] Works the same on web and Android, with no link to catch.

**Done when:** A new user signs in within a minute, and wrong or old codes say so plainly.

#### B-03 Sync

Size L. Needs: B-01, W-01.

- [ ] Part 1: send unsent actions in batches of 200. The server ignores repeats.
- [ ] Part 2: fetch actions after the last marker, with a small overlap, then rebuild cards.
- [ ] Part 3: run on open, after a lesson, and when the network returns. Never block a lesson.

**Done when:** Two devices used offline end with the same cards and no lost answer.

#### B-04 Guest progress moves to the account

Size S. Needs: B-02, B-03.

- [ ] Attach the device's actions to the new account on first sign-in.
- [ ] Signing in to an old account merges both histories.

**Done when:** No progress is lost in either case.

#### B-05 Delete and export

Size M. Needs: B-02.

- [ ] "Delete my account" in settings, and a public web page that does the same.
- [ ] A server function removes the user, and every row goes with it.
- [ ] Export everything as a file.

**Done when:** After deletion no row with that user id is left.

#### B-06 Attack your own rules

Size S. Needs: B-05.

- [ ] Try to read, change and forge another user's rows, with and without sign-in.
- [ ] Look for keys in the built files.

**Done when:** Every attempt fails, and the script runs in CI.

#### B-07 Keep it running

Size S. Needs: B-03.

- [ ] A daily health check. The free plan sleeps after a week without use.
- [ ] A weekly database copy, and one real restore.

**Done when:** A restore into an empty project works.

#### W-33 Usage numbers and crash reports

Size S. Needs: W-16.

- [ ] Ten events: open, lesson start, lesson end, scene end, review end, miss type, report, sign-in, install, error.
- [ ] No answers, no email, and off until the learner agrees.

**Done when:** A test crash shows up with the right line of code.

#### W-34 Public pages

Size M. Needs: F-09, B-05.

- [ ] Home, privacy, credits, sources, delete account, a kana chart and a scene sample.
- [ ] Copy the credits text from the pack.

**Done when:** Pages load without the app and pass a search preview test.

#### W-35 Safety headers and release check

Size S. Needs: B-06, W-34.

- [ ] Content security policy, no outside scripts, only needed permissions.
- [ ] One release list: checks, copy of data, version note, way back.

**Done when:** Going back to the last version takes under five minutes.

#### W-36 Test group on the web

Size M. Needs: W-27, W-28, W-30, W-31, W-32, W-33, B-04, B-07.

- [ ] 20 to 30 beginners. Watch five of them use it without helping.
- [ ] Measure recall the next day and after a week, not only taps.

**Done when:** Lesson 1 done in under 10 minutes without help, and reports under 3 per 1,000 questions.

#### W-37 Web launch

Size S. Needs: W-35, W-36.

- [ ] Own domain, final read of every screen, launch note.

**Done when:** A stranger can go from the home page to the first right answer in a minute.

### Phase 6: The Android app

**Gate:** Every row of the Android test list passes.

**Order:** A-07 + A-08 + A-09 + A-10 + A-11 + A-12 + A-17 + A-20, then A-13 + A-14 + A-15 + A-16 + A-18, then A-19.

#### A-07 Android sound

Size M. Needs: A-06.

- [ ] Android version of `audio` with files inside the app.
- [ ] Stop when the app goes to the background. Respect calls and other sound.

**Done when:** The same tests as the web version pass on a phone.

#### A-08 Android speech

Size M. Needs: A-06.

- [ ] Android version of `speech`: Japanese, three guesses, no Google pop-up.
- [ ] Ask for the microphone at the first take 4, with one line that says why.
- [ ] If refused or missing, compare by ear instead.

**Done when:** Take 4 works with the microphone allowed, refused and missing.

#### A-09 Safe copy of progress

Size M. Needs: A-06, W-01.

- [ ] Ask for lasting storage at first start.
- [ ] After each lesson, write the action log to a private file. Restore from it if the store is empty.
- [ ] Keep sign-in tokens out of Android's own cloud backup.

**Done when:** Clearing the web view store and reopening brings everything back.

#### A-10 Back button and app life

Size M. Needs: A-06.

- [ ] Back closes a sheet, then asks before leaving a lesson, then goes home, then closes.
- [ ] Android may stop the app at any time. Come back to the same question.

**Done when:** The table of back actions passes on gesture and button phones.

#### A-11 Screen edges and keyboard

Size M. Needs: A-06.

- [ ] Draw behind the system bars, with safe space around content.
- [ ] The answer box stays visible when the keyboard opens.
- [ ] Phone, small phone, tablet and split screen.

**Done when:** No control sits under a bar, a camera hole or the keyboard.

#### A-12 Reminders

Size M. Needs: A-06, K-04.

- [ ] Ask after the second study day, not at first start.
- [ ] One a day at the chosen time, with the number of cards due. Stop after five ignored.
- [ ] No exact-alarm permission. A few minutes late is fine.

**Done when:** A reminder arrives after a restart, and tapping it opens reviews.

#### A-13 Touch feedback and sharing

Size S. Needs: A-07.

- [ ] Light tap on right, soft double on wrong, off switch.
- [ ] Share a finished scene as a picture with no personal data.

**Done when:** Both follow the calm mode setting.

#### A-14 Sound inside the app

Size M. Needs: A-07, C-06.

- [ ] Ship all clips of voice one in the app, so it works from the first start without a network.
- [ ] Voice two downloads by world, with a size shown and a delete button.

**Done when:** Install size and download size are written in the release note.

#### A-15 Google sign-in on Android (optional)

Size M. Needs: B-02, A-10.

- [ ] Google blocks its sign-in page inside web views, so use Android's own account sheet.
- [ ] Pass the returned token to Supabase. Email code stays as the other way.

**Done when:** Sign-in, sign-out and switching accounts work.

#### A-16 Links that open the app

Size S. Needs: A-10, W-34.

- [ ] Web links to a scene or word open the app if it is installed.
- [ ] Host the proof file on your domain.

**Done when:** A link from chat opens the right scene, and the web page if there is no app.

#### A-17 Icon, start screen, name

Size S. Needs: W-32, A-01.

- [ ] Round, square and one-colour icons. A notification icon in plain white.
- [ ] Start screen matches the first screen, with no white flash.

**Done when:** Looks right on two launchers, in light and dark.

#### A-18 Access on Android

Size M. Needs: A-11, W-30.

- [ ] TalkBack, largest font, largest display size, switch control.
- [ ] Japanese text is read by a Japanese voice.

**Done when:** One lesson and one scene can be done with the screen covered.

#### A-19 Phone test list

Size M. Needs: A-08, A-09, A-12, A-13, A-14, A-16, A-17, A-18.

- [ ] Android 8, 11, 14 and the newest. One cheap phone, one large, one tablet.
- [ ] Run the list in the "Android test list" section.

**Done when:** Every row is pass, or has a task.

#### A-20 Build on GitHub

Size M. Needs: A-01, F-06.

- [ ] `android.yml` builds a test app for each pull request that touches `app`.
- [ ] A release build on a version tag, signed with secrets you added.
- [ ] Version number goes up by itself.

**Done when:** A tag gives a signed bundle that installs from the internal track.

### Phase 7: Google Play

**Gate:** 100% of users get the release with 99.5% crash-free use.

**Order:** A-21 + A-23 + A-24, then A-22, then A-25, then A-26, then A-27, then A-28, then A-29.

#### A-21 Play account (you)

Size S. Needs: nothing.

- [ ] Pay the one-time fee, finish the identity check, register the app id.
- [ ] Start early. It has waiting time.

**Done when:** Play Console says the account and the app id are verified.

#### A-22 Signing (you)

Size S. Needs: A-20, A-21.

- [ ] Turn on Play App Signing. Make an upload key and store it in two safe places.
- [ ] Add key and passwords as GitHub secrets yourself. Never paste them in a chat.

**Done when:** The key is not in the repo or its history.

#### A-23 Store page

Size M. Needs: A-17, A-19.

- [ ] Name, short and full text, icon, banner, at least six screens from the real app.
- [ ] Say "prepares you for JLPT N5" and that you are not affiliated. No exam logo.

**Done when:** A friend can say what the app does after ten seconds.

#### A-24 Play forms

Size S. Needs: B-05, A-08, W-34.

- [ ] Data safety, content rating, audience age, ads, delete-account link, privacy link.
- [ ] Declare what the microphone is for, and that Google's speech service may process it.

**Done when:** Each answer matches what the app really sends.

#### A-25 Internal test

Size S. Needs: A-22, A-23, A-24.

- [ ] Up to 100 people you know, live in minutes.
- [ ] Update over an older version with real progress inside.

**Done when:** Three days with no crash and no lost progress.

#### A-26 Closed test

Size M. Needs: A-25.

- [ ] Invite 15 to 20 testers. At least 12 must stay in for 14 days in a row.
- [ ] Ask for one small task every two days and collect answers in one form.

**Done when:** 12 or more testers still in on day 14, with written feedback.

#### A-27 Ask for release

Size S. Needs: A-26.

- [ ] Answer from your notes: how testers used it, what you changed, why it is ready.
- [ ] Review usually takes up to seven days.

**Done when:** Google gives production access.

#### A-28 Release in steps

Size S. Needs: A-27, W-37.

- [ ] 5% of users, then 20%, 50%, 100%. Wait two days at each step.
- [ ] Stop if crash-free use falls under 99.5%.

**Done when:** 100% of users, with no rise in crashes.

#### A-29 Update routine

Size S. Needs: A-28.

- [ ] Web first, Android after two quiet days, from the same commit.
- [ ] Each year: new target level before 31 August, and new Capacitor major.

**Done when:** A written list that takes under an hour to follow.

### Phase 8: Exam mode and games

**Gate:** A learner can sit a full mock and see a clear pass, close or not yet.

**Order:** C-08 + C-09 + C-10 + W-41 + W-42 + W-43, then C-11 + W-44, then W-38, then W-39, then W-40.

#### C-08 Exam questions: words and grammar

Size M. Needs: C-03.

- [ ] `mock_exams.json` holds 38 per set: 21 vocabulary, 13 grammar and star, 4 text grammar. Wire them to their exercise types.
- [ ] Shuffle the options, and the four chunks of each star question.
- [ ] Show `why` after the answer in lessons, and only in the report in exam mode.

**Done when:** 114 questions load, and the robot player gets every one right.

#### C-09 Exam questions: reading

Size M. Needs: C-03.

- [ ] Written: per set three short texts, one longer text, one notice or timetable. Draw the notice as a real table.

**Done when:** 15 questions read well at 360 px.

#### C-10 Exam questions: listening

Size M. Needs: C-03, C-06.

- [ ] Scripts and starter clips exist, 24 per set. Clip ids are in section 10.2.
- [ ] Make the 15 pictures from `docs/image-prompts.md`, or keep the text situation.
- [ ] One play only in exam mode.

**Done when:** 72 questions with sound that passed the audio check.

#### C-11 Check the exam shape again

Size S. Needs: C-08, C-09, C-10.

- [ ] jlpt.jp was offline on 24 December 2026. Compare counts and types when it is back.
- [ ] Try each paper on two people who passed N5 or higher.

**Done when:** The blueprint names its official source.

#### W-44 Last four question types

Size M. Needs: W-04, W-29, C-09, C-10.

- [ ] Picture and speech, listen for the task, read a notice, short text.
- [ ] In lessons they give feedback. In exam mode they stay silent.

**Done when:** All 20 exercise types in the pack work.

#### W-38 Exam player

Size L. Needs: W-18, W-21, W-44, C-08.

- [ ] Part 1: clock, question list, flags, no feedback until the end.
- [ ] Part 2: listening paper that plays by itself, once.
- [ ] Part 3: pause for real life, marked as "not timed".

**Done when:** A full 90-minute mock can be finished offline.

#### W-39 Score report

Size M. Needs: W-38, C-11.

- [ ] Two sections with their pass lines, and a clear pass, close or not yet.
- [ ] Say that it is an estimate. The real exam scales its scores.
- [ ] Send weak points to reviews.

**Done when:** Each wrong answer links to its note.

#### W-40 Units 33 to 36

Size S. Needs: W-39, W-25.

- [ ] 21 exam lessons, two mocks, mistake review, final report.

**Done when:** The course runs from the first kana to the last mock.

#### W-41 Game: particle switchyard

Size M. Needs: W-07, W-25.

- [ ] Set the switch to the right particle. A wrong one plays what you really said.

**Done when:** Uses the particle exercise. No new content type.

#### W-42 Game: て-form forge

Size M. Needs: W-18.

- [ ] Drop a verb in the right furnace, hammer the ending.

**Done when:** Uses the conjugation exercise.

#### W-43 Game: konbini counter

Size M. Needs: W-04, W-11.

- [ ] Customers order by voice. Pack 三本, 二枚, 一つ and say the total.

**Done when:** Counters with changed sounds, such as 三本, get the most practice.


## 15. Quality bars

| Bar | Limit | Checked in |
|---|---|---|
| First load, code | 200 KB compressed. My test build with every library in one file was 198 KB before splitting | W-31, CI |
| One unit | 60 KB compressed, without sound | C-02 |
| Main content visible | 2.5 seconds on a mid-range phone and slow 4G | W-31 |
| Tap to response | 100 ms | W-31 |
| Android start | 3 seconds on a cheap phone | A-05, A-19 |
| Crash-free use | 99.5% | A-28 |
| Next-day recall in reviews | 85% or more | W-36 |
| Reports | Under 3 per 1,000 questions | W-36 |
| Access | No serious problem in automatic checks | W-30 |

| Test kind | Covers | Tool |
|---|---|---|
| Unit | Checker, timing, queue, day, streak | Vitest |
| Random order | Two devices, shuffled actions | fast-check |
| Content | Every rule in C-03 | `pnpm check` |
| Robot player | All lessons and scenes, always right and always wrong | Vitest, Playwright |
| Whole flow | Six flows on phone and laptop size | Playwright |
| Database rules | Read, forge, change, delete | CI |
| By hand | Sound, speech, drawing, screen reader | Lists in this plan |

## 16. Risks

| Risk | Early sign | Answer |
|---|---|---|
| Speech hears beginners badly | Under half of lines recognised in A-03 | Compare by ear is the main way, speech is a bonus |
| Hindi sounds stiff or is wrong | More than 1 in 20 lines corrected in C-13 | Correct by hand in `hindi_fixes.json`, words first |
| Voices get readings or pitch wrong | More than 2% flagged in C-06 | Kana input, second supplier, record the 100 most used words |
| Web view feels slow | A-05 misses its limits | Make that one screen native |
| Too much built before people try it | Phase 4 starts with no outside user | Show phase 2 to five learners first |
| Reviews pile up | Over 60 due a day for most testers | Lower new items, keep the cap |
| Exam details changed | jlpt.jp still offline | C-11 before the score report |
| Play review takes long | Few testers stay 14 days | Invite 15 to 20, start A-21 now |
| Free server sleeps | A week with no use | Daily check in B-07 |

## 17. Not in this plan

- **iPhone.** The same code can be wrapped later. It needs a Mac.
- **N4 and N3.** New content files. The engine does not change.
- **More Indian languages.** The Hindi tool can make them later by changing the language code and the voice.
- **Live AI chat, leagues, payments, the building town.** After launch, if testers ask.

## 18. Pages behind the rules

Read on 24 December 2026 through a text tool, some from stored copies of 22 and 23 December. Open them again before phase 7.

- [Play target level](https://support.google.com/googleplay/android-developer/answer/11926878?hl=en), [Play test rule](https://support.google.com/googleplay/android-developer/answer/14151465?hl=en), [Play account deletion](https://support.google.com/googleplay/android-developer/answer/13327111?hl=en), [Play size limits](https://support.google.com/googleplay/android-developer/answer/9859372)
- [Capacitor 9 changes](https://capacitorjs.com/docs/updating/9-0), [Capacitor storage](https://capacitorjs.com/docs/guides/storage)
- [Speech missing in Android's web view](https://issues.chromium.org/41172064), [Google sign-in blocked in web views](https://developers.googleblog.com/2021/06/upcoming-security-changes-to-googles-oauth-2.0-authorization-endpoint.html), [Supabase Google sign-in](https://supabase.com/docs/guides/auth/social-login/auth-google.md)
- [Claude Code settings](https://code.claude.com/docs/en/settings), [credit line settings explained](https://dev.classmethod.jp/en/articles/claude-code-attribution-setting/)
- [Sarvam languages](https://docs.sarvam.ai/api/getting-started/supported-languages), [Sarvam translation](https://docs.sarvam.ai/api/api-guides-tutorials/text-processing/translation.md), [Sarvam speech](https://docs.sarvam.ai/api/api-guides-tutorials/text-to-speech/overview)
- [Your ECC fork](https://github.com/nthapa000/ECC)
