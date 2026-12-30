---
brief: brief/002-web-nearest-pharmacies.md
branch: 002-web-nearest-pharmacies
date: 2026-12-30
---

# Nearest pharmacies on the web — Plan

## Context

The web app is still the Vite starter page, but the pharmacy file is live at
`https://syyspe.github.io/phainder/pharmacies.json` (786 pharmacies: 175 with
unknown hours, 21 without a name, 85 without a phone number). This plan builds
the first usable version: the 10 nearest pharmacies, whether each is open,
directions and calling, in three languages, published on the same GitHub Pages
site as the file.

## Affected files

New, in `web/src/`, each `.ts` with its test beside it:

- `distance.ts` — distance between two positions, and its text (`350 m`,
  `1.2 km`)
- `openingHours.ts` — Finnish day and time from a `Date`; a pharmacy's status
- `pharmacyFile.ts` — the file's types; fetches and checks it
- `nearest.ts` — sorts by distance, picks the entries to show, counts the
  hidden ones
- `texts.ts` — every text in `en`, `fi` and `sv`; picks the starting language
- `location.ts` — the browser's geolocation as a promise (tested by e2e only)
- `useLoaded.ts` — hook: loading, failed or ready, with retry; the one place
  that catches errors (tested by e2e only)
- `PharmacyList.tsx`, `PharmacyEntry.tsx`, `Notice.tsx`, `Footer.tsx`,
  `LanguageSwitch.tsx`, `OpeningStatus.tsx`, `PharmacyLinks.tsx`,
  `OldDataNotice.tsx` — the page's parts
- `useNow.ts` — hook: the current time, updated every minute (tested by e2e only)

Changed or removed:

- `web/src/App.tsx`, `web/src/index.css`, `web/index.html`,
  `web/public/favicon.svg` — replaced
- `web/src/App.css`, `web/src/App.test.tsx`, `web/src/assets/`,
  `web/public/icons.svg`, `web/e2e/smoke.spec.ts` — deleted with the starter
  page; the new e2e tests cover the page
- `web/vite.config.ts` — `base: '/phainder/'`, and a dev proxy from
  `/phainder/pharmacies.json` to the published file (`changeOrigin: true`), so
  that `npm run dev` shows real data
- `web/playwright.config.ts` — the URL becomes
  `http://localhost:5183/phainder/`; tests open `./`
- `web/tsconfig.node.json` — adds the Vite and DOM types, because the e2e fixture
  uses the file's types from `src/` and the tests run code in the page
- `web/package.json`, `web/package-lock.json` — adds
  `@fontsource-variable/overpass` (OFL-1.1, served from our own site)
- `web/e2e/nearest.spec.ts`, `web/e2e/status.spec.ts`, `web/e2e/filter.spec.ts`,
  `web/e2e/problems.spec.ts`,
  `web/e2e/languages.spec.ts`, `web/e2e/fixture.ts` — new. The fixture answers
  the file request with `page.route`, and sets the position, the language and
  the clock
- `.github/workflows/pharmacy-data.yml` → `.github/workflows/pages.yml` —
  publishes the app and the file together
- `CLAUDE.md` — the `Errors:`, `Logging:` and `UI:` lines

## Behaviour

**List.** The 10 nearest by straight-line distance, nearest first. Under 1 km
the distance is rounded to 10 m, under 10 km to 0.1 km, otherwise to 1 km. 995 m
or more is shown as `1 km`, never `1000 m`. Numbers are formatted with
`Intl.NumberFormat` in the page's language.

**Status.** `hours: null` → unknown. Otherwise open when
`opens <= now < closes` for one of today's times, else closed. "Now" is the
weekday and `HH:MM` that `Intl.DateTimeFormat` gives for `Europe/Helsinki`, so
the texts compare directly, also with `"24:00"`. Today's hours are shown as they
are in the file (`9:00` stays `09:00`), several times separated by a comma. With
no times today, "Closed all day today" replaces "Closed now". The page works out the status again every minute.

