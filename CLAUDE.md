# Project Instructions for Claude

## Commands

All commands run from the repo root and cover the web app and the data job. Use
Node 26 (`nvm use` reads `.nvmrc`).

- Build: `npm --prefix web run build` — type-checks, then bundles to `web/dist/`
- Type check of the data job: `npm --prefix data run typecheck`; it has no build
- Test: `npm --prefix web test && npm --prefix data test` — Vitest 5.1.2
- Lint: `npm --prefix web run lint && npm --prefix data run lint` — oxlint
- Format: none yet
- E2E: `npm --prefix web run test:e2e` — Playwright 1.66.1, Chromium
- Dev server: `npm --prefix web run dev`
- Data job: `npm --prefix data start` — writes `data/dist/pharmacies.json`

Test is the gate before a PR. E2E is slower and starts its own server; the
verifier, Stage 4 and the autopilot run it after Test when it's set.

Expected healthy output for tests: every file and test "passed", none failed,
exit 0.

### iOS

The iOS app can't be built on this Linux machine. The `iOS` workflow
(`.github/workflows/ios.yml`) builds it, tests it on a simulator and keeps its
screenshots, on every push to a PR that changes `ios/` or the workflow. An iOS
change is verified when the run of the PR's last commit has passed and its
screenshots have been looked at.

- Follow a run: `gh pr checks --watch`. Why it failed:
  `gh run view <id> --log-failed`. The screenshots:
  `gh run download <id> -n ios-screenshots -D <new folder>`
- The rules in `ios/Phainder/Rules/` are plain Swift, and are tested here, in Docker:
  `docker run --rm -v "$PWD/ios:/ios:ro" -w /ios swift:6.3 swift test --scratch-path /tmp/build`
- Few runs: a macOS runner often takes over 10 minutes to start, or never does. Only
  Ship (Stage 4) starts a run. A push cancels the run before it, and a push that
  changes only docs starts one too, so push commits together
- Build: push nothing and open no PR. No red step and no `Red:` commits for iOS,
  whatever the `sdlc` and `simple-code` skills say. Each step still gets its tests,
  committed with its code. The `verifier` and reviews don't report the missing `Red:`
  commits, or that no run exists yet
- Ship: do Stage 4 up to and including "Found problems" first, without a run and
  without `proof.py`, and commit the fixes and the docs. Then push once and open a
  draft PR, which starts the run
- Read the whole run before fixing anything: every failure and every screenshot. Fix
  it all, with the docs, and push once; that starts the retest. Repeat only if the
  retest finds something
- A run that got no runner has found nothing: `gh run rerun <id> --failed`, no push
- When the run of the last commit has passed, run `proof.py`, then update the draft's
  description and mark it ready, instead of `gh pr create`. If the default branch
  moves after the first push, sync with `git merge origin/HEAD`, not a rebase
- Proof: entries for iOS are `gh` commands on the run of `HEAD`; `e2e` entries are
  only for the web
- The autopilot can't build an iOS stream: it doesn't push while it builds

## Conventions

- Language/runtime: web and the data job are TypeScript 7.1.2 on Node 26.15.1,
  which runs the job's files directly; iOS is Swift 6, for iOS 26 and later
- Framework: web is React 19.3.1, Vite 8.4.6 and Tailwind CSS 4.3.5; iOS is
  SwiftUI
- Unit tests sit beside the code as `web/src/**/*.test.{ts,tsx}` and
  `data/src/*.test.ts`; browser tests are `web/e2e/*.spec.ts`. iOS has unit tests
  in `ios/PhainderTests/`, with Swift Testing, and UI tests in
  `ios/PhainderUITests/`, with XCTest. A UI test attaches a screenshot of each
  screen, with a unique kebab-case name, before its assertions
- Errors: in the data job, code throws a plain `Error` with a specific message
  and keeps the `cause`. `data/src/overpass.ts` throws a `ServerError` when a
  server gives no usable answer, and catches only that, to try the next server
  or start the next round; if all rounds fail, it throws an `AggregateError`
  that holds the error of each try. Status 400 means that our query is wrong,
  so it is a plain `Error` and ends the run at once. `data/src/main.ts` is the
  only place that handles a failed run: it logs the error once, with its stack,
  and exits 75 if no server gave a usable answer, otherwise 1; success exits 0.
  `data/src/checkAge.ts` exits 1 if the earlier file is too old, and lets its
  errors end the process.
  In the web app, code also throws an `Error` with a specific message and the
  `cause`. `web/src/useLoaded.ts` is the only place that catches them; the page
  then shows a message in the user's language with a "Try again" button. It may
  choose the message by the error, but never shows the error's own text. In the
  iOS app, code throws an enum case that names the failure and keeps the underlying
  error: `PharmacyFileError` (`unreachable`, `badStatus`, `unreadable`) and
  `LocationError` (`refused`, `notFound`). Code that wraps an error may catch it to
  rethrow; otherwise `ios/Phainder/Loader.swift` is the only place that catches them.
  The screen chooses a message by the error, in the user's language and with "Try
  again", and never shows the error's own text.
