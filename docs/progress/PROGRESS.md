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

## Where the app stands

The engine works and is tested, but the screens are still empty. This is the home screen today. The lesson player is next.

<img src="img/w-04-shell-0.png" width="300">
