# Learning science for a playful Japanese N5 app: evidence and design rules

**How to read the citations (please keep these labels in the final report)**

- **[V]** = page opened this session (abstract, repository record or full text). The numbers come from that page. Caveat: the fetch tool returns a machine summary of the page, so re-check a figure against the paper before printing it as a headline claim.
- **[L]** = the paper's title and link appeared in a search listing, but the page was not opened (or was blocked). The paper exists. Its numbers are NOT verified.
- **[U]** = from background knowledge only. Neither paper nor numbers checked this session.
- **[SIM]** = my own simulation, not a published result.
- Numbers next to [L] or [U] are recalled figures. Treat them as leads to check, not as facts.
- Web budget was about 30 calls. 48 were used, then research stopped, which is why some rows are [L] or [U].

## 1. Which learning methods do papers support, how strongly, and what feature does each imply?

### Takeaway
The best supported core is: recall from memory, spread over days, with feedback. Listening training with several voices and handwriting for character shape are the best supported Japanese-relevant extras. Game mechanics help a little on learning, and their effect on motivation is not reliable in the stricter studies.

### Cited Findings

#### 1a. Memory and scheduling

| Method and claim | Key papers | Main number | Population and limits | Strength | Feature and parameters |
|---|---|---|---|---|---|
| **Retrieval practice**: recalling beats rereading; recall tests help more than recognition tests | Rowland 2014, Psychological Bulletin 140(6), DOI 10.1037/a0037559 [V] — [PubMed](https://pubmed.ncbi.nlm.nih.gov/25150680/). Adesope et al. 2017, "Rethinking the Use of Tests" [L] — [WSU](https://rex.libraries.wsu.edu/esploro/outputs/journalArticle/Rethinking-the-Use-of-Tests-A/99900601154801842). Roediger & Karpicke 2006 [U] | Abstract confirms initial recall tests gave larger benefits than recognition tests; it prints no effect size. Recalled, unverified: Rowland g about 0.50; Adesope g about 0.61 | Meta-analyses, mostly lab and student samples | Strong | Every item ends its first lesson with at least 2 unaided recalls. Ladder: choose, then type or say, then produce in a sentence. Multiple choice at most about 40% of prompts after the first exposure (my ratio) |
| **Spacing in second language learning**: spaced beats massed; longer gaps win on delayed tests | Kim & Webb 2022, Language Learning. Opened as the thesis version, Study 1 [V] — [Western University](https://ir.lib.uwo.ca/etd/8600/) | 98 effect sizes, 48 experiments, N = 3,411. Medium to large overall. Shorter gaps matched longer gaps on immediate tests and were worse on delayed tests. **Equal and expanding schedules were statistically equivalent** | Effect varied with learning target, number of sessions, practice type, activity type, feedback timing and retention interval. The page gives no exact g | Strong for spacing; no support for "expanding is special" | Never finish an item in one sitting. Use expanding gaps because they cut workload, not because they teach better |
| **Gap size depends on when you need the memory** | Cepeda, Vul, Rohrer, Wixted & Pashler 2008, Psychological Science 19(11), DOI 10.1111/j.1467-9280.2008.02209.x [V] — [PubMed](https://pubmed.ncbi.nlm.nih.gov/19076480/) | More than 1,350 people. Best gap was about 20 to 40% of a 1-week delay, falling to about 5 to 10% of a 1-year delay | One study event plus one review, so not a full multi-review schedule | Strong | For a test about 5 to 6 months away, early items should reach gaps of weeks, not stay at 1 to 3 days |
| **Half-life regression** (Duolingo) | Settles & Meeder 2016, ACL, DOI 10.18653/v1/P16-1174 [V] — [paper](https://aclanthology.org/P16-1174.pdf) | Mean absolute error 0.128 vs Leitner 0.235, Pimsleur 0.445, logistic regression 0.211. Trained on 12.9 million traces. Daily engagement +12% | Company data. **The 12% compares two versions of the model (without vs with word features), not the model vs Leitner.** Error is on predicted recall, not on language proficiency | Moderate | Log every answer with timestamp from day 1. Do not build your own model at launch |
| **FSRS / SSP-MMC scheduling** | Ye, Su & Cao 2022, KDD, DOI 10.1145/3534678.3539081 [L] — [HIT record](https://scholar.hit.edu.cn/en/publications/a-stochastic-shortest-path-algorithm-for-optimizing-spaced-repeti/). [FSRS wiki on optimal retention](https://github.com/open-spaced-repetition/fsrs4anki/wiki/The-optimal-retention) [V] | Wiki: higher target retention means shorter gaps and more reviews; too low means more relearning; workload has a minimum in between. It gives no fixed best percentage | Evidence is mostly prediction accuracy and simulated cost, not randomised learning trials | Moderate | Use the open-source FSRS library. Its Python package (6.3.4) ships with desired retention 0.90 (checked by installing it) |
| **Interleaving vs blocking** | Brunmair & Richter 2019, Psychological Bulletin 145(11), DOI 10.1037/bul0000209 [V] — [PubMed](https://pubmed.ncbi.nlm.nih.gov/31556629/) | 59 studies, 238 effects. Overall g = 0.42. Paintings 0.67, maths 0.34, expository texts not significant, **words -0.39 (blocking better)** | Few language studies. L2 grammar interleaving papers appeared in search but were not opened | Mixed | Mix things that look alike (シ/ツ, ソ/ン, は/が, に/で) in review. Teach a new word set or a new pattern in a small block first, then mix from day 2 |
| **Technique ranking** | Dunlosky et al. 2013, DOI 10.1177/1529100612453266 [L] — [APS](https://www.psychologicalscience.org/journals/pspi/1529100612453266/) | Recalled, unverified: practice testing and distributed practice rated high utility; rereading, highlighting and keyword mnemonics rated low | Narrative review | Strong as a guide, but check ratings | No "read and tap next" lessons |
| **Successive relearning** (recall to a criterion, again on later days) | Rawson & Dunlosky line of work [U] | Not checked | | Unverified | Missed items return in the same session until correct once, then again next day |

#### 1b. Kana and kanji

| Method and claim | Key papers | Main number | Population and limits | Strength | Feature and parameters |
|---|---|---|---|---|---|
| **Picture mnemonics for kana** | Matsunaga 2003, Japan Foundation journal [V] — [repository PDF](https://jpf.repo.nii.ac.jp/record/337/files/Sekai13_matsunaga.pdf) | 66 beginners in Southern California (30 with a non-Roman first script, 36 without). Four methods tested. Immediate recall (50 valid cases): picture plus sound helped **only the Roman-script group**. Delayed recall, 2 to 5 days (45 valid): **no advantage for either group** | One small study. Author suggests practice and clear picture-sound match matter. Quackenbush was not found in an openable source | **Weak to mixed** | Use pictures as a fast, fun first hook (one per base kana, picture must look like the shape and start with the sound). Follow with recall the same day. Fade the picture by the third correct answer. Make it skippable |
| **Radical colouring and stroke animation** | Hou & Jiang 2022, Frontiers in Psychology 13:783613, DOI 10.3389/fpsyg.2022.783613 [V] — [PMC](https://pmc.ncbi.nlm.nih.gov/articles/PMC9403612) | 40 English-speaking learners of Chinese. Animations lowered immediate recognition accuracy (p = .048). Coloured radicals slowed responses (p = .002) and lowered accuracy. **No effects after one week** | Chinese, small sample. The paper also cites Xu et al. 2013 as finding benefits from animation | Mixed | Play stroke order once, on tap, on a plain character. Do not autoplay or combine with colour coding |
| **Handwriting vs typing** | Guan, Liu, Chan, Ye & Perfetti 2011, Journal of Educational Psychology 103(3), DOI 10.1037/a0023730 [V] — [PDF](https://www.lrdc.pitt.edu/perfettilab/pubpdfs/Writing%20strengthens%20Guan%20JEP.pdf) | Exp 1 (n = 30): writing vs reading only, character decision .80 vs .57, d = 1.44. Exp 2 (n = 37), day 1: meaning link .43 vs .24 for writing over typing, d = .51. **Typing was better for sound**, .41 vs .30, d = .67 | University learners of Chinese; small samples; short training | Moderate | Pair them: write a new character for shape, type its reading for sound. 2 to 3 traces, then 1 to 2 from memory, for new characters only |
| **Kanji components and stories (Heisig style)** | Heath Rose's work and others; related items appeared in [Oxford](https://ora.ox.ac.uk/objects/uuid:51a0c552-8389-4d77-8071-e09a37be859f) and [JALT](https://jalt-publications.org/sites/default/files/pdf-article/jj-20.2-art4.pdf) listings, not opened [L] | None verified | Known design weakness: a meaning keyword does not teach readings [U] | Unverified; treat as weak to moderate | Short component story (max 15 words), always attached to one real N5 word with audio. Never test a keyword alone |
| **Text plus picture plus audio (multimedia, dual coding)** | Mayer; Paivio [U] | Not checked | | Unverified | One picture plus audio per new word; no decorative clutter while the learner is answering |

#### 1c. Listening and pronunciation

| Method and claim | Key papers | Main number | Population and limits | Strength | Feature and parameters |
|---|---|---|---|---|---|
| **Listening discrimination with several voices (HVPT)** | "High variability phonetic training (HVPT): A meta-analysis of L2 perceptual training studies", Studies in Second Language Acquisition, DOI 10.1017/S0272263125100879 [V; the page did not show authors] — [Cambridge](https://www.cambridge.org/core/product/6ABB8C1F32D88D53EA8D05A4565E76F6/core-reader) | 79 studies. Pre to post g = 0.92 after removing outliers, 0.71 after bias correction. Versus control g = 0.67. Loss at delayed test was small and not significant (-0.08). New voices and items cost only about 0.17 to 0.26 | Mostly trained contrasts, not general listening. More voices helped higher-proficiency learners; no significant effect for lower-proficiency learners. Benefit rose with total time up to about 400 minutes, then levelled | **Strong** | "Which did you hear?" game: long vs short vowels (おばさん/おばあさん), small っ, ん, later pitch pairs. Instant right/wrong feedback. 3 to 4 native voices. 2 to 3 minutes a day |
| **Does ear training improve speaking?** | HVPT and production meta-analysis, Applied Psycholinguistics 2024 [L] — [Cambridge](https://www.cambridge.org/core/product/E38D8F5CE65DC708137B0E95F97C6BC7). Sakai & Moorman 2018 [U] | Not opened | | Likely moderate; unverified | Follow a correct ear answer with one "say it" prompt |
| **Japanese vowel length, speaking rate** | Hirata, Whitehurst, Cullings, Whiton & Glenn 2006, Interspeech, DOI 10.21437/Interspeech.2006-413 [V] — [ISCA](https://www.isca-archive.org/interspeech_2006/hirata06_interspeech.html) | Training only on fast sentences gave no robust overall gain; improvement was limited to slow-rate items | English speakers; abstract only, no sample size shown | Moderate | Mix slow, normal and fast audio. Do not train on one speed |
| **Shadowing** | Hamada [U] | Not checked | | Unverified | Optional 30 to 45 second echo task; no scoring pressure |
| **Kana first vs romaji** | No study opened | None | | Unverified | Design judgement: romaji only as a tap-to-peek hint, removed after kana unit |

#### 1d. Vocabulary, grammar and input

| Method and claim | Key papers | Main number | Population and limits | Strength | Feature and parameters |
|---|---|---|---|---|---|
| **Do not teach look-alike meaning sets together** | Pérez-Serrano, Nogueroles-López & Duñabeitia 2022, Frontiers in Psychology, DOI 10.3389/fpsyg.2022.997951 [V] — [PMC](https://www.ncbi.nlm.nih.gov/pmc/articles/PMC9556891/). It cites Tinkham 1993 for the same direction | 102 Spanish students. At 8 exposures, recall 42.6% for related words vs 56.4% for unrelated. Recognition also better for unrelated (p = .001) | Recall gap appeared only at 8 exposures; incidental learning. Waring 1997 seen only in its reference list | Moderate | Max 2 new items from one set (colours, family, weekdays, counters) per lesson. Theme lessons by scene ("at the station"). Compare the full set only once items are known |
| **Repeated encounters** | Uchihara, Webb & Yanagisawa 2019, Language Learning, DOI 10.1111/lang.12343 [L; page blocked] — [listing](https://zendy.io/title/10.1111/lang.12343) | Recalled, unverified: average correlation about .34 between encounters and learning | Correlational | Moderate, check | Each word appears in at least 3 different sentences and 8 or more total encounters over the course (my target) |
| **Involvement load** | "Involvement load hypothesis plus", SSLA [L] — [Cambridge](https://www.cambridge.org/core/services/aop-cambridge-core/content/view/5C5984B326F37FBF3A3DDA3C0EB2996C/S0272263121000577a.pdf/involvement_load_hypothesis_plus.pdf) | Not opened | | Unverified | "Make your own sentence" once per 5 new words |
| **Explicit grammar explanation** | Norris & Ortega 2000 [U]; Goo, Granena, Yilmaz & Novella 2015, DOI 10.1075/sibil.48.18goo [L] — [publisher](https://www.degruyterbrill.com/document/doi/10.1075/sibil.48.18goo/html) | Recalled, unverified: explicit d about 1.13 vs implicit about 0.54 (2000); 1.29 vs 0.77 (2015) | Tests often favour explicit knowledge | Probably strong; check numbers | Rule card of at most 40 words plus 2 worked examples, then practice. Do not hide grammar the way pure "guess the pattern" apps do |
| **Corrective feedback** | Lyster & Saito 2010, Studies in Second Language Acquisition [V] — [Cambridge](https://www.cambridge.org/core/product/4999EE1C8379B2BF026B148EAF373CA1). Li 2010 [U] | 15 classroom studies, N = 827. Prompts (making the learner fix it) beat recasts (just giving the right form). Younger learners gained more | Abstract prints no effect sizes. Oral classroom feedback, not apps | Moderate to strong | On an error: first a hint and a second try, then the answer with a one-line reason |
| **Extensive reading and stories** | Nakanishi 2015 [U]; Jeon & Day 2016, Reading in a Foreign Language [L; page blocked] — [Hawaii](https://scholarspace.manoa.hawaii.edu/items/b52a5591-ec04-4026-816f-434361a4e899) | Recalled, unverified: d about 0.46 and 0.57 against control groups | Mostly English learners above beginner level | Moderate, check | One graded mini-story per unit, 60 to 120 characters early, at least 95% known words (coverage figure is a convention, not verified here) |

#### 1e. Motivation, games and habit

| Method and claim | Key papers | Main number | Population and limits | Strength | Feature and parameters |
|---|---|---|---|---|---|
| **Gamification in general** | Sailer & Homner 2020, Educational Psychology Review, DOI 10.1007/s10648-019-09498-w [V] — [Springer](https://link.springer.com/article/10.1007/s10648-019-09498-w) | Learning g = .49, motivation .36, behaviour .25. **In stricter studies: learning .42 holds; motivation .22 and behaviour .27 are not significant.** Competition with collaboration beat competition alone on behaviour | Only 9 to 19 studies per outcome | Moderate for learning, weak for motivation | Tie points to correct recall, not taps. Team quests before leaderboards. A light story world |
| **Novelty effect** | Li, Ma & Shi 2023, Frontiers in Psychology 14:1253549, DOI 10.3389/fpsyg.2023.1253549 [V] — [PMC](https://pmc.ncbi.nlm.nih.gov/articles/PMC10591086/) | Overall g = 0.82 (CI 0.57 to 1.08). By length: under 1 week 1.87; up to 1 month 0.62; 1 to 3 months 0.52; 3 months to a semester 0.48; over a semester 3.30 from only 5 studies | The last figure is an outlier-like result, so do not cite it as "games work better long term". Not language specific; the page has no test of single elements such as leaderboards | Mixed | Expect the shine to fade in weeks. Plan new content types at weeks 2, 5, 9 and 14 |
| **Streaks** | Silverman & Barasch 2023, Journal of Consumer Research 49(6), DOI 10.1093/jcr/ucac029 [V] — [Univ. of Delaware](https://udspace.udel.edu/items/42ce576b-8e1f-429a-8541-e29e48dbcfbb) | 7 studies. A visible unbroken streak raises later engagement compared with a broken one, whatever the person really did. A repair option softens the harm. Self-blame makes it worse | Consumer behaviour, not learning gains | Moderate for engagement; none for learning | Show "study days this week, goal 5 of 7". Two automatic rest days. Free repair by doing one review set. Neutral wording after a miss |
| **Notifications** | Yancey & Settles 2020, KDD [L] — [Duolingo Research](https://research.Duolingo.com/papers/yancey.kdd20.pdf) | Not opened | Company study | Unverified | Max 1 reminder a day at a time the user picks; rotate 5 to 8 templates; stop after 5 ignored |
| **Habit formation** | Lally et al. 2010 [L] — [UCL news](https://www.ucl.ac.uk/news/2009/aug/how-long-does-it-take-form-habit). Gollwitzer & Sheeran 2006 [U] | Recalled, unverified: median about 66 days with a very wide range; if-then plans d about .65 | Self-report habits, not study apps | Moderate, check | Onboarding asks: "After ___, I will study at ___." Keep support strong for 10 weeks, not 21 days |
| **Self-determination, overjustification, microlearning, sleep, cognitive load, worked examples** | Not opened [U] | None | | Unverified this session | Use as design sense only; do not print claims |

#### 1f. Do apps and AI partners work?

| Claim | Key papers | Main number | Limits | Strength | What it means for us |
|---|---|---|---|---|---|
| **Duolingo vs class** (partly company funded) | Kim, Payant, Skalicky & Namkung 2026, DOI 10.1017/S0272263126101521 [V] — [Cambridge](https://www.cambridge.org/core/product/68C0E7E296669798089C84CDC7F3BB9E/core-reader) | Beginner French, one semester. Class 58, Duolingo 65, both 60. Similar gains on nearly every measure. App minutes mostly did not predict gains | Not randomised; Duolingo group was older (mean 42) and more educated; heavy attrition (203 recruited, 60 analysed in the combined group); funded by Duolingo's programme | Moderate | Apps can work for people who stay. Time spent is a poor success metric; measure recall |
| **Duolingo reading and listening** (company authors) | Jiang, Rollinson, Plonsky, Gustafson & Pajak 2021, Foreign Language Annals 54(4) [V] — [NAU](https://experts.nau.edu/en/publications/evaluating-the-reading-and-listening-outcomes-of-beginning-level-/) | 225 US adults who finished the beginner course: reading Intermediate Low, listening Novice High, similar to fourth-semester students | Finishers only, no speaking or writing. Spanish and French, not Japanese | Weak to moderate | Listening lagged reading, so give listening its own daily slot |
| **Loewen 2019 / 2020, Vesselinov, Babbel, Busuu, Lin & Lin 2019, Chen 2020, Burston** | Loewen et al. 2019 "a Duolingo case study" [L] — [Cambridge](https://cambridge.org/core/services/aop-cambridge-core/content/view/A4D7C8F71782A37D258C19F357DDBCBE/S0958344019000065a.pdf/mobileassisted_language_learning_a_duolingo_case_study.pdf); others [U] | Not checked | | Unverified | Do not quote |
| **AI and dialogue partners for speaking** | Hou & Min, DOI 10.1017/S0958344025100268 [V] — [Cambridge](https://www.cambridge.org/core/product/31847710516602398819C5E594038E7B/core-reader) | 16 studies, 89 effects, g = .61 (CI .34 to .89). Goal-based tasks large, open chat medium, form drills small and not significant. Beginners large. Correction on or off made no significant difference | 15 of 16 studies had under 60 learners; signs of publication bias; English and Chinese papers only | Moderate | Scenario missions with a goal ("order ramen, ask the price"), 4 to 6 turns, only N5 words, voice plus text. Not a grammar drill bot |

#### 1g. Myths

| Myth | Status | Rule |
|---|---|---|
| Teach to "visual / auditory" learner type | Pashler et al. 2008 [L] — [PubMed](https://pubmed.ncbi.nlm.nih.gov/26162104/). Recalled conclusion: no adequate evidence for matching teaching to style | No learner-type quiz. Give everyone all modes |
| "We remember 10% of what we read" | [U] No source opened | Never print |
| Learn new words while asleep | [U] No source opened | No sleep-audio feature claims |
| 21 days to form a habit | UCL has a page titled as busting this myth [L] — [UCL blog](https://blogs.ucl.ac.uk/bsh/2012/06/29/busting-the-21-days-habit-formation-myth/.) | No "21-day" promise |

### Inferences
- Picture mnemonics are popular in kana apps, but the one kana study opened found no delayed benefit. Users who already read a non-Roman script (for example Devanagari) resemble the group that saw no gain even immediately. That comparison is mine, not the paper's.
- Ear training at 3 minutes a day reaches 400 minutes in about 19 weeks; at 2 minutes, about 29 weeks. So about 3 minutes a day fits a 24-week plan.
- Most character studies are on Chinese learners. Transfer to kana and N5 kanji is likely but not shown here.

### Gaps
- Not opened: every [L] and [U] row above. Highest value to check next: Rowland full text (g), Kim & Webb journal version (g), Goo 2015, Jeon & Day 2016, Uchihara 2019, Yancey & Settles 2020, Lally 2010, Pashler 2008.
- No opened study on: kana first vs romaji, pitch accent for beginners, Heisig-style kanji outcomes, ideal session length, leaderboards alone, or Japanese learned through an app.
- Scholarly databases (Crossref, OpenAlex, Semantic Scholar) were not reachable from the shell, and three pages (Scinapse, Hawaii repository, CiNii) returned no content.

## 2. What are the top 12 methods by evidence and feasibility?

### Takeaway
Build items 1 to 6 for launch. Items 7 to 12 add value but should not delay it.

### Cited Findings
Scores are my judgement (1 to 5). Sources are in section 1.

| Rank | Method | Evidence | Easy to build | Score | Note |
|---|---|---|---|---|---|
| 1 | Recall instead of recognise | 5 | 5 | 25 | Core of every exercise |
| 2 | Spaced review with FSRS | 5 | 5 | 25 | Open-source library |
| 3 | Multi-voice listening discrimination | 5 | 4 | 20 | Needs 3 to 4 recorded voices |
| 4 | Hint, retry, then explain | 4 | 5 | 20 | Cheap and rare in rival apps (rarity not checked) |
| 5 | Short explicit grammar card | 4 | 5 | 20 | Numbers need checking |
| 6 | Avoid related-word clusters | 3 | 5 | 15 | Only a content ordering rule |
| 7 | Write for shape, type for sound | 4 | 3 | 12 | Canvas plus stroke data |
| 8 | Goal-based AI scenarios | 3 | 4 | 12 | Limit to N5 words |
| 9 | Forgiving streak and weekly goal | 3 | 4 | 12 | Helps return, not learning |
| 10 | Mini-stories and graded reading | 3 | 4 | 12 | Reuses known words |
| 11 | Mix confusable items | 3 | 4 | 12 | Only after first teaching |
| 12 | Picture mnemonics | 2 | 4 | 8 | Fun hook, weak lasting effect |

### Inferences
- Gamification is a wrapper, so it is not ranked as a learning method.

### Gaps
- No head-to-head trial ranks these methods against each other.

## 3. What should an 8-minute lesson look like?

### Takeaway
Start with old items, teach a little, recall it several ways, use it once in a scene. No opened study proves that 7 to 10 minutes is the best length; it is a practical choice.

### Cited Findings
| Minute | Step | Detail | Based on |
|---|---|---|---|
| 0:00 to 1:30 | Warm-up recall | 8 to 10 due reviews, mixed types | Spacing, retrieval |
| 1:30 to 3:00 | Learn | 4 to 5 new words, or 2 words plus 1 kanji, or 1 grammar card. Picture, audio, one sentence. Max 2 from one meaning set | Clustering study |
| 3:00 to 4:30 | First recall | Each new item twice without help, after 2 or more other items. Hint, retry, then answer | Rowland; Lyster & Saito |
| 4:30 to 5:30 | Ear game | 10 to 12 "which did you hear" trials, 3 to 4 voices, mixed speed | HVPT; Hirata |
| 5:30 to 6:15 | Write or type | New character: 2 traces, 1 from memory. Then type its reading | Guan 2011 |
| 6:15 to 7:30 | Mini scene | 3 to 4 line dialogue or story using today's items; pick or say one reply | Dialogue meta-analysis |
| 7:30 to 8:00 | Exit check | 3 quick recalls, then "you can now order a drink". Show words remembered, not only XP | Retrieval |

### Inferences
- Ear training inside the lesson is about 1 minute. To reach about 3 minutes a day, add a 2-minute ear round to the daily review session.
- Weekly rhythm: 5 lesson days, 1 story and AI scenario day, 1 light review day.

### Gaps
- Test 6, 8 and 12 minute versions on real users. Measure recall 7 days later.

## 4. How should the scheduler be set up for 24 weeks, and what is the daily load?

### Takeaway
Use FSRS at 0.90 target retention with a 45-day maximum gap. Expect about 9 minutes a day with one card per item, or about 13 minutes with two cards per item (peak about 18), on top of any story or AI time.

### Cited Findings
**Settings**

| Setting | Value | Why |
|---|---|---|
| Algorithm | FSRS-6, default weights | Personalise after about 1,000 reviews per user (my threshold) |
| Desired retention | 0.90 default; "light mode" 0.85 | Package default is 0.90. Avoid 0.95 |
| Maximum gap | 45 days | Every item is seen again before the exam. Adds about 10% reviews [SIM] |
| Same-day steps | One repeat in lesson, one at exit check | First real gap is next day or later |
| Cards per item | Start with 1 (see or hear, then recall meaning). Add production card after 7 days for grammar and the top 300 words | Controls load |
| New items | Weeks 1 to 3: 4 to 5 kana a day. Weeks 2 to 20: 5 to 6 words, about 1 kanji, under 1 grammar point a day. Weeks 21 to 24: none | Leaves 4 weeks for review and mock tests |
| Daily cap | 100 reviews. Spread any backlog over 7 days, most overdue-at-risk first | Stops pile-ups |
| Grading | Automatic: wrong = Again; right after hint = Hard; right = Good; no self-rating | Simpler for beginners |

**Simulated load [SIM]** (972 items: 700 words, 100 kanji, 80 grammar, 92 base kana; 168 days)

| Cards per item | Target | Total reviews | Average per day | Busiest week per day | Average minutes | Busiest week minutes | Average recall at day 168 |
|---|---|---|---|---|---|---|---|
| 1 | 0.85 | 3,772 | 22 | 32 | 7.3 | 9.9 | 92% |
| 1 | 0.90 | 4,987 | 30 | 41 | 8.3 | 10.8 | 95% |
| 1 | 0.95 | 7,974 | 47 | 66 | 10.7 | 13.7 | 98% |
| 2 | 0.85 | 7,840 | 47 | 67 | 10.6 | 13.9 | 92% |
| 2 | 0.90 | 10,153 | 60 | 86 | 12.4 | 16.5 | 95% |
| 2 | 0.95 | 15,420 | 92 | 131 | 16.6 | 22.3 | 98% |
| 1 | 0.90, 45-day cap | 5,499 | 33 | 45 | 8.7 | 11.2 | 97% |
| 2 | 0.90, 45-day cap | 11,089 | 66 | 98 | 13.1 | 18.0 | 97% |

- Going from 0.90 to 0.95 costs about 52 to 60% more reviews. Going down to 0.85 saves about 23 to 24%.
- Gaps if always correct at 0.90: 2, 11, 46 days, then capped at 45.
- Assumptions: 8 seconds per review, 45 seconds per new item, first answers 70% good, 20% hard, 10% wrong, no missed days, FSRS default forgetting curve is true, two cards of one item treated as independent. Real users will forget more and miss days, so plan for 20 to 30% extra (my margin).

### Inferences
- Total daily plan: one 8-minute lesson plus one 5 to 10 minute review session. Lesson warm-up reviews count toward the daily total, so the two overlap.
- 24 weeks from 23 December 2026 ends on 9 June 2027.

### Gaps
- FSRS defaults come from general flashcard users, not Japanese beginners. Re-fit on your own logs.
- The predicted recall is for flashcards. It is not a predicted JLPT score.

## 5. What should the app not do?

### Takeaway
Do not punish missed days, do not reward empty taps, and do not print claims that lack a checked source.

### Cited Findings
1. **No streak punishment.** A broken visible streak lowers later engagement, and self-blame makes it worse ([Silverman & Barasch](https://udspace.udel.edu/items/42ce576b-8e1f-429a-8541-e29e48dbcfbb)). No sad mascot, no guilt text, no paid streak repair.
2. **No leaderboard by default.** Competition with teamwork beat competition alone on behaviour ([Sailer & Homner](https://link.springer.com/article/10.1007/s10648-019-09498-w)). Offer opt-in, small, weekly-reset groups.
3. **No promise that games raise motivation.** That effect was not significant in stricter studies (same source).
4. **No success metric based on minutes.** App minutes mostly did not predict gains ([Kim et al. 2026](https://www.cambridge.org/core/product/68C0E7E296669798089C84CDC7F3BB9E/core-reader)). Track 7-day and 30-day recall.
5. **No full colour, family or counter set in one lesson** ([Pérez-Serrano et al.](https://www.ncbi.nlm.nih.gov/pmc/articles/PMC9556891/)).
6. **No autoplay stroke animation with coloured parts** ([Hou & Jiang](https://pmc.ncbi.nlm.nih.gov/articles/PMC9403612)).
7. **No claim that expanding gaps teach better than equal gaps** ([Kim & Webb](https://ir.lib.uwo.ca/etd/8600/)).
8. **No claim that kana pictures give lasting memory** ([Matsunaga](https://jpf.repo.nii.ac.jp/record/337/files/Sekai13_matsunaga.pdf)).
9. **No single-voice or single-speed listening drills** ([HVPT meta-analysis](https://www.cambridge.org/core/product/6ABB8C1F32D88D53EA8D05A4565E76F6/core-reader); [Hirata](https://www.isca-archive.org/interspeech_2006/hirata06_interspeech.html)).
10. **No AI grammar-drill bot as the main speaking feature** ([Hou & Min](https://www.cambridge.org/core/product/31847710516602398819C5E594038E7B/core-reader)).

### Inferences
Design ethics rules without an opened study behind them: no hearts or energy that block practice after mistakes; no countdown scarcity on learning content; no more than one reminder a day; no learning-style quiz; no sleep-learning claims; no romaji left on by default after the kana unit.

### Gaps
- No study was opened on hearts or energy systems, paid streak freezes, or loss-framed notifications in language apps.
