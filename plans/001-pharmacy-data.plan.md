---
brief: brief/001-pharmacy-data.md
branch: 001-pharmacy-data
date: 2026-12-30
---

# Pharmacy data file — Plan

## Context

Both apps need one shared list of Finnish pharmacies with opening hours that
are already simplified. Neither can be built until that file's format is
settled. This plan adds a small TypeScript job in `data/` that fetches the
pharmacies from OpenStreetMap, writes `pharmacies.json`, and is published daily
to GitHub Pages at `https://syyspe.github.io/phainder/pharmacies.json`.

## File format

```json
{
  "fetchedAt": "2026-12-30T03:23:41.000Z",
  "attribution": "© OpenStreetMap contributors",
  "attributionUrl": "https://www.openstreetmap.org/copyright",
  "license": "ODbL-1.0",
  "licenseUrl": "https://opendatacommons.org/licenses/odbl/1-0/",
  "pharmacies": [
    {
      "id": "node/123",
      "lat": 60.17,
      "lon": 24.94,
      "name": "Esimerkkiapteekki",
      "address": { "street": "Esimerkkikatu 1", "postcode": "00100", "city": "Helsinki" },
      "phone": "+358 9 123456",
      "website": "https://example.fi",
      "hours": {
        "mon": [{ "opens": "09:00", "closes": "18:00" }],
        "tue": [], "wed": [], "thu": [], "fri": [], "sat": [], "sun": []
      }
    }
  ]
}
```

- `id`, `lat`, `lon` and `hours` are always there. `name`, `address` (and each
  of its parts), `phone` and `website` are left out when OpenStreetMap doesn't
  have them.
- `hours` is `null` when unknown. Otherwise it has all seven days, and an empty
  list means closed. Times are Finnish local time; `closes` can be `"24:00"`.
- Later changes only add fields. A breaking change gets a new file name,
  because installed iOS apps keep reading the old one.

## Opening hours rules

A strict parser of our own, about 100 lines. It accepts only what it fully
understands, and everything else becomes `null`.

- **Accepted:** `24/7`; times with no days (every day); days as single days,
  lists and ranges, including ranges that wrap (`Su-Fr`); several time ranges
  (`09:00-12:00,12:30-16:00`); `off` and `closed`; extra spaces.
- **`;` between rules:** a later rule replaces an earlier one for its days, as
  the OpenStreetMap format defines.
- **`,` before a new day and time:** adds to that day, but `off` closes it. If two ranges on one day
  then overlap (`Mo-Sa 09:00-18:00, Sa,Su 09:00-15:00`), the hours are unknown.
- **Days no rule mentions** are closed, as the format defines.
- **`PH`** is removed from the day list, and a rule only for `PH` is ignored.
  If nothing else is left, the hours are unknown.
- **Unknown:** weeks, months, dates, comments, `||`, a range that doesn't close
  later than it opens, and anything unrecognised.

On the data of 2026-12-30, 611 of the 623 opening hours should parse and 12
should not. The build compares against this.

## Affected files

- `data/package.json`, `data/package-lock.json`, `data/tsconfig.json`,
  `data/.oxlintrc.json` — new package. Scripts: `start` (`node src/main.ts`;
  Node runs TypeScript directly, so there is no build), `test` (Vitest),
  `lint` (oxlint), `typecheck` (`tsc`). Compiler options follow
  `web/tsconfig.node.json`. Only runtime dependency: `pino`
- `data/src/openingHours.ts` — `parseOpeningHours(text)`: a week, or `null`
- `data/src/pharmacy.ts` — `toPharmacy(element)`: one OpenStreetMap element to
  one entry of the file
- `data/src/overpass.ts` — `fetchElements()`: the query and the checks on the
  response
- `data/src/job.ts` — `runJob(outputPath)`: fetch, check the count, convert,
  write
- `data/src/main.ts` — entry point: sets up the logger, runs the job, and is the
  one place that handles errors
- `data/src/*.test.ts` — unit tests beside the code
- `.github/workflows/pharmacy-data.yml` — daily run, manual start, Pages deploy
- `docs/subsystems/pharmacy-data/README.md` — the format, for both apps
- `CLAUDE.md` — commands cover `data/`; `Errors:` and `Logging:` lines; `data/`
  under Architecture
- `.claude/autopilot/config.json` — `setup` also runs `npm --prefix data ci`
- `REVIEW.md` — `data/package-lock.json`, `data/dist/` and
  `data/node_modules/` under Excluded paths

