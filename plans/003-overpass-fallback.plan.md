---
brief: brief/003-overpass-fallback.md
branch: 003-overpass-fallback
date: 2026-12-30
---

# A second Overpass server for the pharmacy data — Plan

## Context

The data job depends on one server, `overpass-api.de`, which refused both runs
from GitHub's AWS runners on 2026-12-30. The job will instead ask
Private.coffee, and VK Maps in the same run if that gives no good answer.
`overpass-api.de` is dropped: its
[usage policy](https://dev.overpass-api.de/overpass-doc/en/preface/commons.html)
lists apps for people other than mappers as problematic use, and the
[OpenStreetMap wiki](https://wiki.openstreetmap.org/wiki/Overpass_API) says it
is for the OSM community only. The wiki says that the other two may be used in
any project.

Measured on 2026-12-30 from a home connection:

| Server | Address | Result |
|---|---|---|
| Private.coffee | `https://overpass.private.coffee/api/interpreter` | 786 pharmacies in 15–24 s, but "too busy" (504, in 0.3 s) for part of a few minutes |
| VK Maps | `https://maps.vk.com/osm/tools/overpass/api/interpreter` | 786 pharmacies in 11–17 s |

Neither had been tried from AWS, so that came first (step 1). Results from
GitHub's runners on 2026-12-30, 11:12–11:15 UTC, run 52737990620:

| Job | Region | Private.coffee | VK Maps |
|---|---|---|---|
| 1 | `northcentralus` (Azure) | 504 in 0.8 s | 786 in 16.5 s |
| 2 | `westus3` (Azure) | 504 in 1.2 s | 786 in 16.7 s |
| 3 | `centralus` (Azure) | 786 in 45.2 s | 786 in 14.3 s |
| 4 | `us-west-2` (AWS) | 786 in 28.8 s | 786 in 15.0 s |
| 5 | `eastus2` (Azure) | 504 in 0.7 s | 504 in 1.0 s |
| 6 | `us-west-2` (AWS) | 786 in 24.4 s | 786 in 17.5 s |

Both servers accept AWS. No runner was in `us-east-1`, where
`overpass-api.de` refused the connection.

## Affected files

- `.github/workflows/overpass-check.yml` — temporary: added and deleted in
  step 1
- `data/src/overpass.ts` — the two servers, the fallback, the time limit, the
  User-Agent, and the minimum count, moved here from `job.ts`
- `data/src/job.ts` — uses the new result, and passes on the server's name and
  the failures
- `data/src/main.ts` — logs the server, and a warning for each failed server
- `data/src/overpass.test.ts`, `data/src/job.test.ts`, `data/src/main.test.ts`
- `CLAUDE.md` — the `Errors:` and `Logging:` lines

`pages.yml`, the query, the file's format and the apps don't change.

## Design

`fetchElements()` returns `{ server, elements, failures }`. It asks the servers
in order and returns the first good answer. `failures` holds the errors of the
servers tried before it, so it is empty on a normal run.

- **A good answer** passes today's checks and has at least 700 pharmacies.
  The count has to be checked per server, or a short answer from the first would
  end the run without trying the second.
- **Catching:** the loop over the servers catches an error and moves on. This is
  a real recovery, so `error-handling` allows it.
- **Both fail:** it throws the built-in `AggregateError`, with the message "No
  Overpass server gave a usable answer" and both errors in `errors`. Pino
  already logs those as `aggregateErrors`.
- **Messages** name the server, such as "Private.coffee answered with status
  504".
- **Time limit:** `AbortSignal.timeout(120_000)` per server. It has to cover
  reading the body too, so the read goes inside the same `try` as the `fetch`.
  Two servers take 4 minutes at most, within the workflow's 5.
- **User-Agent:** `phainder (+https://github.com/syyspe/phainder)`.
- **Logs:** `main.ts` writes one `warn` per entry in `failures`, with the error
  under `err`. The finishing line gains `server` and doesn't repeat the
  failures. If both servers fail, there is one `error` line and no `warn`.

## Work order

1. `Check the servers from AWS`: add the temporary workflow below, commit, push
   the branch and read the logs. Write each run's region and results into this
   plan, and delete the workflow in the same commit — test: none: no behaviour
   change
   - If both servers answer from AWS, go on.
   - If either refuses AWS, stop and ask the user: the choice of servers, or the
     brief's Windows runner, has to be reconsidered.
   - A 504 "too busy" is not a refusal: the connection worked.
   - If no runner was on AWS, run it again, up to three times, then ask the user.
2. `Name the project in requests`: the new User-Agent — test:
   `overpass.test.ts`: `names the project and its address in the User-Agent`
3. `Fall back to the second server`: the two servers, the loop, the
   `AggregateError` and the count check; `job.ts` uses `elements`. The same
   commit updates the `Errors:` line in `CLAUDE.md` — test: `overpass.test.ts`:
   `returns the elements from the first server without asking the second`,
   `asks the second server when the first cannot be reached`,
   `asks the second server when the first gives an unusable answer` (one case
   each for an error status, a body that isn't JSON, a remark, no elements and
   too few pharmacies), `rejects with both errors when both servers fail`;
   `main.test.ts`: `a failed fetch exits 1, logs one error with a stack and
   keeps the old file`, now expecting both servers under `aggregateErrors`
4. `Limit the time per server`: the signal, and reading the body inside the
   `try` — test: `overpass.test.ts`: `gives each server 120 seconds`,
   `asks the second server when the first breaks off its answer`
5. `Say which server was used`: `runJob` returns `server` and `failures`, and
   `main.ts` logs them. The same commit updates the `Logging:` line in
   `CLAUDE.md` — test: `job.test.ts`: `reports the server that was used and why
   the first one failed`

### The temporary workflow

- Starts on a push to `003-overpass-fallback` that changes the workflow file.
- `permissions: {}`, no checkout and no secrets. It deploys nothing.
- Six `ubuntu-latest` jobs from a matrix, two at a time (`max-parallel: 2`,
  `fail-fast: false`), each limited to 5 minutes.
- Each job sends our query to both servers with `curl`, 100 seconds at most
  each, with the new User-Agent. It prints the status, the time and the number
  of elements, and goes on if one fails.
- The region is in the log's "Set up job" part:
  `gh run view <id> --log | grep Region`. `us-east-1` is AWS.

## Assumptions

Decided by the user on 2026-12-30: Private.coffee first and VK Maps second,
without `overpass-api.de`; the User-Agent with the repo's address; the temporary
workflow for the AWS check.

Decided by this plan:

- Fewer than 700 pharmacies counts as an unusable answer — otherwise an
  incomplete answer would stop the run although the second server may be fine.
- 120 seconds per server — the slowest good answer took 45 seconds, and two
  limits have to fit in the workflow's 5 minutes.
- No retry on "too busy" — the second server covers it, and Private.coffee was
  still busy a while later.
- The published file doesn't say which server was used — the format is out of
  scope, and the log has it.

## Contracts

Both are already decided; this plan extends them:

- Errors: `overpass.ts` may catch one server's error in order to try the next.
  If all fail, it throws an `AggregateError` that holds each server's error.
  `main.ts` is still the only place that handles a failed run.
- Logging: the data job also writes one `warn` for each server that failed when
  another one worked, and the finishing line names the server.

## Tests

- New: as named in steps 2–5
- Updated: in `overpass.test.ts`, the existing rejection tests become the cases
  of step 3, and `returns the elements` needs 700 of them. In `job.test.ts`,
  `writes the file…` expects the new result, and `keeps the old file when there
  are too few pharmacies` expects the new message. `main.test.ts` as in step 3
- Failure cases: per server, no connection, a timeout, an answer that breaks
  off, an error status, a body that isn't JSON, a `remark`, no `elements`, and
  fewer than 700. The second server is asked in each case. If it fails too:
  exit 1, one error line, and the old file untouched
- Verification command: `npm --prefix web test && npm --prefix data test`, then
  `npm --prefix web run test:e2e`. Also `npm --prefix data run typecheck` and
  `npm --prefix data run lint`

## Docs

- Update: `docs/subsystems/pharmacy-data/README.md` — "How the job works": the
  servers and their order, the time limit, the count check now in
  `fetchElements`, "There is no retry", and what the log says
- `docs/architecture.md` stays true: it names no server

## Proof

1. `NODE_USE_ENV_PROXY=1 HTTPS_PROXY=http://127.0.0.1:1 NO_PROXY=maps.vk.com npm --prefix data start`
   — the proxy setting makes only Private.coffee unreachable: a warning about
   it, then the finishing line with VK Maps
2. `npm --prefix data start && head -c 60 data/dist/pharmacies.json` — the
   finishing line with about 786 pharmacies, and a `fetchedAt` from this run
3. `NODE_USE_ENV_PROXY=1 HTTPS_PROXY=http://127.0.0.1:1 NO_PROXY= npm --prefix data start; echo "exit $?"; head -c 60 data/dist/pharmacies.json`
   — one error with both servers' errors, exit 1, and the `fetchedAt` of item 2
4. None — item 1's output shows it: the warning has the reason, and the
   finishing line has the server
5. None — the Pages workflow deploys only from `master`, so it is checked after
   the merge, below

## After the merge

The merge changes `data/`, so it starts the Pages workflow. Check with
`gh run view <id> --log | grep -E 'Region|pharmacy data job'` that the run was
on AWS (`us-east-1`), passed, and names its server. If it ran elsewhere, start it
again with `gh workflow run pages.yml`. Brief item 5 is done only when a run on
AWS has passed.

## Risks / rollback

- **Both servers can be too busy at once**, as in job 5 of the check. That run
  of the job then fails, the published file stays up, and the next day's run
  tries again.
- **Both servers are run by others** and can change their terms or close. The
  published file then stays up, the run fails, and the page warns after 7 days.
- **VK Maps is run by a Russian company.** It gets only the query and the
  User-Agent, never anything about the app's users. To drop it, remove its entry
  from the list in `overpass.ts`.
- **The branch's history keeps the temporary workflow**, which holds nothing
  secret.

---

**Next stage:** run `/sdlc`.