**Filter.** A checkbox, off at first. On, it shows the 10 nearest *open*
pharmacies, however far. The line counts the pharmacies with unknown hours among
the 10 nearest overall, the ones the user would see without the filter. No line
when there are none. If nothing is open, a message says so.

**Actions.** Directions:
`https://www.google.com/maps/dir/?api=1&destination=<lat>,<lon>`, without the
user's position. Call: `tel:` with only `+` and digits, from the first number if
the field has several separated by `;`. No phone → no link.

**No location.** Refused, unavailable and timed out (15 s) all show the same
message and button. It mentions the browser's settings, because a browser that
has been told no doesn't ask again.

**File problems.** Can't be loaded → a message with the same button. The footer
always says when the data was fetched; if that is more than 7 days ago, a notice
over the list says that the hours may be out of date.

If both the location and the file fail, the location message shows first.

**Language.** `navigator.language`'s first part if it is `fi`, `sv` or `en`,
else `en`. The switch also changes `<html lang>` and the page title.

### Texts

The user checks the Finnish and Swedish in the PR, before the merge.

| | en | fi | sv |
|---|---|---|---|
| Heading, title | Nearest pharmacies | Lähimmät apteekit | Närmaste apotek |
| Loading | Finding the nearest pharmacies… | Haetaan lähimpiä apteekkeja… | Söker närmaste apotek… |
| Open | Open now | Avoinna nyt | Öppet nu |
| Closed | Closed now | Nyt suljettu | Stängt nu |
| Unknown | Hours unknown | Aukioloajat eivät tiedossa | Öppettiderna är okända |
| Hours | Today {hours} | Tänään {hours} | I dag {hours} |
| No hours today | Closed all day today | Tänään suljettu koko päivän | Stängt hela dagen i dag |
| No name | Pharmacy | Apteekki | Apotek |
| Directions | Directions | Reittiohjeet | Vägbeskrivning |
| Call | Call | Soita | Ring |
| Filter | Open now only | Vain nyt avoinna olevat | Bara de som är öppna nu |
| Hidden | Left out of the 10 nearest because their hours are unknown: {n} | 10 lähimmästä jätetty pois, koska aukioloajat eivät ole tiedossa: {n} | Utelämnade bland de 10 närmaste eftersom öppettiderna är okända: {n} |
| None open | No pharmacy with known hours is open now. | Yksikään apteekki, jonka aukioloajat tiedetään, ei ole nyt avoinna. | Inget apotek med kända öppettider är öppet nu. |
| No location | Phainder needs your location to find the nearest pharmacies. If you have blocked it, allow it for this page in your browser's settings. | Phainder tarvitsee sijaintisi löytääkseen lähimmät apteekit. Jos olet estänyt sijainnin, salli se tälle sivulle selaimen asetuksista. | Phainder behöver din plats för att hitta de närmaste apoteken. Om du har blockerat den kan du tillåta den för sidan i webbläsarens inställningar. |
| File failed | The list of pharmacies couldn't be loaded. Check your internet connection and try again. | Apteekkien luetteloa ei voitu ladata. Tarkista verkkoyhteys ja yritä uudelleen. | Listan över apotek kunde inte laddas. Kontrollera internetanslutningen och försök igen. |
| Retry | Try again | Yritä uudelleen | Försök igen |
| Holidays | Hours on public holidays may differ. | Aukioloajat voivat poiketa pyhäpäivinä. | Öppettiderna kan avvika på helgdagar. |
| Old data | This data is more than a week old, so the hours may be out of date. | Tiedot ovat yli viikon vanhoja, joten aukioloajat voivat olla vanhentuneita. | Uppgifterna är över en vecka gamla, så öppettiderna kan vara inaktuella. |
| Distances | Distances are in a straight line. | Etäisyydet on mitattu linnuntietä. | Avstånden är fågelvägen. |
| Fetched | Data fetched {date} | Tiedot haettu {date} | Uppgifterna hämtade {date} |

### Publishing