The root `.gitignore` already covers `data/dist/` and `data/node_modules/`.

## Work order

1. `Set up the data package`: create the package and its config, and extend
   the commands in `CLAUDE.md`, the autopilot's `setup` and `REVIEW.md`. Test
   becomes `npm --prefix web test && npm --prefix data test`, and Lint
   likewise; the type check is listed too. Vitest gets `--passWithNoTests`
   until step 2, which removes it — test: none: no behaviour change
2. `Parse a single rule`: days, times, `24/7`, and `null` for anything
   unrecognised — test: `openingHours.test.ts`: `reads a day range`,
   `reads a list of days with extra spaces`, `reads times without days as every
   day`,
   `reads a range that wraps past Sunday`, `reads several times in a day`,
   `reads 24/7`, `returns null for week, month, date, comment and || rules`,
   `returns null when closing is not after opening`
3. `Combine several rules`: `;`, `,`, `off`, `PH` and overlaps — test:
   `openingHours.test.ts`: `a later rule replaces an earlier one`,
   `a comma adds a rule`, `closes a day that a comma turns off`, `sorts the
   times of a day`, `drops public holidays`,
   `returns null when only public holidays are given`,
   `returns null when times overlap`,
   `returns null when one of several rules is not understood`
4. `Convert a pharmacy`: ID, coordinates (`center` for ways and relations),
   name, address, phone and website, with `contact:phone` and
   `contact:website` as fallbacks, and the hours. A website that isn't one
   `http` or `https` URL is left out, and so are several joined with `;` —
   test: `pharmacy.test.ts`:
   `converts a node with every field`, `uses the center of a way`,
   `uses the contact tags when the main ones are missing`,
   `leaves out what is missing`, `leaves out the missing parts of an address`,
   `leaves out a website that is not a web
   address`, `gives null hours when they are missing`
5. `Fetch from Overpass`: POST the query for `amenity=pharmacy` in Finland
   (`area["ISO3166-1"="FI"]`, `nwr`, `out center tags`) and check the response —
   test: `overpass.test.ts`, with `fetch` stubbed: `returns the elements`,
   `rejects an error status`, `rejects a body that is not JSON`,
   `rejects a response with a remark`, `rejects a response without elements`
6. `Write the file`: `runJob` and `main.ts`. All checks come before the write,
   and fewer than 700 pharmacies is an error — test: `job.test.ts`:
   `writes the file with its date and license`, `keeps the old file when there
   are too few pharmacies`; `main.test.ts`, which runs `main.ts` in a temporary
   folder behind a dead proxy: `a failed fetch exits 1, logs one error with a
   stack and keeps the old file`. The same commit records the `Errors:` and
   `Logging:` lines in `CLAUDE.md`
7. `Publish on a schedule`: the workflow, described below — test: none: it can
   only run on GitHub, after the merge
8. `Document the format`: write the format page from the two sections above,
   with the public holiday warning — test: none: no behaviour change

### The workflow

- Starts on `schedule` (`23 3 * * *`, UTC) and `workflow_dispatch`.
- Permissions: `contents: read`, `pages: write`, `id-token: write`. Environment:
  `github-pages`. One run at a time (`concurrency`), with a 10-minute limit.
- Steps: checkout, set up Node from `.nvmrc`, `npm --prefix data ci
  --omit=dev`, `npm --prefix data start`, upload `data/dist`, deploy. A failed
  job never reaches the deploy, so the published file stays.
- Actions are pinned to SHAs, as in `claude-review.yml`:
  - `actions/checkout@3d3c42e5aac5ba805825da76410c181273ba90b1 # v7.0.1`
  - `actions/setup-node@8fccf151e3ba8038c300f83b40c8fd1e94f9c5ce # v7.2.0`
  - `actions/upload-pages-artifact@184611a949513b20f61dfa428290541c8711cfdf # v5.0.1`
  - `actions/deploy-pages@368f82528645a54fb793d4d04e342629a3f51346 # v5.0.1`

## Assumptions

Decided by the user on 2026-12-30: drop only the public holiday part of opening
hours; keep pharmacies without a name; at least 700 pharmacies; Claude enables
Pages in Stage 4.

Decided by this plan:

- Our own parser, not the `opening_hours` library — the library is 7 MB, LGPL,
  and answers "is it open at this moment", so a weekly schedule would have to be
  worked out by sampling dates. The data needs only a small part of the format,
  and a strict parser can't guess.
