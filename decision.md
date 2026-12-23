# Decisions, prompts and discussion

Everything decided for this project, newest at the bottom of each list. Add to it, never rewrite it. A changed decision gets a new row that names the old one.

## 1. What the owner asked for

Prompts are copied as written. Secrets are removed.

**P1, 23 December 2026, research (shortened record).** Learn Japanese and build a playful web app like Duolingo, later mobile. N5 in depth now, N3 later. Collect all resources, links and PDFs. Act as a staff engineer, research and experiment, use several agents. Study competitors in depth, learning psychology with papers, and different learning methods.

**P2, 24 December 2026**

> it is not about me it is in general about n5 their is no such timeline, what we are targeting is learning n5 japanese in as less time as possible with practical knowledfe implementing different learning technique to learn and retain things fast and effective
>
> * real conversation also example of each level (currently n5) , fun implementation
> * real conversation example of different professional fiedld, priority given to the software development role
> * You are the one who fill review japansese, you take form reliable sources, book etc (attach) reference and everything

**P3, 24 December 2026**

> * Now start detailed plan.md with steps and everything and in detailed fashion step by step dividing and explaining in each component in detail
> * make plans for both web and android app
> * make in depth plan dividing into smaller task and everything
>
> https://github.com/nthapa000/ECC
>
> * note: claude will push in github but with my credential not as co authored by claude
>
> here is one skill repository if you think anyting useful pic from here ya that it

**P4, 24 December 2026**

> so create a zip for me

> include all resource needed in it ohkay

> also in zip please add research playbook

**P5, 24 December 2026, Hindi through Sarvam (setup steps left out, key removed)**

> i want to use sarvam ai since i am getting some ---> I feel we can convert japanese to hindi or somethign like that or maybe use it in someway, or maybe for a japanese sentence we maybe have hindi or english etc equivalent (other local language ) --> so that we can map easily etc

Answers to the follow-up questions:

> what i meant was like converting maybe english to hindi but in web app we will show user like that given japanese text direct hindi translation / speech (conversion) (audio) . We can do maybe one time etc leaving this to you

> you just put the command in the zip(plan.md) and then i will put the api keys in .env file rest you cna handle

**P6, 24 December 2026, build it**

> * create a folder in desktop/ai called learn_japanese_the_easy_way
> * unzip the zip file inside this folder
> * push the code in github (private repository)
> * and task working on the code task by task , push on each task(commit on each sub task) , follow the test centric approach so that if their is any error you can correct yourself
> * decision.md: Maintain to ensure that each and every decision and discussion you did or decision or prompt everything is stored for the future reference
> * status.md is stored to maintain the status of the project
> * ask for me sarvam ai api key early ( i mean to insert in .env)
> * all pushing of code testing , pr review everythign will be done by you on my name, no need to ask for permission
> * this repository is for the web app
> * make another for mobile app, but this is something after the web app work is completed
> * keep ui simple but interactive and easy to use , with good color choice, i am sure you must have made all these decision already

## 2. Decisions

| No. | Decision | Why | From |
|---|---|---|---|
| 1 | The course is N5 in general: no personal plan, no dates | Asked for | P2 |
| 2 | Content is data. N4 later means new files, not new code | One engine to test | Plan |
| 3 | Every answer goes in a log that is never edited. Cards, streak and progress are worked out from it | Two offline devices can merge, and a bug can be repaired | Plan |
| 4 | Lessons, checking and review timing work offline, with rules and no AI | Same answer every time, no cost | Plan |
| 5 | FSRS, 90% recall target, longest gap 45 days | Tested with the real library, gaps are in plan.md 10.5 | Plan |
| 6 | Scenes run in four takes: watch, choose, build, from memory, then an encore | Help shrinks each time, which research supports | Plan |
| 7 | Claude reviews the Japanese and names its sources | Asked for | P2 |
| 8 | Commits carry only the owner's name. A setting, a git hook and a check on GitHub refuse an AI credit line | Asked for | P3 |
| 9 | Hindi is made once from the English with Sarvam and stored as files | Sarvam does not take Japanese, and the key must never reach the app | P5 |
| 10 | Android comes later in a second repository. This one is the web app | Asked for. This replaces the plan's single repository, so tasks with an A number do not run here | P6 |
| 11 | Claude pushes, opens, reviews and merges pull requests here without asking | Asked for. The checks must still be green | P6 |
| 12 | Merge commits, not squash, so each sub-task commit stays visible | "commit on each sub task" | P6 |
| 13 | TypeScript 6.0.3, not 7 | The lint tool does not accept 7 yet | Plan |

## 3. Discussion worth keeping

- **Sarvam and Japanese.** Its translation lists 22 Indian languages and English, not Japanese. Japanese is only a source language in its dubbing service.
- **The first Sarvam key was pasted in a chat.** It was never used or stored here. A new key goes only in `.env`.
- **The starter Japanese voice is robotic.** It reads correctly, and it is there so the app can be built and tested. C-04 replaces it.
