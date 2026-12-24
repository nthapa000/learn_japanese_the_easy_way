# Handover: Japanese learning app (25 December 2026)

Repository: github.com/nthapa000/learn_japanese_the_easy_way (private)
Laptop folder: C:\Users\NTC\Desktop\AI\learn_japanese_the_easy_way (not a git clone; never open its .env)

## Where it stands
- 43 of 85 web tasks are merged. main is at b2cc319 (PR #28).
- Read CLAUDE.md, status.md, decision.md, plan.md section 6 and docs/progress/PROGRESS.md.
- The agents from the previous chat are stopped.

## Open pull requests
- **#29, W-27 (all 43 scenes).** Review round 1 is posted: 1 Blocking (4 failing tests in e2e/src/meaning.spec.ts), 3 Should fix, 3 nits. Fixes are unfinished on wip/w-27, which also holds a merge of main.
- **#30, W-29 (settings).** Review round 1 is posted and the fixes are pushed (535e254). Still needed: merge after W-27, review round 2, then decision.md, status.md and PROGRESS.md.
  - Merge notes: keep W-29's romaji() in core/src/ja.ts. In Scene.tsx option buttons keep both `still` and Romaji. In core/src/home.ts keep W-27's reached() with W-29's home(..., daily). Do not show romaji twice in conversations.
  - Judgement calls to tell the owner: "Sound" mutes effects only; "English" is the meaning line in conversations; daily amount is 6 reviews per minute; a swapped review question is practice only.

## Unfinished branches (saved, NOT tested)
- wip/w-23: units 1 to 16 checked in the app
- wip/w-26: unit check and test-out
- wip/w-32: mascot and small sounds (must fit W-29's Sound switch and calm mode)

## After those
W-23 + W-28, W-24, W-25, W-30 + W-31, W-47, W-48, then B-01 to B-07, W-33 to W-37, exams (C-08 to C-11, W-38 to W-44) and the "Use it" tasks.

## Owner's rules
- No AI credit lines in any commit or pull request. Very important.
- Test first. One task per branch and pull request.
- Post every review round on the pull request. Merge only a clean round with green CI.
- Update decision.md (including reasoning), status.md and PROGRESS.md (after each PR).
- Up to 5 agents at once on independent tasks.
- Push, review and merge are pre-approved. Ask before force pushing, deleting data, paid services or packages over 20 KB.

## Waiting on the owner
- Confirm the six survival scenes: c_d02, c_d03, c_d04, c_d05, c_d06, c_d15.
- Whether long browser tests should also run on GitHub (change nothing until answered).
- Run `python tools\sarvam\make_hindi.py` once for the Hindi clips.
- Cloudflare account and a better voice.
- Android goes in a second repository, only after the web app is finished.
