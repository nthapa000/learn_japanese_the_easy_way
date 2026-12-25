# Release list

Go down it in order. No live site exists yet, so the host steps have not been tried.

## 1. Checks

- [ ] The check on GitHub is green for the commit being released.
- [ ] `pnpm check`, `pnpm rules` and `pnpm e2e` pass. The browser tests run under the same safety headers the host sends.
- [ ] On the preview address, `curl -I <address>/` shows `content-security-policy`, and the browser console shows nothing refused.
- [ ] A new outside address the app must call (the server, crash reports) is added to `app/headers.ts`, which writes the header file of every host. Without it the browser refuses the call.

## 2. Copy of data

- [ ] Server, once there is one: `pg_dump --data-only --table=public.events "<database address>" > events-<date>.sql`. Keep it off the repository, it holds learners' answers.
- [ ] A new file in `supabase/migrations` is applied only after that copy. Migrations are not undone by going back, so the old app must still work with the new table.
- [ ] Learners' data is on their devices and a release does not copy it. If this release changes how it is saved (`app/src/store.ts`, or a new kind of action), open data made by the new build with the old build first.

## 3. Version note

- [ ] Add a row below: date, commit (`curl <address>/version.txt` after the release), what changed, and whether saved data changed.
- [ ] Tag it: `git tag web-<date> <commit>` and push the tag. A release needs the owner's yes.

## 4. Way back

Aim: under five minutes.

1. GitHub, Actions, `deploy`. Open the run of the last good commit on `main` and press "Re-run all jobs". It puts that commit back. Azure Static Web Apps has no rollback button.
2. `curl <address>/version.txt` shows the old commit.
3. If that run is gone: revert the bad merge on `main`, and the deploy runs by itself.

What a learner sees: a device that already took the bad release keeps it until "Update now" is pressed on the home screen, or until every tab of the app is closed and it is opened again (sometimes twice). If the bad release breaks the home screen, only closing works.

## Releases

| Date | Commit | What changed | Saved data changed |
|---|---|---|---|

## First time on Azure

- [ ] Azure portal: create a Static Web App, Free plan, deployment source "Other".
- [ ] Copy its deployment token into the repo secret `AZURE_STATIC_WEB_APPS_API_TOKEN`.
- [ ] Re-run the last `deploy` run on `main`.
- [ ] Open the address and `/welcome`, then run the checks in section 1.
- [ ] "Custom domains": add the domain and make the DNS record Azure shows.

