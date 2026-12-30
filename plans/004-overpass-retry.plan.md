---
brief: brief/004-overpass-retry.md
branch: 004-overpass-retry
date: 2026-12-30
---

# Retry busy servers, and fail only when the data is too old — Plan

## Context

Both Overpass servers can be too busy at the same moment, and the data job then
gives up in about a second. That marks the Pages run as failed, although the site
stays up with a file that is fresh enough. The job will ask both servers in up to
three rounds, 30 seconds apart. If all rounds fail, the run fails only when the
published file is getting too old. Bugs and failed installs still fail the run at
once.

The data is also fetched only by the nightly run, or one started by hand. A push
publishes the app with the pharmacy file already on the site, so an app change no
longer depends on the servers. It stays one workflow, because each Pages deploy
replaces the whole site: every run needs both the app and a file.

## Affected files

- `data/src/overpass.ts` — rounds, the time limit, `ServerError`, status 400
- `data/src/main.ts` — exit code 75 when no server gave a usable answer; the text
  of the warning
- `data/src/checkAge.ts` — new: passes or fails by the age of the earlier file
- `data/package.json` — new script `check-age`: `node src/checkAge.ts`
- `data/src/overpass.test.ts`, `data/src/job.test.ts`, `data/src/main.test.ts`,
  and the new `data/src/checkAge.test.ts`
- `.github/workflows/pages.yml` — fetches only when not started by a push, passes on
  the exit code, checks the age, and has longer limits
- `brief/004-overpass-retry.md` — the new item 8, committed together with this plan
- `CLAUDE.md` — the `Errors:` and `Logging:` lines

`job.ts`, the web app and the file's format don't change.

## Design

### Asking the servers (`overpass.ts`)

- `fetchElements()` still returns `{ server, elements, failures }`. It runs at most
  3 rounds. Each round asks the servers in today's order, and the first good answer
  ends the run. It waits 30 seconds before rounds 2 and 3, not after the last.
- **Waiting** uses the global `setTimeout` in a promise, because Vitest's fake timers
  can control that one.
- **`class ServerError extends Error {}`** is thrown for every failure of a server:
  no connection, a time limit, an error status, not JSON, a `remark`, no list, or
  fewer than 700 pharmacies. The loop catches only `ServerError` and rethrows
  anything else at once.
- **Status 400** throws a plain `Error`: `<name> says that the query is invalid
  (status 400)`. No other server is asked and there is no retry.
- **The round** is added where the error is collected:
  `new Error('Round 2', { cause: err })`. Pino prints this as "Round 2:
  Private.coffee answered with status 504" (checked), also in `aggregateErrors`.
- **All rounds fail:** the same `AggregateError` as today, now with six errors.
- **Time limit per try:** 60 seconds for everything, with the body:
  `AbortSignal.timeout(60_000)`. There is no limit for the start of the answer,
  because the headers arrive only just before the body ends (see the brief).

### Telling a server failure from others

`main.ts` sets exit code **75** if the error is an `AggregateError`, and otherwise 1.
75 is the usual code for "temporary failure, try again later" (`EX_TEMPFAIL`). Only
`fetchElements` throws an `AggregateError` that reaches `main.ts`. npm passes the
code on (checked).

### The age check (`checkAge.ts`)

- It reads `dist/pharmacies.json`, relative to the working directory as in `main.ts`.
- **Limit:** the file must still be at most 7 days old 26 hours from now: the next
  daily run, plus 2 hours for a late start and the run itself. So it passes up to
  5 days 22 hours. The 7 days are written as in `web/src/OldDataNotice.tsx`, with a
  comment that names that file, because the parts share no code.
- **Passes:** exit 0 and one line on stdout, which GitHub shows on the run's page:
  `::warning::No Overpass server gave a usable answer, so the app was published with
  the earlier pharmacy file. Its data is 1.2 days old.`
- **Too old:** the same text as `::error::`, ending `…, which is too old.`, and exit 1.
- **No valid `fetchedAt`:** throws an `Error` that says so. Nothing catches it, so
  Node prints it and exits 1.

### The workflow (`pages.yml`)

- "Fetch the pharmacies" gets `if: github.event_name != 'push'`, so it runs on the
  schedule and by hand.
- `data/**` leaves the push trigger's `paths`: such a push would only publish the same
  file again.
- "Fall back to the published pharmacies" becomes "Use the published pharmacies", with
  `if: steps.data.outcome != 'success'`. That covers both a skipped and a failed fetch.
  The `curl` command stays. If it fails, nothing is deployed and the run fails, as
  today.
- "Fetch the pharmacies" also gets `timeout-minutes: 10` (three rounds take 7 at most,
  plus the install), and the job's limit goes from 15 to 20. Its script:

  ```bash
  npm --prefix data ci --omit=dev
  npm --prefix data start || {
    code=$?
    echo "exit-code=$code" >> "$GITHUB_OUTPUT"
    exit "$code"
  }
  ```

