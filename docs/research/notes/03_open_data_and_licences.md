# Open data, APIs, audio, speech, fonts, images and libraries for a commercial N5 app: licences and obligations

Checked 23 December 2026. This is engineering research, not legal advice; get a lawyer to review before charging money.

How to read the evidence tags:
- **[V]** = licence or terms read on the source page or source repository in this session.
- **[M]** = measured by running code on the actual files in this session.
- **[U]** = not verified in this session (page down, blocked, or not opened). Treat as a lead only.

Verdicts: **Safe** = usable commercially with simple attribution or notice. **Care** = usable commercially but share-alike, credit, copyleft, price or quality strings attached. **Avoid** = no licence found, or terms forbid it.

## 1. Which dictionary, kanji and stroke-order data can we ship?

### Takeaway
JMdict + KANJIDIC2 (through jmdict-simplified), KanjiVG or animCJK strokes, and Kanji Alive audio cover all N5 kanji and are all commercially usable. The price is an "About / Sources" screen, publishing any modified data files under the same licence, and a monthly data refresh.

### Cited Findings

| Item | What it gives, N5 coverage | Licence | What you must do | Verdict |
|---|---|---|---|---|
| [JMdict / EDICT, KANJIDIC2, JMnedict, RADKFILE/KRADFILE](https://www.edrdg.org/edrdg/licence.html) (EDRDG) | Words, readings, meanings, kanji info, names, radical lookup | CC BY-SA 4.0 [V] | See EDRDG list below | Care (share-alike on data) |
| [jmdict-simplified](https://github.com/scriptin/jmdict-simplified) | All of the above as clean JSON; "common only" and "with examples" builds; released every Monday | Derived JSON files keep the EDRDG licence / CC BY-SA 4.0; the two npm packages (types, loader) are MIT [V] | Same as EDRDG | Care. **Recommended source** |
| [JmdictFurigana](https://github.com/Doublevil/JmdictFurigana) | Furigana split per kanji for JMdict words | Code MIT; data same CC BY-SA as JMdict [V] | Same as EDRDG | Care. Recommended |
| [KanjiVG](https://github.com/KanjiVG/kanjivg) | Stroke order SVG with stroke direction and components; all 79 N5 kanji and sampled kana present [M] | CC BY-SA 3.0, copyright Ulrich Apel [V] | Credit, link licence, share modified SVGs under same licence | Care. Recommended |
| [animCJK](https://github.com/parsimonhi/animCJK) | 7,368 Japanese kanji SVGs + 187 kana SVGs; all 79 N5 kanji [M] | Kanji SVG and "graphics" files: Arphic Public License. Other files, and optionally kana SVGs: LGPL v3 or later [V] | Ship the licence file; mark changed files with how and when; make modified data freely available | Care. **Best single source for kana + kanji in Hanzi Writer format** |
| [Hanzi Writer](https://github.com/chanind/hanzi-writer) (npm 3.7.3) | Stroke animation and stroke-by-stroke writing quiz | Code MIT [V] | Keep MIT notice | Safe. Recommended |
| [hanzi-writer-data](https://github.com/chanind/hanzi-writer-data) | Chinese stroke data (loaded by default) | Arphic Public License [V] | As animCJK | Avoid for Japanese (Chinese shapes and order) |
| [hanzi-writer-data-jp](https://github.com/chanind/hanzi-writer-data-jp) | Japanese kanji stroke data; README says it is experimental; no kana | Arphic PL + LGPL (from animCJK) [V] | As animCJK | Care. See npm trap below |
| [Kanji Alive data and media](https://github.com/kanjialive/kanji-data-media) | 1,235 kanji: all 79 N5 kanji, with about 688 example words listed for them [M]; male and female native audio; handwritten stroke videos | CC BY 4.0 (radical font Apache 2.0; subset M+ font under M+ licence) [V] | Credit "Kanji alive" with link | **Safe. Top pick: no share-alike** |
| [kanjiapi.dev](https://github.com/onlyskin/kanjiapi.dev) | Free JSON API, 13,000+ kanji | Code MIT [V]; data built from KANJIDIC2, JMdict_e, JMnedict, Unihan [V] | Data still carries EDRDG terms | Care. Good for prototyping, self-host data for production |
| [davidluzgouveia/kanji-data](https://github.com/davidluzgouveia/kanji-data) | One JSON with grade, strokes, readings, old and new JLPT level; 79 kanji tagged N5 [M] | Repo says MIT, but data comes from KANJIDIC, Tanos and the **WaniKani API** [V] | Delete every `wk_*` field; treat rest as CC BY-SA | Care |
| [Jotoba](https://github.com/WeDontPanic/Jotoba) | Open Jisho-style dictionary server | AGPL v3 [V] | Running a modified copy as a service triggers source release | Care: study it, do not embed it |
| Jisho.org API via [unofficial-jisho-api](https://www.npmjs.com/package/unofficial-jisho-api) | Search JSON | Wrapper npm package is MIT [V]; API terms [U] | n/a | Avoid in production: unofficial. Use the JMdict files directly |
| [dmak](https://github.com/mbilbille/dmak) | Draws KanjiVG strokes | MIT, last npm release 2017 [V] | Keep notice | Care (unmaintained) |
| [KanjiCanvas](https://github.com/asdfjkl/kanjicanvas) | In-browser handwriting recognition, tolerant of stroke order and count | README says MIT (no LICENSE file at repo root) [V] | Keep notice | Safe. Reference patterns file is 6.7 MB raw, lazy load it [M] |

**EDRDG obligations in plain words** ([licence page](https://www.edrdg.org/edrdg/licence.html)) [V]
- Commercial use is fine, and your software does not have to be open source. No signed contract. A donation is suggested if you earn money from it.
- Website: show an acknowledgement on every screen that displays dictionary words (a footer is enough).
- App: put it on a separate "About" or "Sources" screen. Showing it only on the launch page does not count.
- If you change or build on the files, the resulting data can only be distributed under the same or a compatible licence.
- You need a routine for updating the data. Web dictionary servers: at least monthly. Shipping stale data counts as a breach.
- Do not claim copyright on material that came from the files.
- Non-English glosses belong to other owners and need their permission. Use the English-only build.
- KANJIDIC2 also contains third-party fields (SKIP codes, Four Corner, Pinyin, Korean readings) with their own rights. Drop these fields; N5 learners do not need them.

**npm trap found by unpacking the packages** [M]
- `hanzi-writer-data-jp` version 0.0.2 (the "latest" tag) contains only 12 files and no character data. Version 0.0.1 contains 2,953 files including all 79 N5 kanji. Source: [npm registry](https://registry.npmjs.org/hanzi-writer-data-jp).
- The repo has no kana files (あ returns 404), while animCJK has [187 kana SVGs](https://github.com/parsimonhi/animCJK) and a `graphicsJaKana.txt` file with 187 entries [M].

### Inferences
- Build your own small stroke pack: take 79 kanji + kana from animCJK `graphicsJa.txt` and `graphicsJaKana.txt`, feed them to Hanzi Writer with `charDataLoader`, and publish that JSON pack with ARPHICPL.TXT in a public repo. This meets the "make modifications available" duty at near-zero cost.
- Keep licensed data in separate files (`/data/jmdict/*.json`, `/data/strokes/*.json`) and never merge your own mnemonics or lesson text into them. The Arphic licence itself says separate works that are only bundled together are not covered; CC BY-SA works in a similar way for collections.
- Prefer Kanji Alive over share-alike sources whenever both have the thing you need.

### Gaps
- Kanji Alive audio count (688) is the number of example words listed for N5 kanji in `ka_data.csv`, not a file-by-file check of audio.
- Jisho.org API terms were not opened.

## 2. Which JLPT N5 lists can we use, and how official are they?

### Takeaway
Almost every "N5 list" on GitHub traces back to Jonathan Waller's tanos.co.uk, which is CC BY. Use it, credit it, and never call it "official".

### Cited Findings

| Item | What it gives | Licence | What you must do | Verdict |
|---|---|---|---|---|
| [tanos.co.uk JLPT resources](https://www.tanos.co.uk/jlpt/sharing/) (Jonathan Waller) | Vocab, kanji, grammar lists by level | Creative Commons "BY" for everything except products he sells (for example Grammar Plus audio) [V] | Credit the site; a link is requested | **Safe** |
| [open-anki-jlpt-decks](https://github.com/jamsinclair/open-anki-jlpt-decks) | N5 CSV with 718 rows: expression, reading, meaning, tags [M] | MIT [V]; README says data came from Tanos-based decks [V] | MIT notice + credit Tanos | Safe after removing textbook tags |
| [Bluskyo/JLPT_Vocabulary](https://github.com/Bluskyo/JLPT_Vocabulary) | Tanos PDFs parsed to JSON/CSV, cleaned, multi-reading words handled | Data credited as Tanos CC BY [V] | Credit Tanos | Safe. Good cross-check |
| [elzup/jlpt-word-list](https://github.com/elzup/jlpt-word-list) | Fork of open-anki decks, one combined CSV | MIT [V] | As above | Safe, but no new information |

Measured facts about the 718-row N5 list [M] ([source CSV](https://raw.githubusercontent.com/jamsinclair/open-anki-jlpt-decks/master/src/n5.csv)):
- It uses 450 different kanji, but only 79 kanji are tagged N5. So about 370 kanji in N5 vocabulary are above N5 reading level: **furigana must be on by default**.
- 368 of 718 rows carry `Genki` tags, many with lesson numbers. Remove these tags before shipping.
- Total reading length is only 2,342 kana, so generating word audio costs almost nothing (see section 4).

### Inferences
- "N5 (estimated)" or "N5-aligned" is honest wording. Avoid "official N5 vocabulary".
- Since most repos share one parent, agreement between them is not independent confirmation. Cross-check against the JLPT official sample paper by hand.

### Gaps
- The widely repeated statement that JLPT has published no official vocabulary, kanji or grammar list since the 2010 redesign is [U]: the [official FAQ](https://www.jlpt.jp/e/faq/index.html) currently shows only a maintenance notice. The adjacent syllabus researcher may have a source.

## 3. Example sentences and pitch accent

### Takeaway
Use Tatoeba (CC BY, or its CC0 subset) as raw material only, and have a native speaker check every sentence shipped. For pitch accent, Kanjium covers about 81% of the N5 list and is openly licensed, but its origin is not fully documented.

### Cited Findings

| Item | What it gives | Licence | What you must do | Verdict |
|---|---|---|---|---|
| [Tatoeba sentences](https://tatoeba.org/en/downloads) | Japanese sentences with English translations, plus a detailed file with usernames | CC BY 2.0 FR; a subset including Japanese is offered as CC0 1.0 [V] | Credit Tatoeba and the sentence author; keep sentence ID and username in your database | Safe with attribution |
| Tatoeba audio (same page) | Some native recordings | Chosen by each contributor. If the licence field is empty, reuse outside Tatoeba is not allowed [V] | Filter by licence field, credit with the attribution URL | Care |
| Tanaka Corpus (same page) | Origin of many Japanese-English pairs | Public domain, per Tatoeba [V] | None, credit is polite | Care: quality |
| JESC (film subtitles), KFTT (Kyoto Wikipedia articles) | Large parallel corpora | [U] | n/a | Avoid for N5: wrong register and difficulty |
| [Kanjium](https://github.com/mifunetoshiro/kanjium) `accents.txt` | 124,137 pitch entries. Exact word + reading match for 582 of 718 N5 rows, 81% [M] | CC BY-SA 4.0 [V] | Use the credit sentence printed in its README, on website or About page and store listing; share changes | Care |
| [UniDic](https://github.com/polm/unidic-py) / [unidic-lite](https://github.com/polm/unidic-lite) | Morphological dictionary from NINJAL. The [field list](https://github.com/polm/unidic-py) includes `aType`, the accent position in standard Japanese | Choice of GPL, LGPL or BSD; these packages use BSD [V] | Ship the BSD notice | **Safe** |
| [OJAD](https://www.gavo.t.u-tokyo.ac.jp/ojad/eng/pages/home) (Univ. of Tokyo) | Accent and audio for conjugated verbs and adjectives; no noun audio | No licence on the home page [V] | n/a | Avoid copying; link out only |
| NHK accent dictionary | Reference standard | [U], commercial publication | n/a | Avoid copying; buy one to check your own work |

### Inferences
- The Kanjium [README](https://github.com/mifunetoshiro/kanjium) credits its base data to EDRDG, Tatoeba and Tanos, but its README describes the pitch notation only as the author's own addition. The original reference for the accents is not stated. That is a provenance risk. Safer path: generate accent from UniDic (BSD), compare with Kanjium, and have a native speaker settle mismatches.
- For N5, writing 1,000 to 1,500 original sentences around the 718 words gives a cleaner product than filtering a corpus, and you own the copyright. Use Tatoeba for ideas and gap filling.

### Gaps
- JESC and KFTT licences, and the OJAD "Before using" page, were not opened.
- UniDic's accent coverage of the N5 list was not measured.

## 4. Audio: recordings and text to speech (with prices)

### Takeaway
Pre-generate all audio once and store it as files. N5 is so small that even the expensive cloud voices cost a few dollars in total, so choose by quality and licence, not price. Best free recorded audio: Kanji Alive (CC BY). Best free Japanese TTS: VOICEVOX, if you are happy to credit the character.

### Cited Findings: recorded audio

| Item | What it gives | Licence or price | What you must do | Verdict |
|---|---|---|---|---|
| [Kanji Alive audio](https://github.com/kanjialive/kanji-data-media) | Native male and female example words | CC BY 4.0 [V] | Credit | **Safe** |
| [Tofugu / WaniKani old vocab audio](https://github.com/tofugu/japanese-vocabulary-pronunciation-audio) | Retired WaniKani recordings, released openly | CC BY-SA 4.0 [V] | Credit Tofugu and WaniKani; share-alike | Care. README says the female voice has a **Kansai accent** and is amateur; use only the male Tokyo voice for beginners |
| [Common Voice Japanese](https://github.com/common-voice/cv-dataset) | v21: 597 h recorded, 224 h validated, 5,512 speakers [M] | Licence [U], commonly CC0 | n/a | Care: good for testing speech recognition, too uneven for teaching audio |
| [Forvo API](https://api.forvo.com/plans-and-pricing/) | Crowd word recordings | Non-profit $2/month (no commercial use); Small Business $28.95/month, 10,000 requests/day, commercial allowed; Corporate on request [V] | Credit Forvo on the first two plans | Care: ask in writing about caching, the pricing page is silent |
| JapanesePod101 dictionary audio | Word audio often hot-linked by hobby tools | Terms page failed to load [U] | n/a | Avoid without written permission |
| Lingua Libre / Wikimedia Commons | Word recordings | Per-file licence [U] | Check each file | Care |

### Cited Findings: text to speech

| Engine | Price (USD, date seen) | Free tier | Notes | Verdict |
|---|---|---|---|---|
| [Google Cloud TTS](https://cloud.google.com/text-to-speech/pricing) | Per 1M characters: Standard $4, WaveNet $4, Neural2 $16, Chirp 3 HD $30, Studio $160 (page copy of 27 Oct 2026) [V] | Monthly: 4M Standard, 4M WaveNet, 1M Neural2, 1M Chirp 3 HD | Gemini TTS billed by tokens, no free tier listed | **Safe** |
| [Azure Neural TTS](https://prices.azure.com/api/retail/prices?$filter=armRegionName%20eq%20%27eastus%27%20and%20priceType%20eq%20%27Consumption%27%20and%20contains(meterName,%27Neural%20Text%27)) | $15 per 1M characters, East US, retail price API (22 to 23 Dec 2026) [V] | [0.5M characters per month](https://azure.microsoft.com/en-us/pricing/details/cognitive-services/speech-services/) | | **Safe** |
| [Amazon Polly](https://aws.amazon.com/polly/pricing/) | Per 1M: Standard $4, Neural $16, Generative $30, Long-Form $100 (21 Dec 2026) [V] | Standard 5M/month; Neural 1M/month for first 12 months | Page expressly allows caching and replaying at no extra cost | **Safe** |
| [ElevenLabs](https://elevenlabs.io/pricing/api) | $0.08 per 1K characters (v2/v3), $0.04 Flash/Turbo, equal to $80 and $40 per 1M (22 Dec 2026) [V] | Small allowance | Page does not say whether free output may be used commercially | Care: use a paid plan |
| [OpenAI gpt-4o-mini-tts](https://developers.openai.com/api/docs/models/gpt-4o-mini-tts) | $0.60 per 1M input tokens, $12 per 1M audio output tokens (22 Dec 2026) [V] | None seen | Model page is labelled **Deprecated** | Avoid for new work |
| [VOICEVOX](https://voicevox.hiroshiba.jp/term/) | Free, self-hosted | n/a | See terms below | Care: credit duty. Recommended for mascot voice |
| [Kokoro-82M](https://github.com/hexgrad/kokoro) | Free, self-hosted | n/a | Apache-licensed weights [V]. Five Japanese voices, self-graded only [C+ to C-](https://huggingface.co/hexgrad/Kokoro-82M/raw/main/VOICES.md) [V]. The JavaScript package only handles [English (codes a and b)](https://github.com/hexgrad/kokoro/blob/main/kokoro.js/src/phonemize.js) [V] | Care: quality too low for a teaching model voice |
| [Style-Bert-VITS2](https://github.com/litagin02/Style-Bert-VITS2) | Free, self-hosted | n/a | Code AGPL v3; bundled JVNV voices CC BY-SA 4.0; other bundled voices have their own rules [V] | Care: run offline to make files, do not put it in your backend |
| Browser [SpeechSynthesis](https://github.com/mdn/browser-compat-data/blob/main/api/SpeechSynthesis.json) | Free | n/a | In all main browsers, but **not in Android WebView** [V] | Fallback only |

**VOICEVOX terms in plain words** [V]
- Commercial and non-commercial use allowed; a visible credit showing VOICEVOX was used is always required ([terms](https://voicevox.hiroshiba.jp/term/)).
- The voice model files may be [built into an app and redistributed](https://github.com/VOICEVOX/voicevox_vvm) (item 2 of the model terms).
- Every character has its own terms. For Zundamon and Shikoku Metan the credit looks like `VOICEVOX:ずんだもん`; in an app it goes on the introduction screen or another easy-to-find place. Dropping the credit commercially costs 400,000 yen per character plus tax. Political, religious, adult and misleading uses are banned ([Zunko project terms](https://zunko.jp/con_ongen_kiyaku.html)).
- Character illustrations are under separate guidelines, so a voice licence does not let you draw Zundamon as your mascot.
- Code: [engine](https://github.com/VOICEVOX/voicevox_engine) is LGPL v3 or a private licence; [core](https://github.com/VOICEVOX/voicevox_core) is MIT.

### Inferences
- Cost check: 718 words (2,342 kana) plus about 1,500 sentences of about 20 characters is roughly 32,000 characters. One full pass costs about $0.96 on Chirp 3 HD, $0.48 on Azure, $2.60 on ElevenLabs v2/v3. All of it fits inside the Google, Azure and Polly free tiers. Even 20 full re-renders with 2 voices stays under about $40 on Chirp 3 HD without the free tier.
- TTS can place pitch accent wrongly, especially on single words. Have a native speaker listen to all 718 word files once. Use human recordings for kana and minimal pairs.
- If the mobile app is a Capacitor or WebView wrapper, browser speech will silently fail on Android. Use stored files or a native TTS plugin.

### Gaps
- Availability of ja-JP for each cloud voice family was not checked on the vendors' voice lists.
- Azure is believed to count a kanji as two billable characters [U].
- Forvo caching rules, ElevenLabs free-tier rights, Lingua Libre licences: not verified.

## 5. Speech recognition and pronunciation scoring

### Takeaway
No service we could verify scores Japanese pitch accent. For N5, "did we hear the right word?" checks plus record-and-compare are realistic. Treat numeric pronunciation scores as optional and label them as rough.

### Cited Findings
- **Web Speech API**: Chrome (unprefixed from 139), Edge, Safari 14.1+ with `webkit` prefix, Firefox desktop from 160; not Firefox Android. On-device mode (`processLocally`) is Chrome desktop 139+ and Firefox 160+, not Safari and not Chrome Android. Source: [MDN browser compat data](https://github.com/mdn/browser-compat-data/blob/main/api/SpeechRecognition.json) [V]. Verdict: Care, use with a fallback.
- **Whisper** weights/code MIT ([openai/whisper](https://github.com/openai/whisper/blob/main/LICENSE)); [whisper.cpp](https://github.com/ggml-org/whisper.cpp) MIT; [Transformers.js](https://www.npmjs.com/package/@huggingface/transformers) 4.3.2 Apache 2.0 [V]. Safe.
- Whisper sizes: tiny 75 MiB, base 142 MiB, small 466 MiB on disk ([whisper.cpp README](https://github.com/ggml-org/whisper.cpp)) [V]. The browser build runs at about 2 to 3 times real time for tiny and base, caps audio at 120 seconds, and keeps audio on the device ([whisper.wasm](https://github.com/ggml-org/whisper.cpp/tree/master/examples/whisper.wasm)) [V].
- **Azure pronunciation assessment**: a Microsoft moderator confirmed in April 2024 that Japanese is supported, but phoneme and syllable names come back empty; a user sample shows only scores ([Q&A thread](https://learn.microsoft.com/en-us/answers/questions/1659203/pronunciation-assessment-results-in-japanese-have)) [V]. Current docs limit prosody and syllable groups to en-US and phoneme names to en-US and zh-CN ([how-to](https://learn.microsoft.com/en-ca/azure/ai-services/speech-service/how-to-pronunciation-assessment)) [V]. Billed like speech to text; free tier includes [5 audio hours per month](https://azure.microsoft.com/en-us/pricing/details/cognitive-services/speech-services/). Verdict: Care, word-level score only.
- **SpeechSuper** lists Japanese among its languages ([API samples README](https://github.com/speechsuper/SpeechSuper-API-Samples)) [V]. Price and pitch features not found. Verdict: ask sales.

### Inferences
- Whisper tends to "correct" learner mistakes into valid words, so it is good for shadowing completion checks and weak as a pronunciation judge.
- A cheap honest pitch feature: draw the learner's pitch curve next to the reference curve in the browser and let the learner compare. No licence issue, no server cost.
- A user's voice is personal data. In-browser processing avoids most of the privacy burden, which matters if children use the app.

### Gaps
- Google Speech-to-Text and Azure speech-to-text prices were not retrieved (the Azure page hides figures and the price API response was truncated).
- Japanese accuracy of Whisper tiny/base on learner speech was not found or tested.

## 6. Text processing and spaced repetition libraries

### Takeaway
Everything needed exists under MIT, Apache or BSD. Tokenise and add furigana at build time, not in the browser. Use ts-fsrs for scheduling and do not copy Anki code.

### Cited Findings (versions from the [npm registry](https://registry.npmjs.org) and [PyPI](https://pypi.org), 23 Dec 2026) [V]

| Library | Version, last release | Licence | Notes | Verdict |
|---|---|---|---|---|
| [wanakana](https://www.npmjs.com/package/wanakana) | 5.3.1, Nov 2023 | MIT | Romaji to kana typing | Safe, recommended |
| [kuromoji.js](https://www.npmjs.com/package/kuromoji) | 0.1.2, Mar 2018 | Apache 2.0; bundled IPADIC needs its [NAIST notice](https://github.com/takuyaa/kuromoji.js/blob/master/NOTICE.md) shipped | 41 MB unpacked, old | Care |
| [@patdx/kuromoji](https://www.npmjs.com/package/@patdx/kuromoji) | 1.0.4, Nov 2024 | Apache 2.0 | Newer fork, 18 MB | Safe |
| [lindera-wasm-web-ipadic](https://www.npmjs.com/package/lindera-wasm-web-ipadic) | 2.0.0, Jan 2026 | MIT + dictionary notices | 13 MB with dictionary | Safe |
| [SudachiPy](https://pypi.org/project/SudachiPy/) + [SudachiDict](https://github.com/WorksApplications/SudachiDict) | 0.7.0; dictionary 15 Oct 2026 | Apache 2.0; includes UniDic (BSD) and NEologd parts, ship [LEGAL](https://github.com/WorksApplications/SudachiDict/blob/develop/LEGAL) | Best maintained; Python build step | Safe, recommended |
| [kuroshiro](https://www.npmjs.com/package/kuroshiro) | 1.2.1, Oct 2026 | MIT | Kanji to furigana | Safe |
| [budoux](https://www.npmjs.com/package/budoux) | 0.11.0, Dec 2026 | Apache 2.0 | Natural Japanese line breaks | Safe, recommended |
| [kamiya-codec](https://www.npmjs.com/package/kamiya-codec) | 4.16.1, May 2025 | Unlicense | Verb and adjective conjugation | Safe |
| [ts-fsrs](https://github.com/open-spaced-repetition/ts-fsrs) | 6.0.1, Nov 2026 | MIT | Defaults to FSRS-7; needs Node 24+ | **Safe, recommended** |
| [py-fsrs](https://pypi.org/project/fsrs/) / [fsrs-rs](https://github.com/open-spaced-repetition/fsrs-rs) | 6.3.4 / n/a | MIT / BSD 3-Clause | Server-side options | Safe |
| [Anki](https://github.com/ankitects/anki/blob/main/LICENSE) | n/a | AGPL v3 or later, some BSD parts | Do not copy code into a closed app. Exporting `.apkg` with [genanki](https://pypi.org/project/genanki/) (MIT) is fine | Avoid as code source |

### Inferences
- The README states v6 needs Node 24 or later, so on an older server pin an earlier major version or upgrade.
- Native HTML `<ruby><rt>` is enough for furigana. Store furigana as data (`[{t:"食",r:"た"},{t:"べる"}]`) and render it, so the learner can toggle it. No tokenizer is then shipped to the client.
- SM-2 is a published formula and simple to code, but FSRS has a maintained MIT library, so there is little reason to choose SM-2.

### Gaps
- Bundle size of ts-fsrs in a browser build and its browser compatibility with v6 were not tested.

## 7. Fonts

### Takeaway
All candidate Google Fonts are OFL 1.1 and free for commercial apps. Rounded fonts look friendly but show print shapes; **Klee One** shows handwriting shapes and should be used wherever a learner copies a character.

### Cited Findings
- Klee One, Noto Sans JP, Zen Maru Gothic, Kiwi Maru, M PLUS Rounded 1c, BIZ UDPGothic, Yuji Syuku, Zen Kurenaido are all marked OFL in the [Google Fonts repository](https://github.com/google/fonts/tree/main/ofl) [V]. All have npm packages at [Fontsource](https://www.npmjs.com/package/@fontsource/klee-one) for the five main ones (OFL-1.1) [V].
- OFL duties ([licence text](https://github.com/google/fonts/blob/main/ofl/kleeone/OFL.txt)) [V]: bundling, embedding, changing and selling inside software is allowed; do not sell the font alone; keep the copyright notice and licence with each copy; a changed font must stay OFL and must not use a reserved font name. Noto Sans JP carries the reserved name "Source" (its Adobe parent), which you would not be using anyway.
- Glyph test, rendered from the real files [M]:

| Font | さ き (bottom stroke) | 令 | Full TTF | N5 subset, WOFF2 (755 characters) |
|---|---|---|---|---|
| [Klee One](https://github.com/google/fonts/tree/main/ofl/kleeone) | Separated, as handwritten | Handwritten form | 8.5 MB | 416 KB |
| [Zen Kurenaido](https://github.com/google/fonts/tree/main/ofl/zenkurenaido) | Separated | Handwritten form | 4.2 MB | 115 KB |
| [Yuji Syuku](https://github.com/google/fonts/tree/main/ofl/yujisyuku) (brush) | Separated | Print-like form | 8.2 MB | 454 KB |
| [Noto Sans JP](https://github.com/google/fonts/tree/main/ofl/notosansjp) (variable) | Separated | Print form | 9.4 MB | 297 KB |
| [BIZ UDPGothic](https://github.com/google/fonts/tree/main/ofl/bizudpgothic) | Separated | Print form | 4.6 MB | 202 KB |
| [Zen Maru Gothic](https://github.com/google/fonts/tree/main/ofl/zenmarugothic) | **Joined** | Print form | 3.7 MB | 116 KB |
| [Kiwi Maru](https://github.com/google/fonts/tree/main/ofl/kiwimaru) | **Joined** | Print form | 4.9 MB | 192 KB |
| [M PLUS Rounded 1c](https://github.com/google/fonts/tree/main/ofl/mplusrounded1c) | **Joined** | Print form | 3.3 MB | 103 KB |

### Inferences
- Suggested pairing: M PLUS Rounded 1c or Zen Maru Gothic for buttons and playful UI; Klee One for every kana/kanji card, stroke lesson and example; Noto Sans JP or BIZ UDPGothic for "how it looks on real signs and in the exam".
- Add one lesson screen that shows さ, き, り, そ, 令 side by side in both styles. This confuses nearly every beginner.
- Subsetting is a format change and a modification under OFL: keep the OFL text next to the font files and list fonts on the credits page.

### Gaps
- UD Digital Kyokasho terms (reported as not free, bundled with Windows) not verified. Do not ship it; Klee One covers the need.

## 8. Images, animation and UI sounds

### Takeaway
Create an original mascot and art style. Fill gaps with unDraw, Twemoji and Kenney. Irasutoya is fine only up to 20 different images across the product.

### Cited Findings

| Item | Licence or terms | What you must do | Verdict |
|---|---|---|---|
| [Irasutoya](https://www.irasutoya.com/p/terms.html) | Free for commercial use up to 20 different images per commercial design; 21 or more needs a paid arrangement; the same image used twice counts once. No limit when made in Canva for commercial use. No selling as stickers or as image packs [V] | No credit required; author keeps copyright | Care: a 700-word picture deck breaks the limit |
| [unDraw](https://undraw.co/license) | Free commercial use, no credit. No repackaging, no automated downloading, no AI training [V] | Nothing | Safe |
| [Twemoji, maintained fork](https://github.com/jdecked/twemoji) | Code MIT, graphics CC BY 4.0 [V] | Credit in About, settings or footer is accepted by the project | **Safe. Recommended for vocab icons** |
| [OpenMoji](https://github.com/hfg-gmuend/openmoji) 17.0.0 | Graphics CC BY-SA 4.0 [V] | Credit + share changed graphics | Care |
| [Open Peeps via react-peeps](https://www.npmjs.com/package/react-peeps) | npm package MIT [V]; artwork commonly listed as CC0 [U] | n/a | Safe after checking the art licence |
| [lottie-web](https://www.npmjs.com/package/lottie-web), [dotlottie-web](https://www.npmjs.com/package/@lottiefiles/dotlottie-web), [Rive runtime](https://www.npmjs.com/package/@rive-app/canvas) | Players are MIT [V] | Check each animation file's own licence | Safe (players) |
| [Kenney](https://github.com/KenneyNL/Starter-Kit-3D-Platformer) game assets and sounds | Asset files in this kit marked CC0 [V]; the full kenney.nl library [U], check each pack | Nothing | **Safe. Recommended for UI sounds** |
| Freesound | Per-sound licence, some non-commercial [U] | Filter to CC0, log each URL | Care |
| [howler.js](https://www.npmjs.com/package/howler) | MIT [V] | Notice | Safe |

### Inferences
- For AI-generated images: keep the prompt, tool, date and plan for each picture; do not prompt with "Duolingo style", brand names or living artists; assume pure AI output may have weak copyright protection in some countries, so have a human draw or heavily edit the mascot and logo.
- Consistency matters more than volume. One mascot in 12 poses beats 300 mixed stock images.

### Gaps
- Output-rights terms of specific image generators were not checked; the user should check the plan they actually use.

## 9. Legal traps

### Takeaway
Never copy WaniKani mnemonics, textbook content, JLPT past questions or Duolingo's look and characters. Ideas such as streaks, XP and spaced repetition are common practice, while names, art, text and audio belong to someone. (Not legal advice.)

### Cited Findings
- **WaniKani**: the terms forbid reproducing, copying, selling or exploiting any part of the service without written permission (C.4) and protect the visual design (F.1); the API is governed by the same terms ([terms](https://www.wanikani.com/terms)) [V]. Exception: the retired audio Tofugu released as CC BY-SA (section 4).
- **Duolingo**: the FY2025 annual report says it has registered or pending marks for the name, logos and the mascot Duo, and claims copyright in its logos and characters. It mentions two filed patent applications, about generating test questions and assessing proficiency, not streaks or hearts ([10-K](https://www.sec.gov/Archives/edgar/data/1562088/000162828026012494/duol-20251231.htm)) [V].
- **JLPT**: the official site is down for maintenance; the only wording visible is a copyright footer naming the Japan Foundation and JEES ([policy page](https://jlpt.jp/e/policy.html), [FAQ](https://www.jlpt.jp/e/faq/index.html)) [V]. Contact shown: jlptinfo@jpf.go.jp.
- **YouTube embeds** ([developer policies](https://developers.google.com/youtube/terms/developer-policies)) [V]: no downloading, caching or offline copies (III.E.1); no extracting audio (III.I.7); nothing covering or changing the player (III.I.6); no charging people to watch an embedded video (III.F.3.a); no forced action before play other than a normal login (III.F.3.b); no hidden background playback (III.I.9); extra rules for made-for-kids videos (III.E.4.j, III.J).
- **EDRDG update rule**: bundling an old JMdict in a mobile app and never refreshing it is a licence problem, not only a quality problem ([licence](https://www.edrdg.org/edrdg/licence.html)) [V].
- **Hidden contamination inside "open" repos** [M]: kanji-data carries WaniKani fields and open-anki decks carry Genki lesson tags (sections 1 and 2).

### Inferences
- Do not use an owl, Duolingo green with chunky bottom-border buttons as a full copy, its sound effects, or a "Duolingo for Japanese" tagline. A lesson path, hearts or streaks as mechanics are widely used, but design your own version.
- Say "prepares you for JLPT N5" in plain text with a line such as "Not affiliated with the Japan Foundation or JEES". Do not use the JLPT logo, and write original mock questions in the exam format instead of copying past ones. Link to the official sample questions.
- Do not follow the chapter order, dialogues or exercises of Genki or Minna no Nihongo. Grammar facts are free to teach; their wording, examples and characters are not.
- Do not scrape Bunpro, JLPT Sensei or similar sites. Their explanations are original writing. Use them for competitor study only.
- YouTube videos must sit in the free part of the app.
- Never put CC BY-NC material in the build, even while the app is free, since removing it later is costly.

### Gaps
- Duolingo website terms (page returned no text), Bunpro, JLPT Sensei, Genki and Minna publisher terms were not read. A patent database search was not done. The 10-K is the company's own summary (only the first part of the filing was read), and one web search surfaced no gamification patent, which is weak evidence. Do a proper patent check before launch if this matters.

## 10. Open-source apps worth studying

### Takeaway
KanaDojo is the closest match to the idea (Duolingo-inspired, Next.js), but it is AGPL: learn from it, do not copy code. Hanabira and the MIT Duolingo clones are the ones whose code can be reused.

### Cited Findings
Stars from the [GitHub search API](https://api.github.com/search/repositories?q=japanese+learning+in:name,description,topics+stars:%3E300&sort=stars&order=desc&per_page=40), 23 Dec 2026; licences from repo files [V].

| Project | Stars | Licence | Stack | Study it for |
|---|---|---|---|---|
| [kana-dojo](https://github.com/lingdojo/kana-dojo) | 4,049 | AGPL v3 | Next.js 15, TypeScript, Tailwind, Zustand | Kana/kanji/vocab drills, 4 game modes, 100+ themes, achievements |
| [Yomitan](https://github.com/yomidevs/yomitan) | 3,007 | GPL v3 | JavaScript extension | Dictionary popup, deinflection, pitch display |
| [awesome-japanese](https://github.com/yudataguy/Awesome-Japanese) | 2,452 | CC0 | List | Finding more resources |
| [jidoujisho](https://github.com/lrorpilla/jidoujisho) | 1,788 | GPL v3, archived | Flutter/Dart | Mobile immersion reader |
| [hanabira.org](https://github.com/tristcoil/hanabira.org) | 446 | MIT code, Creative Commons content | Next.js 14, Tailwind, shadcn, MongoDB, Express, Flask | JLPT grammar pages, licence credits page, SRS cards |
| [Tagaini Jisho](https://github.com/Gnurou/tagainijisho) | 423 | GPL v3 | C++ | Offline JMdict + KanjiVG |
| [donkuri/japanese-resources](https://github.com/donkuri/japanese-resources) | 342 | MIT | List | Immersion resources |
| [Kanji Koohii](https://github.com/fabd/kanji-koohii) | not checked | AGPL v3 | Web | Shared mnemonic stories |
| [KanjiSchool](https://github.com/Lemmmy/kanjischool) | not checked | AGPL v3 | Web client for WaniKani | Fast review UI |
| [10ten Reader](https://github.com/birchill/10ten-ja-reader) | not checked | GPL v3 | TypeScript extension | Word lookup UX |
| [sanidhyy/duolingo-clone](https://github.com/sanidhyy/duolingo-clone) | 753 | MIT | Next.js, Drizzle, Clerk, Stripe, Tailwind | Lesson path, hearts, payments wiring |
| [bryanjenningz/react-duolingo](https://github.com/bryanjenningz/react-duolingo) | not checked | MIT | React | Lesson screens |

### Inferences
- An MIT licence on a Duolingo clone covers the author's code only, not any Duolingo artwork, sounds or names inside. Replace all assets.
- AGPL matters for web apps: if you reuse AGPL code on your server, your users are entitled to your source.

### Gaps
- Star counts marked "not checked" were not collected.

## 11. Recommended stack and ready-to-use credits

### Takeaway
This set covers the whole N5 product with commercial rights intact.

### Cited Findings
Each choice is sourced in the sections above.

| Need | Pick |
|---|---|
| Words and meanings | [jmdict-simplified](https://github.com/scriptin/jmdict-simplified) English build |
| Level tags | [Tanos](https://www.tanos.co.uk/jlpt/sharing/) via open-anki N5 CSV, textbook tags removed |
| Furigana | [JmdictFurigana](https://github.com/Doublevil/JmdictFurigana) + HTML ruby |
| Stroke order and writing quiz | [Hanzi Writer](https://github.com/chanind/hanzi-writer) + own pack from [animCJK](https://github.com/parsimonhi/animCJK) |
| Free drawing check | [KanjiCanvas](https://github.com/asdfjkl/kanjicanvas) |
| Word audio | [Kanji Alive](https://github.com/kanjialive/kanji-data-media), gaps filled with cloud TTS |
| Sentence audio | [Google Chirp 3 HD](https://cloud.google.com/text-to-speech/pricing) or Azure, pre-generated |
| Mascot voice | [VOICEVOX](https://voicevox.hiroshiba.jp/term/) with credit |
| Pitch | UniDic, cross-checked with Kanjium |
| Scheduling | [ts-fsrs](https://github.com/open-spaced-repetition/ts-fsrs) |
| Typing | [wanakana](https://www.npmjs.com/package/wanakana) |
| Fonts | M PLUS Rounded 1c (UI), Klee One (learning), Noto Sans JP (reading) |
| Icons and sounds | [Twemoji](https://github.com/jdecked/twemoji), [Kenney](https://github.com/KenneyNL/Starter-Kit-3D-Platformer) |

### Inferences
Draft "Sources and licences" page (edit to match what is really shipped):
- This app uses the JMdict and KANJIDIC2 dictionary files, property of the Electronic Dictionary Research and Development Group, used under the Group's licence (CC BY-SA 4.0). Links to edrdg.org and the licence.
- JLPT level lists adapted from Jonathan Waller's JLPT Resources, tanos.co.uk (CC BY). Levels are estimates, not official.
- Stroke data from AnimCJK, derived from Arphic fonts, Arphic Public License. Our modified pack: link to public repo.
- Kanji audio by Kanji alive, kanjialive.com, CC BY 4.0.
- Example sentences partly from Tatoeba.org contributors, CC BY 2.0 FR (per-sentence credit on tap).
- Voice: VOICEVOX:[character name].
- Emoji graphics: Twemoji, CC BY 4.0. Fonts: SIL Open Font License 1.1.
- Not affiliated with the Japan Foundation, JEES or any textbook publisher.

Build checklist:
1. Keep a `LICENSES.csv` with item, version, URL, licence, date checked, screen where credited.
2. Store source, author and licence per row for every sentence, audio file and image.
3. Schedule a monthly JMdict refresh job.
4. Publish modified CC BY-SA / Arphic data in a public repo.
5. Add a CI step that fails on any `wk_*` field, `Genki` tag, or NC licence.

### Gaps
- No lawyer has reviewed this. India-specific points (GST, children's data under the DPDP Act) are outside this note.