`pages.yml` runs on a push to `master` that touches `web/`, `data/` or the
workflow, daily at 03:23 UTC, and by hand. Every run does the same:

1. Build the web app. If that fails, nothing is deployed.
2. Run the data job, with `continue-on-error` and a 5-minute limit.
3. If step 2 failed, download the published `pharmacies.json` with
   `curl --fail --retry 3`. If that fails too, the run stops before deploying,
   so the live site keeps its file.
4. Copy the file into `web/dist`, then upload and deploy that folder.
5. If step 2 failed, end the run as failed, so that GitHub reports it even
   though the app was released.

One `concurrency` group, `pages`, keeps two deploys from overlapping. The
permissions, pinned actions and environment stay as they are.

## Work order

1. `Distances`: `distance.ts` — test: unit `measures the distance between two
   cities`, `rounds the text by distance`, `shows 995 m as 1 km`
2. `Opening status`: `openingHours.ts` — test: unit `uses Finnish time in winter
   and summer`, `is open until the closing time`, `is closed during a lunch
   break`, `is open until 24:00`, `keeps unknown hours apart from closed`
3. `Pharmacy file`: `pharmacyFile.ts` — test: unit `returns the file`, `rejects
   an error status`, `rejects a body that is not JSON`, `rejects a file without
   a list of pharmacies`, `keeps the cause when the network fails`
4. `Nearest list`: `nearest.ts`, `location.ts`, `useLoaded.ts`, `App`, list and
   entry with name, address and distance; base path, dev proxy, Playwright URL;
   deletes the starter page. English texts only — test: e2e `lists the ten
   nearest pharmacies`, e2e `names a pharmacy that has no name`; unit `sorts by
   distance`
