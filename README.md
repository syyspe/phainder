# Phainder

Phainder finds the nearest pharmacy in Finland. This repo holds two apps
and the job that makes their data:

- **`web/`** — a web app in React, TypeScript and Tailwind CSS
- **`ios/`** — a native iOS app in SwiftUI
- **`data/`** — a TypeScript job that makes the list of pharmacies

There is no backend. The job runs once a day and produces one static JSON file
of pharmacies from [OpenStreetMap](https://www.openstreetmap.org) data, with
opening hours already simplified, and both apps read it.

Anyone can edit OpenStreetMap, so the job checks the phone numbers before the apps make
call links from them. Foreign, premium-rate (`0600` and `0700`) and malformed numbers are
left out.

**Status:** the data job and the first version of the web app are built. The web
app is published at <https://syyspe.github.io/phainder/>. The iOS app lists
the nearest pharmacies, says which are open now, and has links for directions and calls.
It isn't in the App Store; GitHub Actions builds and tests it.

The iOS app on a simulator, with made-up pharmacies:

<p>
  <img src="ios-screens/links-en.png" width="240" alt="The nearest pharmacy on a large blue sign, with links for directions and calls, and the next ones in rows below it">
  <img src="ios-screens/status-en.png" width="240" alt="Pharmacies that are open, on a lunch break, closed all day, and with unknown hours">
  <img src="ios-screens/filter-on.png" width="240" alt="The list with only the pharmacies that are open now">
</p>

[All the screenshots](ios-screens/README.md) show the other languages, large text and what the
app says when something fails.

## Run the web app

You need [Node.js](https://nodejs.org) 26.15.1 or later (`.nvmrc` has the
version, so `nvm install` picks it up).

```
cd web
npm install
npm run dev
```

Then open the address it prints. The page asks for your location, and the dev
server gets the pharmacies from the published file. To check the code, in the same folder:

```
npm test                          # unit tests
npm run lint
npm run build
npx playwright install chromium   # once, for the browser tests
npm run test:e2e                  # browser tests
```

## Run the data job

With the same Node.js version, from the repo root:

```
npm --prefix data install
npm --prefix data start
```

It fetches the pharmacies and writes `data/dist/pharmacies.json`. The file's
format, and how it is published, are in
[docs/subsystems/pharmacy-data](docs/subsystems/pharmacy-data/README.md).

## How this repo is worked on

The repo is developed with Claude Code in four stages, and **every stage
produces a version-controlled artifact the next stage reads**:

```
brief.md  →  plan.md  →  code + tests  →  PR
 (Brief)     (Plan)      (Build)          (Ship)
```

Every session opens by telling you which stage the current branch is in and
what's next; **`/sdlc`** re-answers that any time you ask. The stage table and
rules are in `.claude/skills/sdlc/SKILL.md`. You don't need any of it to run
the apps.

## Prerequisites for the workflow

- **git**
- **[Claude Code](https://claude.com/claude-code)** (the `claude` CLI)
- **python3** — the hooks in `.claude/hooks/` parse tool-call data with it,
  unconditionally, regardless of your project's stack. Without it, every
  Edit/Write/Bash call gets blocked by a raw shell error instead of the
  hook's actual guardrail message. The docs check
  (`.claude/skills/document/doc-check.py`) and the autopilot are written
  in it too.
- **[`gh`](https://cli.github.com)**, authenticated — the default branch is
  PR-only, so opening PRs is part of the normal flow, starting with
  bootstrap's own setup PR. Without it nothing breaks; you just open each PR
  in a browser from a compare URL instead.
- **Only for a sandboxed autopilot:** `srt` (`npm i -g
  @anthropic-ai/sandbox-runtime`), and on Linux and WSL2 bubblewrap, socat
  and ripgrep. Nothing to install until a project chooses the sandbox, at
  its first `/autopilot`.

## The default branch is PR-only

Nothing lands on the default branch except by merged pull request. On a solo
project that isn't about permission — you're the reviewer — it's about
forcing the diff to be *looked at*, once, in one place, instead of
accumulating as a string of direct commits nobody ever reads back.
`.claude/hooks/default-branch-guard.sh` blocks a direct push from any Claude
session here (escape hatch: `ALLOW_DEFAULT_PUSH=1`, for when you've decided
to take that on).

If this rule stops paying for itself on some project, delete the hook from
`.claude/settings.json`. It's a default, not a law.

## Working on something

Run `/sdlc` and Claude tells you where the current branch stands and what to
do next. The instructions for each stage are in `.claude/skills/sdlc/stages/`,
and the reasoning behind the process is in
`.claude/skills/sdlc/session-economy.md`. Working on more than one thing at a
time? Use the `worktree` skill (`.claude/skills/worktree/SKILL.md`) instead of
switching branches in place.

## Running a brief unattended

The autopilot takes a committed brief to an open draft PR without
asking you anything: it plans, has the plan checked, builds test by test,
verifies, reviews, updates the docs and opens the PR. A plain Python program
decides when each stage is done, from git and from test runs it does itself,
never from what an agent says. It never merges: you read the PR.

It needs Linux or WSL (macOS is untested), `claude` and `gh` logged in, a
GitHub remote, and a project that is set up (`/bootstrap`, merged) with a Test
command that passes.

1. **Run `/autopilot add a CSV export`**, with your own words for the work.
   Claude writes the brief with you, on a branch of its own, and settles
   whatever only you can decide, since nobody can be asked later. For a brief
   you have already (from `/sdlc`), `/autopilot 007-csv-export` checks it.
2. **Say yes when it offers to start the run.** The run goes on in the
   background of that session, which tells you when a stage changes or a check
   fails, and helps you on if the run stops. Keep the session open.

   Or say no, and start it yourself in a terminal, from the main checkout.
   Ctrl-C stops it cleanly:

   ```
   python3 .claude/autopilot/run.py 007-csv-export
   ```

   Either way it works in a worktree beside your checkout, so you can go on
   working.
3. **Read the PR**, its Assumptions first: those are the decisions made
   without you. Then open its proof page, `.autopilot/proof/007-csv-export.html`:
   the change running, as the plan said it would be shown. For a command-line
   tool that's commands and their output; for a web UI, with an `E2E:`
   command, the screenshots its e2e tests took. The program ran them on the
   reviewed commit, not an agent. The page stays on your machine. Mark the
   PR ready and merge it, or close it. The autopilot doesn't follow up on a PR;
   changes to it are yours, in the worktree.

   The run ends by printing these steps with your paths filled in, and the
   commands that clean up after the merge. They are in the run's `run.md` too.

**If it stops**, it says why: an agent needs a decision, a check kept failing,
or a limit was reached. Sort that out and run the same command again; it
continues from the last commit that passed. `/autopilot` helps with that too,
and you can take the stream over by hand at any commit.

**What it costs.** In trials on a very small Python project, two small features
took about 5 minutes and 1 USD each on Sonnet, and a larger one 20 minutes and
6 USD on Opus. A larger codebase costs more. By default one run stops at 25
USD.
`.claude/autopilot/config.json` sets the limits per stage and per run, and a
model per stage if you don't want your default one. On a subscription the USD
figures are list price, not a charge, and the usage window is the real limit:
a run that reaches it stops, and continues after the reset.

**What it may do.** Agents run in Claude Code's `auto` permission mode in a
worktree. They are kept from pushing and from `gh`, though a determined
command could get round that; only the program is meant to do either. The
first `/autopilot` in a project asks whether its runs are sandboxed. If so,
the project's code, run by the agents or by the program, can write only to
the worktree and the caches you allow, can't read your credentials, and
reaches only the hosts you list. If not, it runs with your account, files
and network, and the PR says so: use it then only on projects whose code
and dependencies you trust. The logs in `.autopilot/` stay on your
machine, and can contain anything the agents read.

**Configuring it.** Every setting, and how to choose a stage's model and
effort: [Configuration](.claude/autopilot/README.md#configuration) in the
autopilot's README. The same file says how it works, and every check it makes.

## Documentation

`docs/` describes the code in three tiers — the system, its subsystems, and
the modules whose rules aren't obvious from their code — indexed by
`docs/content-plan.md`, which also says which files count as source.
Bootstrap starts it with the content plan and an architecture page; after
that, Stage 4 has a docs step that updates whatever the change made untrue,
driven by `doc-check.py` (drift, new files with no doc, broken links). Nothing
in it assumes a language: what counts as source is the project's own list of
git paths.

- **`/document audit`** — an independent read of the whole docs tree
  against the code, on demand.
- **`/document-baseline`** — for adopting the skeleton into a repo that
  already has code: an inventory, then the docs written tier by tier until a
  scan finds nothing new, then an audit. Several sessions; it runs only when
  you type it.

## Repository layout

| Path | Stage | Purpose |
|---|---|---|
| `brief/` | 1. Brief | Problem framing + requirements, one file per piece of work |
| `plans/` | 2. Plan | Implementation plans, one per branch/PR, committed as the audit trail |
| `docs/` | 2, 4 | The code described in three tiers, indexed by `docs/content-plan.md`; read in Plan, updated in Ship |
| `CLAUDE.md` | all | Project knowledge Claude reads every session |
| `.claude/skills/` | 2–3 | Triggered policy skills |
| `.claude/skills/sdlc/` | all | `/sdlc` — which stage the branch is in, and what's next |
| `.claude/skills/document/` | 4 | `/document` — keeps `docs/` in step with the code; templates and `doc-check.py` |
| `.claude/skills/document-baseline/` | — | `/document-baseline` — documents an existing codebase; only when asked |
| `.claude/autopilot/` | 2–4 | The autopilot: runs a committed brief to a draft PR unattended |
| `.claude/skills/autopilot/` | 1 | `/autopilot` — writes or checks a brief for an unattended run, starts it, helps with one that stopped |
| `.claude/hooks/` | 3, 4 | Deterministic guardrails and approval gates |
| `.claude/scripts/` | — | `private-net.sh` — runs a test command with its own ports, for tests that run out of them under WSL |
| `.claude/agents/` | 2–4 | Subagents for repeated tasks (verification, docs audit), and the autopilot's agents |
| `.claude/settings.json` | all | Wires hooks into tool events |
| `.claude/skeleton.json` | — | Which skeleton version this repo came from, where that skeleton lives, and which of its files the project owns |
| `.claude/skills/skeleton-update/` | — | `/skeleton-update` — takes the repo to a newer skeleton version, one PR per update |
| `REVIEW.md` | 4. Ship | PR review policy — read by the CI workflow and by local `/review`, not by the built-in `/code-review` |
| `.github/workflows/claude-review.yml` | 4. Ship | Optional CI that runs `REVIEW.md`'s passes on every PR |

## What this skeleton deliberately leaves out

- **No approval workflow.** No `status: draft|approved`, no sign-off lines,
  no roles. You approve things by committing them.
- **No monitoring loop.** The upstream playbook closes Stage 6 back to Stage
  1 via SLO control bands and on-call routing. That needs a metrics stack and
  a rotation; a personal project has neither. When something breaks, you
  notice, and you write a brief.
- **No agent-config eval suite.** The playbook regression-tests `CLAUDE.md`
  and `.claude/**` with a 20–50 task eval suite in CI. That's a real
  practice, and it's real work to maintain — out of proportion here. The
  substitute is the "Things Claude gets wrong here" section of `CLAUDE.md`:
  when a mistake recurs, write it down there.

## License

The code is under the [MIT license](LICENSE).

The pharmacy data is not. It comes from OpenStreetMap, © OpenStreetMap
contributors, and is available under the [Open Database License
(ODbL) 1.0](https://opendatacommons.org/licenses/odbl/1-0/). That includes the
JSON file made from it. See
[openstreetmap.org/copyright](https://www.openstreetmap.org/copyright).

The Overpass font in the iOS app is under the [SIL Open Font License
1.1](ios/Phainder/Fonts/OFL.txt).