- Deploying stays as it is.
- The last step is replaced by two, both after the deploy:
  - **Report a failure of the job:** if `steps.data.outcome == 'failure' &&
    steps.data.outputs.exit-code != '75'`: an `::error::` that the job failed for
    another reason than the servers and that the earlier file was published; exit 1.
  - **Check the age of the earlier pharmacies:** if `steps.data.outcome == 'failure'
    && steps.data.outputs.exit-code == '75'`: `npm --prefix data run --silent
    check-age`.
- Neither runs after a push, because the outcome is then `skipped`. The nightly run
  watches the data's age.
- A failed install or a step that runs out of time sets no `exit-code`, so it counts
  as "another reason". Anything unknown fails the run.
- The comment at the top of the file is updated.

## Work order

1. `Limit the start and the whole answer`: the two signals replace the 120 seconds —
   test: `overpass.test.ts`: `asks the second server when the first does not start to
   answer in 10 seconds`, `gives each server 60 seconds for the whole answer`
   (replaces `gives each server 120 seconds`), `does not cut off an answer that
   started in time`
2. `Fail at once on an invalid query`: `ServerError`, and the plain `Error` for
   status 400. The same commit updates the `Errors:` line in `CLAUDE.md` — test:
   `overpass.test.ts`: `rejects at once when a server says that the query is invalid`
3. `Ask again after 30 seconds`: the rounds, the round in each error, and the
   warning's text, now "Overpass server failed". The same commit updates the
   `Logging:` line — test: `overpass.test.ts`: `asks both servers again after 30
   seconds`, `rejects with the errors of all three rounds`; `main.test.ts`: the
   failed fetch, now with six `aggregateErrors` that name their rounds
