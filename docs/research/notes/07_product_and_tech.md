# Product and engineering options for a playful Japanese N5 app (web first, mobile later)

Research date: 23 December 2026. Prices are in USD. Most page reads came from stored copies captured between 20 and 23 December 2026; older or undated copies are flagged where used. "Registry" means the npm or PyPI registry read directly on 23 December 2026. "Unverified" means background knowledge that was not checked against a page in this session. "Inference" sections are design judgement, not sourced fact.

One-screen decision summary (all inference, reasons below):

| Decision | Pick | Main reason |
| --- | --- | --- |
| Web to mobile | One React codebase: installable PWA first, then Capacitor 9 shell for the stores | Reuses the web lesson UI, canvas and audio; a maintained plugin already exposes ML Kit handwriting |
| Front end | React 19 + TypeScript + Vite 8, Tailwind 4, Motion, XState for the lesson flow only | Client-heavy, offline-first app; server rendering adds little |
| Local data | Dexie (IndexedDB) behind a small storage interface, plus an append-only event outbox | Free, simple, no sync vendor |
| Server | Supabase only (Postgres, auth, row-level security, a few functions) | Free tier covers a beta; Python stays offline for content |
| Hosting and audio | Cloudflare Workers static assets + R2 | Free static requests and free egress |
| Python | FastAPI/Python for the content pipeline and an admin review tool, not the learner-facing runtime | Uses the builder's strengths without a server to keep awake |
| Handwriting | Own stroke matcher on KanjiVG paths, using the hanzi-writer checks as the template | KanjiVG has kana and kanji; hanzi-writer's Japanese data has no kana |
| Scheduler | ts-fsrs, version pinned, raw review log kept forever | Algorithm versions change; logs let you recompute |
| AI | Offline batch generation, vocabulary checker, then human review | Published evidence shows prompting alone does not hold beginner level |

## 1. Web to mobile path: PWA, Capacitor, Expo, Flutter or separate apps?

### Takeaway
Build a PWA with Vite and React, then wrap the same build with Capacitor 9 for Google Play and the App Store. Expo is the right choice only if native feel matters more than shipping speed, because it means rewriting the lesson UI in React Native primitives.

