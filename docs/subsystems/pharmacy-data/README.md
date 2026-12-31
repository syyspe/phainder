# Pharmacy data

<!-- sources: data/src/main.ts data/src/job.ts data/src/overpass.ts data/src/pharmacy.ts data/src/openingHours.ts data/src/checkAge.ts data/package.json .github/workflows/pages.yml -->

Up: [architecture](../../architecture.md)

The file of Finnish pharmacies that both apps read. The job in `data/` makes it
from OpenStreetMap, and a GitHub Actions workflow publishes it every day
at:

`https://syyspe.github.io/phainder/pharmacies.json`

> **Public holidays are not in the file.** It holds regular weekly hours only,
> so on a public holiday a pharmacy can look open when it's closed. Both
> apps tell users so.

## Format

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

### The file

| Field | Meaning |
|---|---|
| `fetchedAt` | When the data was fetched, in UTC. If a run fails, the last good file stays up, so this can be older than a day |
| `attribution`, `attributionUrl` | The text both apps must show, and the page it links to |
| `license`, `licenseUrl` | The license of the data, which is not the code's |
| `pharmacies` | The pharmacies, in no particular order |

### A pharmacy

| Field | Always there | Meaning |
|---|---|---|
| `id` | yes | The OpenStreetMap type and number: `node/…`, `way/…` or `relation/…` |
| `lat`, `lon` | yes | Coordinates in degrees. For a building or an area, its center |
| `name` | no | OpenStreetMap's main name |
| `address` | no | `street` (with the house number), `postcode` and `city`; each can be missing |
| `phone` | no | One Finnish number that starts with `+358` and isn't premium-rate. As written in OpenStreetMap, so the spacing varies |
| `website` | no | One `http` or `https` address |
| `hours` | yes | The weekly opening hours, or `null` if they are unknown |

A field that OpenStreetMap has no value for is left out, not set to `null` or
an empty text. So is a phone number or website that fails the job's check.

### Opening hours

- `null` means unknown: OpenStreetMap has no hours, or they don't fit a plain
  week. Show it as unknown, not as closed.
- Otherwise all seven days are there, `mon` to `sun`. An empty list means closed
  that day.
- A day can have several times, for example around a lunch break. They are in
  order and don't overlap.
- Times are Finnish local time, `HH:MM`. `closes` is always later than `opens`
  and can be `"24:00"`.

## How opening hours are simplified

`parseOpeningHours` in @file data/src/openingHours.ts accepts only what it fully
understands. Everything else is `null`, never a guess.

- **Accepted:** `24/7`; times without days, meaning every day; single days, lists
  and ranges, including ranges that wrap (`Su-Fr`); several times in a day; `off`
  and `closed`.
- **`;` between rules:** a later rule replaces an earlier one for its days.
- **`,` before a new day and time:** adds to that day, but `off` closes it.
- **Days that no rule mentions** are closed.
- **Public holidays (`PH`)** are dropped. If nothing else is left, the hours are
  unknown.
- **Unknown:** weeks, months, dates, comments, `||`, times that overlap or run
  past midnight, and anything unrecognised.

## How the job works

`npm --prefix data start` runs @file data/src/main.ts, which writes
`data/dist/pharmacies.json`:

1. `fetchElements` in @file data/src/overpass.ts asks an Overpass server for every
   `amenity=pharmacy` in Finland, and returns the first good answer. See
   [The servers](#the-servers).
2. `runJob` in @file data/src/job.ts runs these steps, and
   returns the counts, the server's name and the error of each failed try.
3. `toPharmacy` in @file data/src/pharmacy.ts converts each one. The website
   falls back to its `contact:` tag, and is left out if it isn't a single `http` or
   `https` address. The phone is the first number that is safe to call, from `phone`
   and then `contact:phone`, where `;` separates several. Anyone can edit
   OpenStreetMap, and the apps make a call link from the number, so these are never
   used: numbers without `+358`, premium-rate numbers (`0600` and `0700`), and
   numbers with a `0` after `+358`.
4. The file is written last, so a run that fails a check keeps the old one.

Only `main.ts` handles a failed run: it logs the error once. The exit code says what
went wrong, and [the workflow](#publishing) uses it:

| Exit code | Meaning |
|---|---|
| 0 | A new file was written |
| 75 | No server gave a good answer. It can work later |
| 1 | Anything else, such as a bug or an invalid query |

Logs are JSON lines on stderr, and `LOG_LEVEL` sets the level:

- **A good run** ends with a line that has the server, the number of pharmacies and
  the number of unknown hours. Before it, there is one warning for each failed try,
  with its round and the reason.
- **A failed run** ends with one error. If no server gave a good answer, its
  `aggregateErrors` has the error of each try, with its round.

### The servers

They are asked in this order:

1. Private.coffee: `https://overpass.private.coffee/api/interpreter`
2. VK Maps: `https://maps.vk.com/osm/tools/overpass/api/interpreter`

The second is asked only if the first gives no good answer. If neither does, the job
waits 30 seconds and asks both again. There are at most three rounds, and the first
good answer ends the run. These all count as no good answer:

- no connection, or one that breaks off
- no complete answer in 60 seconds
- an error status; 504 often means that the server is too busy
- a body that isn't JSON, or has no list of elements
- a `remark`, which is how Overpass reports a query that timed out, with status 200
- fewer than 700 pharmacies, because the answer is then probably incomplete

Status 400 is different: it means that our query is invalid. The run then fails at
once, and no other server is asked.

There is no shorter limit for the start of an answer. The servers send their headers
only when the answer is almost complete, which can take over 30 seconds, so such a
limit would cut off good answers.

`overpass-api.de` isn't used, because its policy doesn't allow this kind of use.
Each request names the project and the repo's address in its `User-Agent`.

## Publishing

A repo has one GitHub Pages site, and each deploy replaces all of it. So
@file .github/workflows/pages.yml publishes the [web app](../web-app/README.md)
and the file together. Only some runs fetch new data:

| Started by | Pharmacy file |
|---|---|
| The schedule, every day at 03:23 UTC | Fetched |
| Hand: `gh workflow run pages.yml` | Fetched |
| A change in `web/` or the workflow on `master` | The one already published |

A change in `data/` starts no run. It takes effect the next night, or when a run is
started by hand.

Each run has these steps:

1. It builds the web app. If that fails, nothing is deployed.
2. Unless a push started it, it runs the job, for 10 minutes at most.
3. If there is no new file, it downloads the published one and uses that. If the
   download fails, nothing is deployed and the site stays as it was.
4. It deploys the app and the file.
5. If the job failed, it decides whether the run fails too. The app is published
   either way:
   - **Exit code 75:** @file data/src/checkAge.ts checks the age of the published
     file. The run passes with a warning that gives the age, if the file will still
     be at most 7 days old 26 hours from now. That is the next daily run, plus 2 hours
     for a late start and the run itself. Otherwise the run fails, before the web app
     starts to warn about old data.
   - **Anything else,** such as a bug, a failed install or a step that ran out of
     time: the run fails, whatever the file's age.

So a passed run doesn't prove that the data is fresh. `fetchedAt` in the published
file does, and the job's log names the server.

- **Pages must be enabled** for the repo, with GitHub Actions as its source.
- **GitHub turns off the schedule** in a public repo after 60 days without
  activity. The file then stays up but gets old, which `fetchedAt` shows. Turn
  the workflow on again in the Actions tab.

## Changes to the format

Installed iOS apps keep reading the published file, so a change may only add
fields. A breaking change gets a new file name, and the old file stays.