- Missing hours and hours that don't fit a week are both `null` — the brief asks
  only for "unknown", and an app shows the same thing for both.
- No retry when Overpass fails — the published file stays up and the next run is
  a day later. A manual start covers the rest.
- Requests identify themselves as `pharmacy-data-job`, without the project's or
  the owner's name.
- `name` is OpenStreetMap's main name; the Finnish and Swedish variants are left
  out, as the brief doesn't ask for them.

## Contracts

- Errors: code throws a plain `Error` with a specific message and keeps the
  `cause`. In the data job, `data/src/main.ts` is the only place that catches:
  it logs the error once, with its stack, and exits 1; success exits 0. The job
  takes no input from a caller, so there is no usage error. The apps' contract
  is still not decided.
- Logging: the data job uses `pino`, set up in `data/src/main.ts`: JSON lines to
  stderr, level from `LOG_LEVEL`, default `info`. One line at the start, and one
  at the finish with the number of pharmacies and of unknown hours. The apps'
  logging is still not decided.

## Tests

- New: `openingHours.test.ts`, `pharmacy.test.ts`, `overpass.test.ts`,
  `job.test.ts` and `main.test.ts` in `data/src/`, as named in the Work order
- Updated: none
- Failure cases: no connection, an error status, a body that isn't JSON, a
  `remark` (how Overpass reports a query that timed out, with status 200), no
  `elements`, and fewer than 700 pharmacies. Each one ends in exit 1, one error
  line, and the old file untouched
- Verification command: `npm --prefix web test && npm --prefix data test`,
  then `npm --prefix web run test:e2e`. Also `npm --prefix data run typecheck`
  and `npm --prefix data run lint`

## Docs

- Update: `docs/architecture.md` — the data job is built, where it runs is
  decided, and "How the parts talk" is partly built
- Update: `docs/content-plan.md` — `data/` in the inventory, `data/src/main.ts`
  as an entry point, the new page in the index
- Update: `README.md` — the job exists, and how to run it
- New: `docs/subsystems/pharmacy-data/README.md` — written in step 8, because
  the brief asks for it; Stage 4 checks it and adds how the job works

## Proof

1. `npm --prefix data start && ls -l data/dist/pharmacies.json` — the finishing
   log line with about 786 pharmacies, and the file
2. `node -p 'JSON.parse(fs.readFileSync("data/dist/pharmacies.json")).pharmacies.slice(0, 3)'`
   — IDs and coordinates, with names, addresses, phones and websites
3. `node -p 'JSON.stringify(JSON.parse(fs.readFileSync("data/dist/pharmacies.json")).pharmacies.find(p => p.hours).hours, null, 1)'`
   — seven days, each with times or an empty list
4. `node -p 'const all = JSON.parse(fs.readFileSync("data/dist/pharmacies.json")).pharmacies; ({ known: all.filter(p => p.hours).length, unknown: all.filter(p => p.hours === null).length })'`
   — about 611 known and 175 unknown
5. `head -c 400 data/dist/pharmacies.json` — the fetch time, attribution and
   license
6. None — a scheduled workflow runs only from the default branch, so it is
   checked after the merge, below
7. `NODE_USE_ENV_PROXY=1 HTTPS_PROXY=http://127.0.0.1:1 npm --prefix data start; echo "exit $?"; ls -l data/dist/pharmacies.json`
   — the error, exit 1, and the file from item 1 with its size and time
   unchanged
8. `cat docs/subsystems/pharmacy-data/README.md` — the documented format

## Publishing for the first time

1. Stage 4, before the merge, after asking the user: enable Pages with
   `gh api -X POST repos/syyspe/phainder/pages -f build_type=workflow`.
2. After the merge, the user starts it: `gh workflow run pharmacy-data.yml`.
3. Check: `curl -sI https://syyspe.github.io/phainder/pharmacies.json` answers
   200 with `access-control-allow-origin: *`, which the web app needs.

## Risks / rollback

- **The data becomes public** at a stable URL. To undo it, disable the workflow
  and delete the Pages site.
- **GitHub turns off scheduled workflows** in a public repo after 60 days
  without activity. The file then stays up but gets old; `fetchedAt` shows it,
  and the workflow is turned on again in the Actions tab.
- **Overpass can refuse or time out** when it's busy, more so from GitHub's
  shared addresses. That run fails and the last good file stays.

---

**Next stage:** run `/sdlc`.