5. `Road sign look`: font, colours, sign and rows, favicon; records `UI:` in
   `CLAUDE.md` — test: e2e `shows the nearest pharmacy as a road sign` (the
   sign's background colour, the loaded font, and no sideways scrolling at 360 px)
6. `Open or closed`: status and today's hours, minute refresh, the holiday
   notice — test: e2e `shows whether each pharmacy is open`, e2e `uses Finnish
   time on a device in New York`, e2e `closes a pharmacy when its time comes`,
   e2e `says that holiday hours may differ`
7. `Directions and call` — test: e2e `links to directions and the phone`
8. `Open now filter` — test: e2e `shows only open pharmacies`, e2e `says when
   none is open`; unit `counts unknown hours among the ten nearest`
9. `When something fails`: both messages and retry; records `Errors:` and
   `Logging:` in `CLAUDE.md` — test: e2e `asks for the location again`, e2e
   `loads the file again after a failure`
10. `Credits and data age`: footer and the old data notice — test: e2e `credits
    OpenStreetMap`, e2e `warns about old data`
11. `Three languages`: Finnish and Swedish, starting language, switch — test:
    e2e `starts in the browser's language`, e2e `switches language`; unit
    `falls back to English`
12. `Publish together`: `pages.yml` replaces `pharmacy-data.yml` — test: none: no
    app behaviour changes, and the workflow can only run on GitHub (see
    Verification)

## Assumptions

- The page asks for the location as soon as it opens — finding the nearest
  pharmacy is all it does.
- The position is read once per visit; reloading reads it again — the brief
  doesn't ask for tracking.
- A pharmacy without a name is called "Pharmacy" in the page's language, with its
  address if it has one — 20 of the 21 today have none, so the distance and
  directions are what identify it.
- The data is old after 7 days — it updates daily, so a week means that several
  runs have failed, not one.
- The chosen language isn't remembered — the brief says that the page starts in
  the browser's language.
- The footer says that distances are in a straight line — otherwise they seem
  wrong next to Google's route.
- Light colours only, no dark mode — the brief doesn't ask for one, and it
  doubles what has to be checked by eye.
- The website field isn't shown — the brief doesn't list it.
- A release also tries a fresh fetch from OpenStreetMap — one path for every
  trigger is simpler, and a failure falls back to the published file.
- No error boundary for bugs in rendering — a reload is the only recovery, and
  React already logs them to the console.

## Contracts

- Errors: web code throws an `Error` with a specific message and keeps the
  `cause`. `web/src/useLoaded.ts` is the only place that catches; the page then
  shows a message in the user's language with a "Try again" button, never the
  error's own text. iOS isn't decided yet.
- Logging: the web app has no log server. `useLoaded.ts` writes one
  `console.error` per failure, with a fixed message and the error, and nothing
  else logs. The user's position is never logged. iOS isn't decided yet.
- UI: Finnish road signs. The first entry in the list is a large blue sign with a
  thin white line inside its edge, white text and the distance as the biggest
  thing on the page. The rest are plain rows with the distance in a column of its
  own on the left. That sign is the only bold element.
  - Colours: sign blue `#0B4DA2`, white `#FFFFFF`, page `#F3F6F9`, text
    `#1F2A33`, open green `#0B6B35`, notice yellow `#FFD23F` with dark text
  - Type: Overpass, drawn from highway lettering, for everything; tabular figures
    for distances and times
  - Layout: one left-aligned column, 40rem at most, built for a phone first
  - Status is always in words, never by colour alone. Touch targets are at least
    44 px, keyboard focus is visible, and nothing animates
  - Sentence case and plain words, no capitals for labels

## Tests

- New: the tests named in the Work order
- Updated: none; `App.test.tsx` and `smoke.spec.ts` go with the starter page
- Failure cases:
  - location refused, unavailable or timed out → location message, retry
  - network failure, error status, body that isn't JSON, no list of pharmacies →
    file message, retry
- Verification command: `npm --prefix web test && npm --prefix data test`, then
  `npm --prefix web run test:e2e`; also the lint and build commands in
  `CLAUDE.md`

**Verification of the workflow.** Before the PR, run its shell steps locally:
build, download the published file, copy it into `web/dist`, then open
`npm --prefix web run preview` and look at the real list, also at phone width.
After the merge, check that the run passed, that the app opens at
`https://syyspe.github.io/phainder/` and that `pharmacies.json` still answers
there. The `github-pages` environment limits which branches can deploy, so this
can't be tried from the branch.

## Docs

- Update: `docs/architecture.md` — the web app is no longer the starter page and
  now reads the file; one workflow publishes both
- Update: `docs/subsystems/pharmacy-data/README.md` — the Publishing section and
  its `sources`, for `pages.yml` and the fallback
- Update: `docs/content-plan.md` — inventory paths, the `open` list, entry points
  and index
- Update: `README.md` — the status line, and the address of the live app
- New: `docs/subsystems/web-app/README.md` — how the list, status, filter,
  failures and languages work

## Proof

1. e2e `lists the ten nearest pharmacies` — ten entries, nearest first, each with
   its distance
2. e2e `shows whether each pharmacy is open` — an open, a closed and an unknown
   entry, with today's hours where known
3. e2e `links to directions and the phone` — both links on one entry, only
   directions on one without a phone number
4. e2e `shows only open pharmacies` — the filter on, and the line with the number
   left out
5. e2e `asks for the location again` — the message with its button, then the list
6. e2e `switches language` — the page in English, Finnish and Swedish
7. e2e `says that holiday hours may differ` — the notice by the list
8. e2e `credits OpenStreetMap` — the linked credit in the footer
9. `npm --prefix web run build && cat web/dist/index.html` — the build passes and
   its files are under `/phainder/`. The live address can be shown only after the
   merge

Each of these e2e tests attaches its screens under stable names, before any
assertion.

## Risks / rollback

- **A bad first deploy** could take the data file down with it. Nothing else
  reads the file yet. To undo: revert the PR; the restored `pharmacy-data.yml`
  then has to be started by hand with `gh workflow run pharmacy-data.yml`, which
  publishes the file alone again.
- **Just after a release**, a browser can hold the old page for up to 10 minutes
  (GitHub's cache time) and ask for script files that are gone. Reloading later
  fixes it. Accepted.

---

**Next stage:** run `/sdlc`.