4. `Give server failures their own exit code`: the same commit updates the `Errors:`
   line — test: `main.test.ts`: `exits 75 when no server gives a usable answer`
   (today's failed fetch test, renamed), `exits 1 when the query is invalid`
5. `Check the age of the earlier file`: `checkAge.ts` and its script. The same commit
   adds its output to the `Logging:` line — test: `checkAge.test.ts`: `passes and
   gives the age when the file is recent enough`, `fails when the file will be too
   old before the next run is done`, `fails when the file has no valid date`
6. `Fetch only at night, and use the exit code and the age`: `pages.yml` — test: none: no
   behaviour change that can be tested here, because the workflow runs only on GitHub
7. `Give a slow answer its 60 seconds`: added in Ship. Step 1's limit of 10 seconds for
   the start cut off good answers, so it goes, with its two tests — test:
   `overpass.test.ts`: `waits for an answer that starts late`

### Notes for the tests

- Existing tests where every server fails now meet the 30-second waits. In
  `overpass.test.ts` and `job.test.ts`, fake `setTimeout` and `clearTimeout` too, and
  advance with `vi.advanceTimersByTimeAsync`. Attach the `rejects` expectation before
  advancing.
- `stubServers` in `overpass.test.ts` has to take any number of answers.
- Expected `failures` become `Round 1` errors with the server's error as `cause`.
- `main.test.ts` starts a real process. Give it `--import` with a `data:` URL that
  turns a 30-second `setTimeout` into 0 (checked), so production code needs no
  setting for tests. The invalid query test replaces `fetch` the same way.
- `checkAge.test.ts` starts the script in a temporary folder, with a `fetchedAt`
  5 days 21 hours old (passes) and 5 days 23 hours old (fails).

## Assumptions

Decided by the user on 2026-12-30:

- A 2-hour margin on the age limit — otherwise the first failed run could come just
  after the page starts to warn.
- Status 400 fails the run at once — it means that our query is wrong.
- A push doesn't fetch the data, within the same workflow — fresh data at each app
  publish has little benefit, and a separate workflow would need another place to
  store the file.

Decided by the user in Ship, on 2026-12-30:

- No limit for the start of the answer — the servers send their headers after 16 to 31
  seconds. A server that never answers now takes 60 seconds, and three rounds still
  take 7 minutes at most.

Decided by this plan:

- A run started by hand fetches the data — it is the way to refresh it at once.
- A merge that changes only `data/` starts no run — its effect shows after the next
  night, or a run started by hand. That is needed when the app reads a new field.
- Exit code 75 answers the brief's open question — it needs no log parsing, and
  anything without that code counts as a real failure.
- The 24 hours are counted from now, not to 03:23 UTC — simpler, and a run started by
  hand during the day only gets a little stricter.
- Other 4xx answers, such as 403 and 429, count as server failures — they are about
  access or load, not about the query.
- The age check is TypeScript in `data/`, not shell in the workflow — so it can be
  tested.
- 10 minutes for the step and 20 for the job — 7 for the rounds, and room for the
  installs, the build and the deploy.

## Contracts

Both are already decided; the brief's change extends them:

- Errors: failures of a server are thrown as `ServerError`. `overpass.ts` catches only
  those, to ask the next server or start the next round. `main.ts` exits 75 if no
  server gave a usable answer, and 1 for anything else. `checkAge.ts` exits 1 if the
  file is too old, and lets its errors end the process.
- Logging: one `warn` for each failed try when a later one worked, naming its round.
  `checkAge.ts` doesn't log: it writes one GitHub annotation to stdout.

## Tests

- New: as named in steps 1–5
- Updated: in `overpass.test.ts`, the time limit test, `rejects with both errors when
  both servers fail` and the expected `failures`; in `job.test.ts`, `keeps the old
  file when there are too few pharmacies` and the failures' messages; in
  `main.test.ts`, the failed fetch
- Failure cases: a server that doesn't finish its answer in time → the next
  one is asked; all three rounds fail → exit 75, one error line, old file untouched;
  status 400 → exit 1, no retry; an earlier file that is too old or has no date →
  exit 1
- Verification command: `npm --prefix web test && npm --prefix data test`, then
  `npm --prefix web run test:e2e`. Also `npm --prefix data run typecheck`, and
  `npm --prefix web run lint && npm --prefix data run lint`

## Docs

- Update: `docs/subsystems/pharmacy-data/README.md` — "How the job works" (exit
  codes, logs), "The servers" (rounds, the time limit, status 400, "No server is asked
  twice"), "Publishing" (what each kind of run does, limits, the age check, when a run
  fails), and `checkAge.ts`
  in its `sources`
- Update: `docs/content-plan.md` — `data/src/checkAge.ts` in the entry points table,
  and what `pages.yml` does there
- Update: `docs/architecture.md` — "Parts" says that the workflow publishes "when
  either part changes"

## Proof

1. `cd data && NODE_USE_ENV_PROXY=1 HTTPS_PROXY=http://127.0.0.1:1 NO_PROXY= node src/main.ts; echo "exit $?"`
   — takes a minute, because of the two waits; one error with six errors under
   `aggregateErrors`, two for each of rounds 1 to 3, then exit 75
2. `cd data && node --import 'data:text/javascript,const real=fetch;let n=0;globalThis.fetch=(...a)=>++n<3?Promise.resolve(new Response("busy",{status:504})):real(...a)' src/main.ts`
   — both servers are made busy in round 1 only: two "Round 1" warnings, then the
   finishing line with a server and about 786 pharmacies. It needs a real server to
   answer in round 2 or 3
3. `d=$(mktemp -d) && mkdir "$d/dist" && echo "{\"fetchedAt\":\"$(date -u -d '5 days ago' +%FT%TZ)\"}" > "$d/dist/pharmacies.json" && s="$PWD/data/src/checkAge.ts" && cd "$d" && node "$s"; echo "exit $?"`
   — a warning, 5.0 days, exit 0
4. `d=$(mktemp -d) && mkdir "$d/dist" && echo "{\"fetchedAt\":\"$(date -u -d '6 days ago' +%FT%TZ)\"}" > "$d/dist/pharmacies.json" && s="$PWD/data/src/checkAge.ts" && cd "$d" && node "$s"; echo "exit $?"`
   — an error, 6.0 days and too old, exit 1
5. None — item 3's output shows it
6. None — the output of items 1 and 2 shows it
7. `cd data && node --import 'data:text/javascript,globalThis.fetch=async()=>new Response("bad",{status:400})' src/main.ts; echo "exit $?"`
   — one error, that the query is invalid, at once, then exit 1
8. None — the workflow deploys only from `master`, so it is checked after the merge,
   below

## After the merge

The merge changes `pages.yml`, so it starts a push run. Check that it passes, that
"Fetch the pharmacies" was skipped, and that the published `fetchedAt` hasn't changed.

Then start a run that fetches, with `gh workflow run pages.yml`, and check that:

- the run passes. If it used the earlier file, its page shows the warning with the
  age.
- `gh run view <id> --log | grep -E 'Region|pharmacy data job'` names the server.
  This also closes the last item of `003-overpass-fallback` once a run on AWS has
  fetched fresh data; a passed run alone no longer proves that.

The workflow's branch for "another reason" can't be tried without breaking `master`.
Read its conditions with care in the review.

## Risks / rollback

- **A waiting nightly run can be cancelled.** GitHub keeps one waiting run per
  `concurrency` group, so a push that arrives while the nightly run waits for another
  run replaces it. The data is then a day older, and the next night fetches it. It
  needs two pushes around 03:23 UTC, so the plan accepts it.

## The brief's new item

Added to "What done looks like" in `brief/004-overpass-retry.md`:

> 8. Only the nightly run, or one started by hand, asks the servers. A push publishes
>    the app with the pharmacy file that is already on the site.

---

**Next stage:** run `/sdlc`.