### Cited Findings
**iOS PWA limits**
- Web push on iOS works only for sites installed to the Home Screen (since iOS 16.4). Declarative Web Push (18.4) drops the service worker need but still requires installation. [firt.dev iOS PWA notes, updated 13 Oct 2026](https://firt.dev/notes/pwa-ios/)
- iOS offers no install prompt event, no vibration, and no background sync, periodic sync or background fetch. App badging works for installed apps. [firt.dev](https://firt.dev/notes/pwa-ios/)
- Since iOS 26, any website added to the Home Screen opens as a web app by default. [firt.dev](https://firt.dev/notes/pwa-ios/)
- Storage quota since iOS 17: up to 60% of disk per origin in browser apps and Home Screen web apps, 15% per origin for other apps that embed web content. [WebKit blog, 10 Aug 2023](https://webkit.org/blog/14403/updates-to-storage-policy/)
- Origins are best-effort by default and can be evicted least-recently-used first. `persist()` is granted by heuristics, and being opened as a Home Screen web app is the example WebKit gives. [WebKit blog](https://webkit.org/blog/14403/updates-to-storage-policy/)
- With cross-site tracking prevention on, Safari deletes script-created data for an origin after seven days of browser use without a tap or click there. Server-set cookies are exempt. [MDN storage eviction source](https://raw.githubusercontent.com/mdn/content/main/files/en-us/web/api/storage_api/storage_quotas_and_eviction_criteria/index.md)

**Capacitor**
- Version 9 came out on 30 November 2026. It needs Node 24, Xcode 27.0, Android Studio 2026.1.4, iOS 16 and Android 8 (API 26). Version 8 is in maintenance until 30 May 2027. [Capacitor support policy](https://capacitorjs.com/docs/next/main/reference/support-policy)
- `@capacitor/core` is at 9.2.1 (22 Dec 2026) and majors have landed about once a year (Apr 2024, Jan 2025, Dec 2025, Nov 2026). [npm registry](https://registry.npmjs.org/@capacitor%2Fcore)
- `@capacitor-mlkit/digital-ink-recognition` 9.0.0 (14 Dec 2026) is an unofficial plugin for ML Kit handwriting. It leaves drawing to you: strokes captured from a web canvas with pointer events are passed to it. On iOS the supported install route is CocoaPods. [Plugin README](https://raw.githubusercontent.com/capawesome-team/capacitor-mlkit/main/packages/digital-ink-recognition/README.md)
- `@capacitor-community/sqlite` 9.0.0 and `@capacitor/push-notifications` 9.0.3 both already target version 9. [npm sqlite](https://registry.npmjs.org/@capacitor-community%2Fsqlite), [npm push](https://registry.npmjs.org/@capacitor%2Fpush-notifications)

**Expo and React Native**
- `expo` latest tag is 58.1.5 (22 Dec 2026). Majors were published on 20 May (56), 30 Jun (57), 29 Sep (58) and 9 Dec 2026 (59, listed but not the latest tag). [npm registry](https://registry.npmjs.org/expo)
- SDK 58 moves to React Native 0.88 and marks Expo Router's data loaders, server rendering and middleware as stable, with web async routes on by default. [Expo SDK 58 beta notes, Sept 2026](https://expo.dev/changelog/sdk-58-beta.md)
- `react-native` 0.89.1, `react-native-web` 0.22.0, `@shopify/react-native-skia` 2.14.0 are current. [npm react-native](https://registry.npmjs.org/react-native), [npm react-native-web](https://registry.npmjs.org/react-native-web), [npm skia](https://registry.npmjs.org/@shopify%2Freact-native-skia)

**Store fees and rules**
- Google Play registration is a one-time 25 USD payment. The owner must be 18 or older, may need to provide a government ID, and personal accounts must prove access to a real Android device. [Play Console registration help](https://support.google.com/googleplay/android-developer/answer/6112435?hl=en)
- The closed test rule is now 12 testers, not 20. It applies to personal accounts created after 13 November 2023: at least 12 people opted in continuously for at least 14 days, then an application form, with review usually taking up to seven days. A tester who leaves early does not count. [Play Console testing rule](https://support.google.com/googleplay/android-developer/answer/14151465?hl=en)
- Without a paid Apple membership, Xcode builds on your own device expire after 7 days and cover at most 3 devices, so real distribution needs the paid programme. [Apple membership comparison](https://developer.apple.com/support/compare-memberships/)

### Inferences
| Criterion (this app) | PWA only | PWA + Capacitor 9 | Expo / React Native | Flutter | Separate apps |
| --- | --- | --- | --- | --- | --- |
| Code reuse from web MVP | 100% | About 90 to 95% | Logic only; UI rewritten | None; Dart rewrite | None |
| Stroke canvas | Good (Canvas/SVG + pointer events) | Same code | Good with Skia; second implementation | Good | Best |
| Handwriting recognition | Own JS/ONNX | Own JS plus ML Kit plugin | ML Kit through native modules | ML Kit plugins | ML Kit direct |
| Audio and haptics | No vibration on iOS | Native haptics and audio plugins | Strong | Strong | Best |
| Offline reliability on iOS | Eviction risk if not installed | SQLite in app sandbox | SQLite | SQLite | Best |
| Push on iOS | Installed users only | Native push | Native push | Native push | Native push |
| Search and shareable web pages | Best | Best | Fair | Weak | Needs a web app anyway |
| Upgrade work | Low | About one major a year | Four majors between May and December 2026 | Not checked | Triple |
| Fit with builder's skills | React known | React known | React known, new primitives | New language | Too much for one person |

- Recommendation: PWA + Capacitor. Keep all browser and native differences behind five small interfaces from day one: storage, audio, haptics, notifications, handwriting.
- Do not depend on web push on iOS. Before the store build exists, use email or a calendar reminder, and show an "Add to Home Screen" coach mark after lesson 2 or 3, when there is progress to protect.
- Ask for an account (or a one-tap backup code) before day 7, because an iOS Safari user who skips a week can lose local progress.
- A Mac with Xcode 27 is required for iOS builds. A Linux-only developer needs a borrowed Mac or cloud macOS builds. Plan Android first.
- Switch to Expo only if a spike on a cheap Android phone (3 to 4 GB RAM) cannot hold smooth stroke drawing and card animation in the WebView.

### Gaps
- Apple Developer Program fee: the commonly stated 99 USD per year is unverified here. The enrolment page failed to load, and the comparison page does not state the fee.
- Apple's App Review guideline on minimum functionality (4.2) is a known risk for thin web wrappers (unverified here). Mitigation: native haptics, offline lessons, native push, handwriting.
- Whether the seven-day Safari deletion applies to installed Home Screen apps was not confirmed.
- Flutter's current version and web support were not checked. Cloud macOS build prices were not checked.

## 2. Stack, current versions and free tiers

### Takeaway
React 19 + Vite 8 + Tailwind 4 + Motion + XState + Dexie, with Supabase for accounts and sync and Cloudflare for hosting and audio, costs nothing per month at beta size. The first forced costs are likely to be Supabase Pro at 25 USD per month and the store fees.

### Cited Findings
**Package versions (all read from the registry on 23 Dec 2026)**

| Package | Version | Published | Licence | Note |
| --- | --- | --- | --- | --- |
| [next](https://registry.npmjs.org/next) | 16.5.3 | 17 Dec 2026 | MIT | |
| [vite](https://registry.npmjs.org/vite) | 8.4.5 | 21 Dec 2026 | MIT | |
| [react](https://registry.npmjs.org/react) | 19.3.1 | 14 Oct 2026 | MIT | |
| [@tanstack/react-start](https://registry.npmjs.org/@tanstack%2Freact-start) | 1.170.2 | 23 Dec 2026 | MIT | 1.x stable |
| [@tanstack/react-db](https://registry.npmjs.org/@tanstack%2Freact-db) | 1.0.0-rc.1.10 | 16 Dec 2026 | MIT | Still a release candidate |
| [tailwindcss](https://registry.npmjs.org/tailwindcss) | 4.3.5 | 6 Nov 2026 | MIT | |
| [motion](https://registry.npmjs.org/motion) | 15.0.3 | 15 Dec 2026 | MIT | |
| [gsap](https://registry.npmjs.org/gsap) | 3.15.1 | 4 Nov 2026 | Custom "no charge" licence | Free of charge, not an open source licence |
| [@rive-app/react-canvas](https://registry.npmjs.org/@rive-app%2Freact-canvas) | 4.45.0 | 18 Dec 2026 | MIT (runtime) | |
| [lottie-react](https://registry.npmjs.org/lottie-react) | 3.1.2 | 7 Sep 2026 | MIT | |
| [xstate](https://registry.npmjs.org/xstate) | 5.33.5 | 6 Dec 2026 | MIT | |
| [howler](https://registry.npmjs.org/howler) | 2.2.4 | 19 Sep 2023 | MIT | No release in over 3 years |
| [dexie](https://registry.npmjs.org/dexie) | 4.4.7 | 19 Oct 2026 | Apache-2.0 | |
| [@sqlite.org/sqlite-wasm](https://registry.npmjs.org/@sqlite.org%2Fsqlite-wasm) | 3.55.0-build1 | 9 Dec 2026 | Apache-2.0 | |
| [vite-plugin-pwa](https://registry.npmjs.org/vite-plugin-pwa) | 2.0.0 | 3 Oct 2026 | MIT | |
| [ts-fsrs](https://registry.npmjs.org/ts-fsrs) | 6.0.1 | 22 Nov 2026 | MIT | |
| [wanakana](https://registry.npmjs.org/wanakana) | 5.3.1 | 20 Nov 2023 | MIT | Stable, quiet |
| [hanzi-writer](https://registry.npmjs.org/hanzi-writer) | 3.7.3 | 17 Sep 2025 | MIT | |
| [kuromoji](https://registry.npmjs.org/kuromoji) | 0.1.2 | 19 Mar 2018 | Apache-2.0 | Old; avoid in the browser |
| [onnxruntime-web](https://registry.npmjs.org/onnxruntime-web) | 1.31.1 | 26 Oct 2026 | MIT | Active |
| [@tensorflow/tfjs](https://registry.npmjs.org/@tensorflow%2Ftfjs) | 4.22.0 | 21 Oct 2024 | Apache-2.0 | No release in over 2 years |
| [phaser](https://registry.npmjs.org/phaser) / [pixi.js](https://registry.npmjs.org/pixi.js) | 4.3.0 / 8.24.0 | Dec 2026 | MIT | For later town or arcade scenes |
| [fastapi](https://pypi.org/pypi/fastapi/json) | 0.168.4 | 21 Dec 2026 | MIT | |
| [django](https://pypi.org/pypi/django/json) | 6.1.4 | 2 Dec 2026 | BSD-3-Clause | |
| [sudachipy](https://pypi.org/pypi/sudachipy/json) / [fugashi](https://pypi.org/pypi/fugashi/json) | 0.7.0 / 1.5.2 | Sep 2026 / Oct 2025 | Apache-2.0 / MIT and BSD | Japanese tokenisers for the pipeline |
| [fsrs (Python)](https://pypi.org/pypi/fsrs/json) | 6.3.4 | 29 Nov 2026 | MIT | |

**Hosting and backend free tiers**

| Service | Free tier | Catch | First paid step |
| --- | --- | --- | --- |
| [Supabase](https://supabase.com/pricing.md) | 500 MB database, 50,000 monthly users, 1 GB files, 5 GB egress plus 5 GB cached, 500,000 edge calls, 200 realtime connections, 2 projects | Pauses after 1 week without activity | Pro from 25 per month: 8 GB disk, 100,000 users, 250 GB egress, no pausing |
| [Cloudflare Workers](https://developers.cloudflare.com/workers/platform/pricing/index.md) (page dated 21 Dec 2026) | 100,000 requests a day, 10 ms CPU per call, unlimited static asset requests, D1 5 GB with 5M rows read and 100k written a day | 10 ms CPU is tight for real work | 5 per month minimum |
| [Cloudflare R2](https://raw.githubusercontent.com/cloudflare/cloudflare-docs/production/src/content/docs/r2/pricing.mdx) | 10 GB stored, 1M write-type and 10M read-type operations a month, free egress | Storage price rises from 0.015 to 0.0185 per GB-month: 1 Jan 2027 for new subscriptions, 15 Mar 2027 for existing ones | Pay as you go |
| [Cloudflare Pages](https://raw.githubusercontent.com/cloudflare/cloudflare-docs/production/src/content/docs/pages/platform/limits.mdx) | 500 builds a month, 20,000 files per site, 25 MiB per file | Put audio in R2, not in the site | Pro plan |
| [Vercel Hobby](https://vercel.com/docs/plans/hobby.md) (updated 12 Nov 2026) | 100 GB transfer, 1M CDN requests, 1M function calls, 4 CPU hours, 5,000 image transformations | Exceeding a limit usually means waiting 30 days; no team collaboration | 20 per developer seat per month |
| [Neon](https://neon.com/pricing) | 100 projects, 100 compute hours and 1 GB per project, 5 GB egress, auth to 60,000 users | Always sleeps after 5 idle minutes | Usage-based: 0.106 per compute hour, 0.35 per GB-month |
| [Convex](https://www.convex.dev/pricing) | 1M function calls, 0.5 GB database, 1 GB egress, 1 GB files, up to 6 developers | Hard caps on Free; proprietary programming model | Starter pay as you go, or 25 per developer per month |
| [Firebase Spark](https://firebase.google.com/pricing) | 1 GiB Firestore, 50k reads and 20k writes a day, 50k users, 10 GB hosting at 360 MB a day, free push messaging | No Cloud Storage and no Cloud Functions on the free plan | Blaze pay as you go |
| [PowerSync](https://www.powersync.com/pricing) | 2 GB synced a month, 500 MB hosted, 50 peak clients | Deactivates after 1 idle week | Pro from 49 per month |
| [PostHog](https://posthog.com/pricing) | 1M events, 5,000 replays, 1M flag and experiment requests, 1,500 survey responses, 100k exceptions a month | 1 year retention | 0.00005 per event after that |

### Inferences
- Vite over Next.js: the lesson player is an authenticated, offline, animation-heavy client app. Next.js would need static export to live inside Capacitor, which discards most of its server features. If search traffic matters, add a small static site (for example Astro 7) for grammar and kana pages that share the same content JSON.
- TanStack Start is a reasonable alternative, but TanStack Router alone inside Vite gives typed routes without a server.
- Animation: Motion for 90% of UI feedback; one Rive mascot with a few states later; Lottie only for bought or free one-off effects; skip GSAP unless a timeline needs it.
- Use XState for one thing only: the lesson session (load, prompt, answer, check, feedback, requeue, summary, resume). Everything else is ordinary component state.
- Audio: Howler works but is dormant. A thin Web Audio wrapper (preload, play, slow playback, stop others) is small enough to own and avoids iOS unlock surprises being hidden in a library.
- FastAPI vs serverless vs Supabase only: Supabase only for the learner app. Browser talks to Postgres through row-level security; trusted operations (XP award, league settlement, account deletion) are database functions or edge functions. Add FastAPI at runtime only if live AI roleplay ships.
- Storage arithmetic (own estimate): 100 review events per active day at about 200 bytes is 20 KB. 500 MB holds about 25,000 user-days before indexes, or roughly 800 daily users for one month. So keep full raw events on device, upload compact batches, store card state and daily totals in Postgres, and archive older batches to R2.
- Audio arithmetic (own estimate): 800 words at 1.2 s plus 1,000 sentences at 4 s in 48 kbps MP3 is about 30 MB per voice, far inside 10 GB.
- The one-week Supabase pause matters during quiet development weeks. A scheduled daily health query from a CI job is a possible workaround; confirm it is acceptable under the terms.

Expected cost by stage: beta 0 per month plus a domain; Android launch adds 25 once; iOS launch adds the yearly Apple fee; growth adds Supabase Pro 25 and Workers 5 per month.

### Gaps
- Vercel Hobby is widely described as non-commercial only; the plan page read here did not state it, and the fair use page was not opened. Treat as unverified but likely.
- GSAP licence text and Rive editor pricing or export limits were not read. ElectricSQL cloud pricing was not checked.
- Free container hosting for FastAPI was not compared.

## 3. Architecture

### Takeaway
Treat content as versioned, validated data and learner activity as an append-only event log. Everything else (exercise engine, FSRS state, XP, streaks, sync) can be computed from those two.

### Cited Findings
- `ts-fsrs` 6 defaults to the FSRS-7 model, supports models 3 to 7, needs Node 24 or later, and treats library and model versions separately. A separate package trains parameters from review logs. [ts-fsrs README](https://raw.githubusercontent.com/open-spaced-repetition/ts-fsrs/main/README.md)
- On about 727 million reviews from 10,000 Anki users, FSRS-7 scored log loss 0.3401 when fitted per user, 0.3620 with default parameters, against 0.3460 for FSRS-6. Lower is better. A simple moving average scored 0.3369 but with weaker ranking ability (AUC 0.700 against 0.717). [SRS benchmark](https://raw.githubusercontent.com/open-spaced-repetition/srs-benchmark/main/README.md)
- Free experiment and flag tooling is available through PostHog at 1M requests a month. [PostHog pricing](https://posthog.com/pricing)

### Inferences
**Content as data**
- Store content in Git as JSON (or YAML compiled to JSON), one file per entity: `kana`, `vocab`, `kanji`, `grammar_point`, `sentence`, `dialogue`, `audio`, `image`, `unit`, `lesson`, `exercise`. Use MDX only for long grammar notes.
- Every entity carries: stable id, level (`N5`, later `N4`, `N3`), version, status (draft, reviewed, published), source, licence, reviewer. Adding N4 is then new rows, not new code.
- Sentences store tokens, not only text: surface, reading, dictionary form, vocab id, grammar ids. This single choice powers furigana, tap-to-look-up, particle puzzles, level checking and answer checking, and removes the need for a tokeniser in the browser.
- Pipeline: author or generate, tokenise with SudachiPy, validate, human review in a small admin page, build audio, publish an immutable versioned bundle per unit to R2 with a manifest and hashes.
- Validators that fail the build: unknown token for this unit; furigana that does not match the token reading; missing audio; a distractor that is also correct; duplicate options; missing licence or attribution; exercise that references an unpublished item.

**Exercise engine**
- Each exercise is `{type, prompt, target_items[], skill, accepted[], distractors[], hints, media}`. Around 12 renderers cover all N5 content: choose meaning, choose reading, hear and choose, match pairs, tile order (star-question style), particle slot, conjugate, type kana, trace stroke, minimal-pair listening, dialogue reply, short reading or notice question.
- The engine returns one uniform result: correct, partially correct, error class, latency, hint used. New game skins (boss, konbini, train) reuse the same exercises.

**Learner model**
- One FSRS card per item and skill, not per item: for example `駅 / recognise`, `駅 / listen`, `駅 / read aloud form`, `駅 / write`. Unlock later skills only after recognition is stable, otherwise the daily load multiplies by four.
- Grade automatically from correctness, hint use and time. Avoid asking beginners to choose among four buttons.
- Grammar points get cards too, but each review draws a fresh sentence so the learner cannot memorise one answer.
- The benchmark gap between good schedulers is small, so spend effort on content and daily load caps. Start with default parameters and fit per user only after several hundred reviews.

**Event log, sync and conflicts**
- Client writes immutable events with client-generated sortable ids: `review`, `lesson_completed`, `item_introduced`, `setting_changed`, `purchase`, with UTC time, IANA zone, local date, content version and app version.
- Sync is an outbox: push unseen events in batches, server ignores duplicate ids, then pull events after the last cursor.
- Two devices offline: merge is a set union, then replay reviews in time order to rebuild card state. No review is lost. Settings use last write wins per field. Unlocks only ever grow.
- Snapshot card state after every sync so a new device does not replay from zero.

**Streaks across time zones**
- Decide by the learner's local date saved on the event, with a day boundary at 03:00 or 04:00 local time to forgive late sessions.
- A day counts after one short lesson or one review set. Keep the daily goal separate (evidence in section 7).
- Server accepts an event's local date only if it is plausible for its UTC time (within the world's offset range) and the zone does not jump repeatedly. Flying east or west must never break a streak: if a zone change removes a local day, bridge it automatically.
- Late sync may repair a streak up to 7 days back.

**Leaderboard integrity**
- Never accept XP from the client. Server derives XP from accepted events, with a ceiling per minute, reduced XP for repeating an easy lesson, and rejection of impossible latencies.
- Leagues are small, weekly and opt-in, matched by recent activity. Ship them last.

**Analytics, tests, caching**
- PostHog for product events; the learning log stays in your own database. Send no answer text or email to analytics.
- Cache: app shell precached; unit bundles cached on demand with "download next unit" by default; audio cached by hash; content is immutable, so updates change the manifest only.
- Test plan: unit tests for answer checker, streak and merge logic (property tests with shuffled event order), content validators in CI, a few Playwright flows (first lesson, offline lesson, resume after kill).

### Gaps
- No public study was found or searched for on the best FSRS setup per skill for Japanese; the per-skill design is judgement.

## 4. Stroke and handwriting input

### Takeaway
For teaching, compare the learner's stroke with the known target stroke; no machine learning is needed. Free recognition ("which character is this?") is a separate, later feature.

### Cited Findings
- hanzi-writer checks each stroke in sequence using: average distance to the target (limit 350), start and end points (limit 250), direction by cosine similarity, a discrete Frechet distance on normalised curves (limit 0.4) tried at five small rotations, and a minimum length ratio (0.35). All scale with one leniency setting. [strokeMatches.ts](https://raw.githubusercontent.com/chanind/hanzi-writer/master/src/strokeMatches.ts), [geometry.ts](https://raw.githubusercontent.com/chanind/hanzi-writer/master/src/geometry.ts)
- It also detects backwards strokes, and tightens leniency when the drawing fits a later stroke better, which catches wrong stroke order. [strokeMatches.ts](https://raw.githubusercontent.com/chanind/hanzi-writer/master/src/strokeMatches.ts)
- Coverage test run for these notes on 23 Dec 2026: of 80 commonly listed N5 kanji, `hanzi-writer-data-jp` has 80 and KanjiVG has 80. Of 97 kana samples (all basic hiragana and katakana, plus が ぱ ゃ っ ー), `hanzi-writer-data-jp` has 0 and KanjiVG has 97. [hanzi-writer-data-jp](https://raw.githubusercontent.com/chanind/hanzi-writer-data-jp/master/README.md), [KanjiVG](https://raw.githubusercontent.com/KanjiVG/kanjivg/master/README.md)
- The Japanese data set calls itself experimental, lacks radicals, and has sharp edges where strokes cross. Licences: Arphic Public License and LGPL. [README](https://raw.githubusercontent.com/chanind/hanzi-writer-data-jp/master/README.md)
- KanjiVG is CC BY-SA 3.0: credit it with a link, and share altered versions of the data under the same or a similar licence. [KanjiVG file header](https://raw.githubusercontent.com/KanjiVG/kanjivg/master/kanji/03042.svg)
- ML Kit Digital Ink covers Android and iOS only, runs offline and downloads language packs on demand, with 300+ languages. The page does not name Japanese in the text read. [Google ML Kit, page dated 10 Jul 2024](https://developers.google.com/ml-kit/vision/digital-ink-recognition)
- KanjiCanvas is an MIT-licensed, browser-only recogniser that ignores stroke order and count. [KanjiCanvas README](https://raw.githubusercontent.com/asdfjkl/kanjicanvas/master/README.md)
- DaKanji v2 is a small neural network for single kanji and kana with ONNX export; its int8 ONNX build is 2.23 MB and the author reports 0.14 ms per character on CPU. [DaKanji README](https://raw.githubusercontent.com/CaptainDario/DaKanji-Single-Kanji-Recognition/master/README.md)
- handwriting.js calls Google's IME handwriting service without an official public API, and accepts Japanese. [handwriting.js README](https://raw.githubusercontent.com/ChenYuHo/handwriting.js/master/README.md)

### Inferences
| Approach | Use for | Web | Verdict |
| --- | --- | --- | --- |
| KanjiVG centre lines + own matcher | Tracing and recall writing of kana and kanji | Yes, offline | Build this for the MVP |
| hanzi-writer as is | Kanji only, quick demo | Yes | Good spike; cannot do kana with the Japanese data |
| Dynamic time warping instead of Frechet | Softer match for shaky input | Yes | Try only if testers complain; averages errors where Frechet punishes the worst point |
| KanjiCanvas or DaKanji ONNX | "Draw to search", free writing challenge | Yes, offline | Phase 2 or later |
| ML Kit | Same, in the store apps | No | Through the Capacitor plugin |
| Unofficial Google endpoint | Nothing in production | Yes | Avoid: no contract, can vanish, sends drawings to Google |

- Matcher outline: scale input to KanjiVG's 109-unit box, resample both curves to about 32 points, then test start point, direction, shape, length. Give specific feedback ("starts too low", "drawn right to left", "this is stroke 3") rather than only wrong.
- Difficulty ladder: watch, trace, trace with fading guide, write from memory, write inside a word.
- Use pointer events with coalesced points, `touch-action: none` on the canvas only, and palm rejection by ignoring large secondary touches. Render on canvas, keep the guide in SVG.
- Provide a skip for users who cannot draw: writing is not tested in the JLPT multiple-choice format, so it should never gate progress.
- Prefer onnxruntime-web over TensorFlow.js because of release activity (section 2).
- Show credits for KanjiVG in the app and publish your altered stroke JSON under CC BY-SA. Keep it in its own repository or folder so the licence boundary is clear.

### Gaps
- Licence of DaKanji code and weights, and licences of the ETL Character Database and Kuzushiji data, were not checked. ETL in particular may restrict commercial use (unverified).
- Japanese support in ML Kit is expected from its language list but was not opened.

## 5. Answer checking for typed Japanese

### Takeaway
Normalise aggressively for spelling variants, but never be fuzzy on the thing being tested (particle, tense, long vowel, small っ).

### Cited Findings
- WanaKana detects and converts between hiragana, katakana and romaji, can turn an input box into a kana typing field, strips okurigana, and allows custom mappings. [WanaKana README](https://raw.githubusercontent.com/WaniKani/WanaKana/master/README.md)

### Inferences
Order of checks:
1. Unicode NFKC (fixes half-width kana and full-width letters), trim, remove spaces and Japanese punctuation.
2. If the input is romaji, convert to kana. Accept Hepburn and common variants: `si/shi`, `tu/tsu`, `hu/fu`, `zi/ji`, `nn` and `n'`, `ou/oo/ō`.
3. Particle spelling: accept `wa` for は, `o` for を, `e` for へ only when that token is a particle and the exercise is not about spelling it.
4. Compare with the accepted set: kanji form, kana form, mixed form. Store variants per sentence as slots, for example [私は|わたしは|(empty)] + [日本語を] + [勉強します|勉強する when politeness is not tested].
5. Fold katakana into hiragana only when script is not the target. コーヒー written as こーひー gets "right word, wrong script", not a plain pass.
6. If not equal, classify the error by comparing tokens: wrong particle, wrong tense, wrong politeness, missing long vowel, missing っ, dakuten error, word order, unknown word. Show the class. This feeds "explain my mistake" with no AI cost.

- Fuzzy matching: allow one edit for English answers of five or more letters if the result is not another known word. For Japanese, show "almost" with the exact difference, count it as incorrect for scheduling when the target item is affected.
- Accept both 私は学生です and 学生です where the topic is droppable. Let users report "my answer should be accepted" and log it; this queue is the best source of missing variants.
- Input handling: ignore Enter while an IME composition is active, check only after composition ends, and set `lang="ja"` on the field. Offer a kana keyboard or word tiles for learners without a Japanese keyboard.

### Gaps
- WanaKana's handling of each romaji variant above was not executed, so write tests for all of them. Its default mapping may treat `ou` and `oo` differently from what learners mean.

## 6. AI features and cost control

### Takeaway
Use AI offline to draft content that a fluent human approves, and use rules rather than a live model for most feedback. The published evidence says beginner-level control and naturalness both fail often enough to require checks.

### Cited Findings
**Quality risks**
- In a study of example sentences for learners of Japanese, sentences retrieved from a corpus were preferred over generated ones. Raters rejected 8% of retrieved sentences, 13% from LLM-jp and 16% from GPT-3.5; the wrong word sense appeared in about 2% of retrieved and 13% of generated ones. [arXiv 2506.03580](https://arxiv.org/html/2506.03580v1)
- Problems seen in generated text included near-duplicate sentences, a missing target word, incoherence, stray characters or English words, and phrasing raters found uncommon. The rater pool was small with low agreement, and the models are older. [arXiv 2506.03580](https://arxiv.org/html/2506.03580v1)
- The same study's JLPT difficulty classifier reached 84% on its own validation data but only 38% on official exam sentences. [arXiv 2506.03580](https://arxiv.org/html/2506.03580v1)
- For beginner conversation in Japanese, prompting alone gave text that learners understood 39.4% of the time; steering the decoder with a difficulty classifier raised this to 83.3%. Prompted models also drifted back to harder language over several turns. Only 6 people took part. [arXiv 2506.04072](https://arxiv.org/html/2506.04072v2) (copy from 27 Sep 2026; first part of the paper read)
- The share of tokens above the learner's level (Token Miss Rate) tracked human judgement at 0.78, much better than a standard readability score. [arXiv 2506.04072](https://arxiv.org/html/2506.04072v2)

**Local models**
- GPT-OSS-Swallow (Institute of Science Tokyo group, v0.1 on 20 Feb 2026, 4-bit MXFP4 builds on 28 May 2026) comes in 20B and 120B sizes under Apache 2.0. Its authors report Japanese averages of 0.606 and 0.642, each the best among open models at or below that size at release. [Swallow project](https://swallow-llm.github.io/gptoss-swallow.en)
- On the group's leaderboard, plain gpt-oss-120b (Apache 2.0) ranked third among open models, behind two much larger Qwen3-235B variants. [Swallow leaderboard v2](https://swallow-llm.github.io/swallow-leaderboard-v2.en.html) (undated copy)

### Inferences
**Generation pipeline **
1. Give the model a target item, an allowed word list for that unit, one grammar pattern and a scene.
2. Generate 8 to 10 candidates per target.
3. Tokenise with SudachiPy; reject anything containing a word or grammar tag outside the list. This is the Token Miss Rate idea with a limit of zero, plus at most one glossed new word.
4. Deduplicate; run a second model as a naturalness and ambiguity critic; keep the top two.
5. Human review with keyboard shortcuts: approve, edit, reject with a reason. Track the rejection rate per model and prompt.
6. Prefer real corpus sentences first (licence permitting) and generate only for gaps.

- Do not trust an automatic "this is N5" label; the 38% result is the reason. Use word and grammar lists.
- The builder is a complete beginner in Japanese (from stored memory, file /areas/jlpt-n3.md), so they cannot be the final reviewer. Budget for a native or N2+ reviewer; this is the most important non-code dependency in the project.
- Model choice: start with GPT-OSS-Swallow 120B MXFP4 on the 96 GB card and the 20B on the 46 GB card as critic. Memory fit is expected but unverified. Benchmarks above measure general Japanese tasks, not natural beginner sentences, so run a blind test of 50 targets per model with the reviewer before committing. Check for newer models at that time.

**Learner-facing AI**
| Feature | Cheapest safe version | Later |
| --- | --- | --- |
| Explain my mistake | Rule-based error classes with 40 to 60 reviewed templates | For unmatched errors, call a model once, cache by exercise and wrong answer, queue for review |
| Roleplay | Branching dialogues written and reviewed offline, with typed or tile replies | Live chat behind a flag: daily cap per user, allowed-word check on every reply with one retry, then fall back to a scripted line |
| Pronunciation | Record and compare by ear | Speech recognition check of target words |
| Mnemonic images | Batch-generate in one fixed style, no text in the image, human pick | Community mnemonics |

- Cost control for live AI: hard monthly budget with automatic shut-off, per-user daily quota, short context, caching, and a clear label that replies are machine made.

### Gaps
- Current API prices for hosted models were not collected, so no per-conversation cost is given.
- Qwen3-Swallow, Gemma and other late 2026 models were seen in search results but not compared. No source tested 2026 models on N5 sentence naturalness.
- Image model licences were not checked. Text-to-speech options belong to the content research file.

## 7. Gamification design

### Takeaway
Small, well-chosen loops have measured effects, but most are single-digit. Copy the cheap proven parts (easy streak rule, milestone celebration, freeze), skip punishment mechanics, and invest creativity in a Japan-themed world that makes review itself the game.

### Cited Findings
All results below are self-reported by Duolingo or a former executive, at Duolingo's scale.
- Letting one lesson extend the streak, instead of meeting the daily goal, raised day 14 retention by 3.3% and daily active learners by 1% (relative). Learners on a streak rose 10.5% in 20 days. Fewer people hit the daily goal. [Duolingo blog, 19 Nov 2020](https://blog.duolingo.com/improving-the-streak)
- Streak milestone animations raised the chance that a new learner was still active 7 days later by 1.7%. Allowing two freezes at once raised daily active learners by 0.38%. [Duolingo blog, 31 Jan 2022](https://blog.duolingo.com/how-duolingo-streak-builds-habit)
- People who reach a 7-day streak are 3.6 times more likely to finish a course. [Duolingo blog](https://blog.duolingo.com/how-duolingo-streak-builds-habit) (correlation: motivated people keep streaks)
- Leagues raised total learning time by 17% and tripled the number of very heavy users. [Jorge Mazal in Lenny's Newsletter, 28 Feb 2023](https://www.lennysnewsletter.com/p/how-duolingo-reignited-user-growth)
- Two ideas failed: a limited-moves counter borrowed from puzzle games changed nothing, and a referral scheme added only 3% new users. [Same article](https://www.lennysnewsletter.com/p/how-duolingo-reignited-user-growth)

### Inferences
**Core systems**
| System | Design | Ethical guard |
| --- | --- | --- |
| XP | Based on effort and difficulty; due reviews pay more than replaying easy lessons | No timed double-XP pressure |
| Streak | One lesson or review set counts; 2 free freezes refill weekly; weekly view ("5 of 7 days") shown beside it | Never sell repair; no guilt messages; pause mode for exams and holidays |
| Hearts | None. Wrong items return later in the session; "perfect" gives a small bonus | Mistakes never block study |
| Energy | None | Suggest a stop after a healthy load: "You are done for today" |
| Quests | 3 a day: one review, one new, one skill the learner avoids | One free swap |
| Collectibles | Prefecture stamps, dishes, station bells, seasonal cards tied to learned words | No random paid boxes |
| Town or room | Items unlocked by retained knowledge, not play time | Nothing decays when you are away |
| Boss battle | End-of-unit mixed test with JLPT-style questions | Retry free, shows weak points |
| Story quests | Short scenes using only unlocked words | |
| Leagues | Opt-in, late, small groups | Off by default for minors or not offered |
| Co-op | Two to four friends fill one shared bar per week | Any contribution helps; no blame display |

**Ten original concepts** (S is about a week or less, M is 2 to 3 weeks, L is a month or more for one developer, once the exercise engine exists)

| # | Concept | Learning goal | Mechanic | Effort |
| --- | --- | --- | --- | --- |
| 1 | Konbini night shift | Counters, prices, polite set phrases | Customers ask by voice for "おにぎりをふたつ"; pick items and quantity, then say the total. Sound-change counters (いっぽん, さんぼん, ろっぽん) appear as rush hour | M |
| 2 | Particle switchyard | は が を に で へ と も の から まで | A train carries a noun and verb; set the switch to the correct particle track. A wrong switch plays a short scene of what the sentence now means | S |
| 3 | 47-stop rail journey | Whole course map and retention | Each lesson earns a ticket; each prefecture has a dish, sight and word pack. The next line opens when enough old cards are still remembered | M |
| 4 | Ekiben builder | Word order, adjective and noun phrases | Fill a lunch box with word tiles in the right compartments, matching the JLPT sentence-order question. Tap to place as well as drag | S |
| 5 | Kana dojo | Kana reading speed and stroke order | Write with a "brush"; clean strokes split bamboo. Look-alike duels: シ/ツ, ソ/ン, ぬ/め, る/ろ, さ/ち | S to M |
| 6 | Izakaya memory | Listening, food words, て-form requests | Remember a table's spoken order without text, then serve. Later guests change the order or ask for the bill | M |
| 7 | Lost phone detective | Reading notices, times, dates, existence verbs | Read tiny messages, signs and timetables to locate an owner; each clue is an N5 reading item | M |
| 8 | Te-form workshop | Verb groups and conjugation | Verbs enter a machine; choose the group, then the rule. A faulty product returns for repair as a future review | S |
| 9 | Neighbourhood town | Spaced review as play | Each building is a topic cluster; residents ask for help when cards are due. Buildings gain detail with long-term recall and never fall into ruin | L |
| 10 | Matsuri relay | Co-op motivation, mixed review | A small team lights lanterns through the week by clearing due cards; Sunday is a shared festival scene | M |

- Build order: 2, 4 and 8 in the MVP or right after (they are skins on standard exercises); 3 as the main map; 1 and 5 as signature features; 9 and 10 after retention data exists.
- Difference from Duolingo that can be stated in one line: "Review builds your town, mistakes never lock you out, and every sentence is checked."

### Gaps
- Independent, controlled evidence for each mechanic was not searched here; see the learning science notes. No public data was found on hearts or energy effects on learning.

## 8. UI, accessibility and Japanese typography

### Takeaway
One task per screen, one big action at the bottom, 44 px targets, no drag-only interactions, and `lang="ja"` everywhere Japanese text appears.

### Cited Findings
- WCAG 2.2 sets 24 by 24 CSS px as the minimum target (with spacing exceptions) and 44 by 44 for the enhanced level. [W3C, target size](https://raw.githubusercontent.com/w3c/wcag/main/understanding/22/target-size-minimum.html)
- Any drag action needs a simple tap or click alternative. [W3C, dragging movements](https://raw.githubusercontent.com/w3c/wcag/main/understanding/22/dragging-movements.html)
- HTML has `ruby`, `rt` for the reading, and `rp` for fallback brackets. [MDN ruby](https://raw.githubusercontent.com/mdn/content/main/files/en-us/web/html/reference/elements/ruby/index.md)
- Noto's Japanese fonts are on Google Fonts under the "Japanese" naming, separate from the Chinese and Korean cuts. [noto-cjk README](https://raw.githubusercontent.com/googlefonts/noto-cjk/main/README.md)

### Inferences
**Lesson screen pattern**
- Top: progress bar and close. Middle: prompt with a large audio button and slow playback. Lower half: answers in the thumb zone. Bottom: fixed Check, which turns into Continue with a feedback sheet that explains why.
- Feedback uses colour plus icon plus text plus sound (blue/orange works better than green/red for common colour blindness). Never auto-advance after an error.
- Session length of 3 to 5 minutes, resume exactly where stopped, haptic tick on native.
- Keyboard: 1 to 4 for options, Enter to check, Space to replay.

**Accessibility**
- Honour `prefers-reduced-motion` and add an in-app switch. Provide "can't listen now" and "can't speak now" modes that swap the exercise rather than fail it.
- Dyslexia: adjustable text size and spacing, no justified text, sans-serif option, no time pressure by default.
- Screen readers: `ruby` can be read twice (word then reading). Test with VoiceOver and TalkBack; a safe pattern is one accessible label with the kana reading and the visual ruby hidden from assistive technology.
- Announce correct or incorrect through a live region. Stroke tasks need an equivalent alternative such as ordering the strokes from a list, or a skip.

**Japanese text**
- Han unification: characters such as 直, 骨, 誤, 海 can render in Chinese shapes if language is missing. Set `lang="ja"` on each Japanese span, not only on the page, and load a Japanese font.
- Fonts: Noto Sans JP for interface text; a textbook-style face such as Klee One for characters being learned, because printed and handwritten shapes of き, さ, り, そ, ふ, 令 differ. Show both shapes once, on purpose.
- Japanese fonts are large. Self-host a subset built from the characters actually used in published N5 content; rebuild the subset in the content pipeline.
- Line height about 1.8 to 2.0 for text with furigana, at least 18 to 20 px body Japanese and 28 px or more for study items. Avoid italics and heavy weights on kanji.
- Furigana modes: always, only for unlearned kanji (default, driven by the learner model), tap to reveal, off. Reserve the space so toggling does not move the layout.
- Add spaces between words in the first units, then remove them.
- Romaji: only in the kana units, then off by default.
- Dark mode: off-white on dark grey, thinner weight for kanji, and check stroke colours separately.

### Gaps
- Ruby behaviour in current screen readers, font licences and exact font sizes were not verified against sources. Font size and line height figures are practice-based judgement.

## 9. Metrics and instrumentation

### Takeaway
Public education retention figures conflict widely, so use them as a rough range and track your own weekly cohorts. Learning metrics should decide what ships, not only retention.

### Cited Findings
| Source | Day 1 | Day 7 | Day 30 | Quality note |
| --- | --- | --- | --- | --- |
| Education apps, OneSignal 2024, quoted by [Stream, updated 23 Oct 2026](https://getstream.io/blog/app-retention-guide) | 27.5% | 17.76% | 8.02% | Secondary; no platform split or definition |
| Education apps, [Business of Apps](https://www.businessofapps.com/?p=98187) | not given | not given | 2% | No year, platform or source shown |
| All apps median, [UXCam, updated 30 Oct 2026](https://uxcam.com/blog/mobile-app-retention-benchmarks.md) | 25% | 8% | 4% | Compiled from several vendors |

### Inferences
- The two education day 30 figures differ by four times, so neither should be a target. Suggested own gates for a small invited beta: day 1 at 35%, day 7 at 18%, day 30 at 8%. Friends-and-family cohorts will look better than strangers.
- Activation event: finishes the first lesson and correctly recalls 5 kana the next day. Time to first correct answer should be under 60 seconds, before any sign-up.
- North star: learners with 3 or more study days this week. Pair it with items retained per learner.
- Learning metrics: true retention (correct on cards due after 1 day or more, split by skill), calibration (predicted recall against actual), lesson accuracy by exercise type, leech rate, mock test score by section, and days to finish each unit.
- Guardrails: daily minutes for the top 1%, share of streaks kept only by freezes, reports per 1,000 exercises, crash-free sessions.
- Events from day one: `app_open`, `onboarding_step`, `lesson_start`, `exercise_shown`, `answer_submitted` (type, item, skill, correct, error class, latency, hint, content version), `lesson_complete`, `lesson_abandon`, `review_session`, `streak_changed`, `audio_failed`, `sync_failed`, `content_reported`, `install_prompt`, `notification_opened`. Put user-level answers in your database and only aggregate properties in PostHog.
- A/B tests need scale. Detecting a rise in day 7 retention from 18% to 21% with 80% power needs about 2,800 new users per group (own calculation, rule of thumb 16p(1-p)/d²). Until then, use usability sessions, funnel drop-offs and content error rates.

### Gaps
- No primary report with education day 1, 7 and 30 by platform for 2026 was opened. AppsFlyer and Adjust reports are candidates.

## 10. Privacy and legal basics

### Takeaway
India's main duties, including those for children's data, are due on 13 May 2027, close to a likely public launch. Simplest path: launch for adults (18+), collect almost nothing, and allow guest use without an account.

### Cited Findings
- The DPDP Rules are being phased in. Definitions and Board provisions have applied since 13 Nov 2025, consent manager registration since 13 Nov 2026, and notice, consent, security, breach reporting, erasure, user rights and children's rules follow on 13 May 2027. [TaxGuru, 18 Nov 2026](https://taxguru.in/corporate-law/dpdp-act-status-2027-readiness.html)
- No change of date had been notified, but the ministry floated a shorter 12-month runway in January 2026, and the Board had no announced members by mid November 2026. [TaxGuru](https://taxguru.in/corporate-law/dpdp-act-status-2027-readiness.html)
- Under 18 counts as a child: verifiable parental consent is required, and tracking, behavioural monitoring and targeted advertising aimed at children are barred, with some exemptions. The maximum penalty for children's data breaches is Rs 200 crore, and Rs 250 crore for security failures. [TaxGuru](https://taxguru.in/corporate-law/dpdp-act-status-2027-readiness.html)

### Inferences
- A learner model, streak nudges and leagues for a 15-year-old could count as behavioural monitoring. Adults only for accounts at first; revisit with legal advice before opening to schools.
- Collect only email, display name, time zone and learning events. Provide export and delete in the app, a plain notice, a data region choice, encryption in transit, and a written breach plan.
- Keep a licence register for all content and a visible credits page (share-alike data sources affect what you must publish).
- Do not use the JLPT name or logo in a way that implies endorsement, and do not copy past papers.

### Gaps
- One secondary legal source was used; the official gazette was not opened. This is not legal advice.
- GDPR (age of digital consent 13 to 16 by country, consent for non-essential analytics) and store policies (privacy labels, data safety form, in-app account deletion, Play target audience) are background knowledge, unverified here.

## 11. Phased roadmap for one developer

### Takeaway
About 24 calendar weeks to a store-ready full N5 app at 15 to 20 hours a week with AI coding agents. Content review, not code, sets the pace.

### Cited Findings
- Google Play timing is fixed by rule: 14 continuous days with 12 testers, then a review that usually takes up to 7 days. [Play Console](https://support.google.com/googleplay/android-developer/answer/14151465?hl=en)
- Capacitor 9 needs Xcode 27 for iOS builds. [Capacitor support policy](https://capacitorjs.com/docs/next/main/reference/support-policy)

### Inferences
Week counts are judgement, not sourced.

| Phase | Weeks | Scope | Definition of done |
| --- | --- | --- | --- |
| 0. Spikes | 1 | Stroke matcher on 10 kana; offline lesson; audio on an iPhone and a cheap Android phone; blind model test; find a reviewer | Each risk answered yes or no in writing; reviewer agreed |
| 1. MVP | 2 to 7 | All kana with tracing, 3 first units (about 80 words, 8 to 10 grammar points), 8 exercise types, FSRS review, streak with freeze, guest mode then account, sync, PostHog, installable PWA | A new user finishes a lesson in under 3 minutes with no help; lesson works in flight mode; two-device merge test passes; 20 testers for 2 weeks; content validators at zero errors; all content human-approved |
| 2. Full N5 | 8 to 18 | Remaining units (about 700 to 800 words, about 100 kanji, all core grammar), listening and reading sets, prefecture map, konbini and dojo games, 2 full mock tests, furigana modes, accessibility pass | Every N5 item has at least 2 skills and 3 reviewed sentences; mock test covers all sections with timing; true retention at 85% or more over 4 weeks; fewer than 3 content reports per 1,000 exercises; no serious accessibility issues |
| 3. Mobile | 19 to 24 | Capacitor shell, SQLite storage, native push, haptics, ML Kit draw-to-search, store listings, Android first then iOS | Play closed test passed and production approved; crash-free sessions at 99.5% or more; cold start under 3 s on a low-end phone; account deletion works in app |
| 4. Growth, then N4 | 25+ | Town, co-op, opt-in leagues, scripted roleplay, N4 content | Adding one N4 unit needs no code change |

If only 6 weeks are available, ship kana + 1 unit + review + streak. Cut accounts and sync before cutting human review or offline use.

Start early because they have waiting time: reviewer search, Play developer account and identity check, 12 to 15 Android testers (recruit extra; a tester who leaves does not count, and one who rejoins restarts their 14 days), access to a Mac.

**Main risks**
| Risk | Likelihood / impact | Response |
| --- | --- | --- |
| Wrong or unnatural Japanese reaches learners | High / high | Fluent reviewer, vocabulary checker, report button, versioned fixes |
| Content workload underestimated | High / high | Corpus first, generate for gaps, review tool with shortcuts, unit-by-unit release |
| Scope creep into game worlds | High / medium | Skins on one exercise engine; town only after retention data |
| Share-alike or non-commercial content mixed into a paid app | Medium / high | Licence field required on every entity; build fails if missing |
| iOS progress loss in browser | Medium / high | Early account, install prompt, `persist()`, event outbox |
| Store rejection or delay | Medium / medium | Native features, Android first, start testers early |
| Review overload leads to quitting | Medium / high | Daily cap, unlock skills gradually, "done for today" |
| Free tier surprise (pause, storage) | Medium / low | Monthly usage check, archive events, budget 30 USD a month |
| Builder's own time conflicts with study and job search | High / medium | Two-week milestones, each one usable |

### Gaps
- Sizes such as "700 to 800 words" and "about 100 kanji" are common estimates; there is no official JLPT list. Use the syllabus notes for exact scope.
- No verified figure was found for how long review of one N5 sentence takes. Measure it in phase 0 and recalculate phase 2.
