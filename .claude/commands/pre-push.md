---
description: Checklist before pushing a branch
---
Report PASS, FAIL or N/A for each:
1. Only files the branch's tasks need have changed.
2. `pnpm check` passes. `pnpm e2e` passes if a screen changed.
3. Tests were written first and none were weakened or skipped.
4. `python tools/content/check.py` passes if content changed.
5. No key, `.env` content or personal data in the diff or the PR text.
6. `sh tools/credit.sh origin/main` is clean.
7. decision.md and status.md are up to date.
