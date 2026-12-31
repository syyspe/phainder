# Documentation content plan

The index of everything under `docs/`. Read it before reading or writing a
doc, and update it in the same commit as the docs it describes. How docs are
written and checked: `.claude/skills/document/SKILL.md`.

## Inventory

The files the docs have to cover. `doc-check.py` reads this block. Values are
git pathspecs, separated by spaces: a directory ends in `/`, wildcards follow
git's pathspec rules. Binary files are never counted, whatever they're named.

```inventory
include: web/src/ web/index.html web/package.json web/vite.config.ts web/playwright.config.ts data/src/ data/package.json ios/ .github/workflows/pages.yml .github/workflows/ios.yml
exclude: web/src/*.test.* data/src/*.test.* ios/PhainderTests/ ios/PhainderUITests/
open:
```

- `include` — where the product's own source lives.
- `exclude` — inside `include`, but deliberately not documented. Say why for
  each, below.
- `open` — areas known to need a doc that nobody has written yet. A file here
  has a home but isn't covered; the coverage line counts it separately.

Excluded on purpose:

- `web/src/*.test.*`, `data/src/*.test.*`, `ios/PhainderTests/`,
  `ios/PhainderUITests/` — tests, which describe themselves

## Entry points

Where the program starts, and where that is declared. Change this table when
a manifest, build config or CI file adds or removes one.

| Entry point | Declared in | What starts there |
|---|---|---|
| `web/src/main.tsx` | `web/index.html` | The web app, in the browser |
| `web/vite.config.ts` | `web/package.json` (`dev`, `build`, `preview`, `test`) | Dev server, production build, unit tests |
| `web/playwright.config.ts` | `web/package.json` (`test:e2e`) | Browser tests, with their own dev server |
| `data/src/main.ts` | `data/package.json` (`start`) | The data job |
| `data/src/checkAge.ts` | `data/package.json` (`check-age`) | The check of the published file's age, when no server answered |
| `ios/Phainder/PhainderApp.swift` | `ios/project.yml` (target `Phainder`) | The iOS app |
| `ios/Package.swift` | itself: `swift test` in `ios/` | The tests of the iOS app's rules, without a Mac |
| `.github/workflows/ios.yml` | itself: a pull request that changes `ios/` or the workflow | Lints, builds and tests the iOS app, and keeps its screenshots |
| `.github/workflows/pages.yml` | itself: a push to `master`, daily, or by hand | Builds the web app and publishes it with the pharmacy file. Runs the data job first, except after a push |

## Index

Status: **Planned** (agreed, file not written yet — links to it are reported
as pending, not broken), **In progress** (a draft that's incomplete), **Done**
(read against the code it describes). `doc-check.py` reports a Done doc whose
sources changed since its last commit as STALE; there's no Outdated status to
keep by hand.

### Tier 1 — system (`docs/`)

| Doc | Status | Covers |
|---|---|---|
| [architecture](architecture.md) | Done | Parts, how they talk, entry points |

### Tier 2 — subsystems (`docs/subsystems/<name>/`)

| Doc | Status | Covers |
|---|---|---|
| [ios-app](subsystems/ios-app/README.md) | Done | How the list, opening status, filter, directions and call links, updates, failures and texts work, the Xcode project, the workflow that builds and tests the app, and how its screenshots are kept |
| [pharmacy-data](subsystems/pharmacy-data/README.md) | Done | The format of the pharmacy file, how the job makes it, and how it and the web app are published |
| [web-app](subsystems/web-app/README.md) | Done | How the list, opening status, filter, failures and languages work |

### Tier 3 — modules (`docs/subsystems/<name>/modules/`)

| Doc | Status | Covers |
|---|---|---|

## Project-specific checks

Checks that depend on this stack, which `doc-check.py` deliberately doesn't
know — for example a search that shows which part imports which. Give each
the command and what a clean result looks like. `/document audit` shows them
to the user before running any. Write "None yet" rather than guess one.

None yet.

## Pass log

One line per documentation change that wasn't part of a feature's Ship step:
the baseline, audits, larger restructurings.

| Date | Branch | What changed | doc-check |
|---|---|---|---|
