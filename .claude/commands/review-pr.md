---
description: Strict review of a pull request by a reviewer who did not write it
argument-hint: <PR number>
---
Review pull request **#$ARGUMENTS** as a strict, independent reviewer who did not write it. Read everything fresh.

1. Gather: the PR title, body and checks (`gh api`, read only), and `git diff origin/main...<branch>`.
   Read the PR's tasks in plan.md, decision.md and status.md. Do not raise a logged decision again,
   or work a later task covers (name the task if you mention it).
   If the PR has earlier review comments, check those findings are fixed, then review only new commits.
2. Check in this order, with `file:line` for every finding:
   - **Scope:** only what the named tasks need.
   - **Learning rules:** plan.md section 10. The log is never edited; particle, tense, long vowel and small っ are never forgiven.
   - **Japanese:** no line written or changed without a source (content/pack/REVIEW.md).
   - **Layers:** `core` has no screen, device or clock; only `platform` touches speech, sound and storage backup.
   - **Failure handling:** bad or missing data, empty lists, offline, clock changes.
   - **Tests:** cover the flow and the edge cases, none weakened, CI green.
   - **Screens:** 360 px, dark theme, 200% text, keyboard, contrast, plain words.
   - **Safety:** no key, `.env` content or personal data anywhere.
   - **Commits:** any AI credit line is Should fix.
   - **Decisions:** new choices are in decision.md with options, pick, reason and cost.
3. Verify each finding by reading the code or running it. Do not report a suspicion. Check the fix would work.
4. Group findings:
   - **Blocking** or **Should fix:** only if it breaks real behaviour, leaks something, breaks a plan rule,
     fails a test or a machine-dependent test, or is costly to fix later. At most 5 per round, worst first.
   - **Nit:** anything else, one line each, last. Never blocks.
5. End with a verdict: `Ready to merge` or `Fix first`.
6. Post every round as a comment from the owner's signed-in GitHub page, never with `gh` or the API.
   Post it before changing any code, the clean round too.
7. Fix every Blocking and Should fix with a failing test first, push, and review again.
   Merge only when a round finds none and the checks are green. After 3 rounds, stop and ask the owner.