- Logging: the data job uses `pino`, set up in `data/src/main.ts`: JSON lines
  to stderr, level from `LOG_LEVEL` (default `info`), one line at the start
  and one at the finish, which names the server that was used. It also writes
  one `warn` for each failed try when a later one worked, naming its round.
  `data/src/checkAge.ts` doesn't log: it writes one GitHub annotation to stdout.
  The web app has no log server: `useLoaded.ts` writes one `console.error` per
  failure, with a fixed message and the error, and nothing else logs. The user's
  position is never logged. The iOS app uses Apple's `Logger` with the subsystem
  `io.github.syyspe.Phainder`: `Loader.swift` writes one `error` per failure, with a
  fixed message and the error, and nothing else logs.
- UI: Finnish road signs. The first pharmacy in the list is a large blue sign
  with a thin white line inside its edge, and its distance is the biggest thing
  on the page. It is the only bold element; the rest are plain rows. Colours and
  the font (Overpass) are the theme in `web/src/index.css`. One left-aligned
  column, built for a phone first; light colours only; no animation. Status is
  always in words, never by colour alone. Touch targets are at least 44 px and
  keyboard focus is visible. Sentence case and plain words

## Architecture

- `web/` — the web app: code in `src/`, browser tests in `e2e/`, static files
  in `public/`
- `ios/` — the native SwiftUI app. XcodeGen makes the Xcode project from
  `project.yml`; the project itself isn't committed
- `ios-screens/` — screenshots of one iOS run, for people to look at. They aren't
  updated with the app
- `data/` — the data job: fetches the pharmacies from OpenStreetMap and writes
  the JSON file both apps read
- The two apps share no code, and there is no backend. Both read one static
  JSON file of pharmacies, which the job in `data/` produces
- The JSON file is generated: only the job writes it, never edit it by hand.
  Opening hours are simplified in the job, not in the apps
- The pharmacy data comes from OpenStreetMap under ODbL 1.0, not the repo's MIT
  license. Both apps show "© OpenStreetMap contributors" linked to
  https://www.openstreetmap.org/copyright, and the JSON file stays under ODbL
- Details: `docs/architecture.md`; every doc is indexed in
  `docs/content-plan.md` and kept current by the `document` skill.

One line per top-level directory, plus the rules that bind them. How the
code works goes in `docs/`, where drift is checked; this section isn't.

## Things Claude gets wrong here

> Add to this list the second time Claude makes the same mistake — see
> `REVIEW.md` for the review-feedback loop that feeds this section.


## Working agreement

- Nothing gets implemented without a committed plan first — the `sdlc`
  skill's "Rules that don't bend".
- One stage per session: at a stage's commit, hand off and stop — the `sdlc`
  skill's "Handing off".
- Skills in `.claude/skills/` encode policy — check the relevant one
  before starting work that matches its trigger conditions; don't wait to
  be flagged. In particular: `simple-code` applies to every function and
  file you touch while writing or editing code, unconditionally — its
  limits and no-cleverness/no-defensive-code rules are active from the
  first line, not a checklist for after `verifier` or review catches
  something. `error-handling` applies the same way to any code that can
  fail, and the `Errors:` line above is the contract it keeps consistent;
  `logging` likewise for anything that logs, against the `Logging:` line.
- Hooks in `.claude/hooks/` are hard guardrails, not suggestions — if one
  blocks you, that's a signal to stop and check with me, not to work
  around it.
- The default branch is PR-only. Never push to it directly, however small
  the change or however clearly it was asked for — commit on a branch and
  open a PR. `default-branch-guard.sh` enforces this.

## The loop

Four stages, one slug per branch — run `/sdlc`;
`.claude/skills/sdlc/SKILL.md` has the table and the rules, including the
trivial-change exception.

## Session hygiene

- **Prefer reading to a subagent.** Don't use `Explore` for "where does X
  live"; let `verifier` read the diff in Stage 4 rather than re-reading it
  here.
- **Don't resume a cold session.** Stepping away mid-stage: commit what
  exists and start fresh later.

Why: `.claude/skills/sdlc/session-economy.md`.
