---
slug: 001-pharmacy-data
date: 2026-12-30
needs: []
---

# Pharmacy data file

## Problem

Both apps need the same list of Finnish pharmacies, with locations and opening
hours. OpenStreetMap has the data, but its opening hours use a complex text
format that each app would otherwise have to interpret separately, in
TypeScript and in Swift. Nothing produces a shared, simplified file today, and
neither app can be built until its format is settled.

## What done looks like

1. One command fetches every pharmacy in Finland from OpenStreetMap and writes
   one static JSON file.
2. Each pharmacy has an ID and coordinates, plus its name, address, phone and
   website where OpenStreetMap has them.
3. Opening hours are a simple weekly schedule: for each weekday, a list of
   opening and closing times, or closed.
4. If hours are missing or don't fit a weekly schedule, the file says they're
   unknown and never guesses.
5. The file includes when the data was fetched, and the OpenStreetMap
   attribution and license.
6. The job runs on a schedule in GitHub Actions and publishes the updated file.
7. If a fetch fails or returns suspiciously few pharmacies, the last good file
   stays in place.
8. The format is documented, so both apps can be built against it.

## Approach

- **Source:** the Overpass API, OpenStreetMap's public query service.
- **Code:** TypeScript on Node 26 in its own top-level folder, `data/`,
  independent of the web app.
- **Schedule:** once a day, plus a manual start in GitHub Actions. Pharmacy
  details change slowly, and Overpass is a free public service.
- **Publishing:** GitHub Pages, a stable public URL that both apps fetch. It
  needs no commits, so it doesn't conflict with `master` being PR-only, and a
  failed run leaves the last good file up. A repo has one Pages site: if the
  web app is hosted there later, the two must be deployed together.
- **Opening hours:** all simplification happens in this job.

What the data looked like on 2026-12-30: 786 pharmacies, of which 765 have a
name, 721 a street address, 701 a phone number and 623 opening hours. Of those
623, 605 are a plain weekly pattern. The other 18 vary by week, season or date,
or use less common notation. Only 26 mention public holidays.

Rejected:

- Each app querying OpenStreetMap directly: two opening hours parsers, and a
  dependency on a public service while someone is using the app.
- Committing the file to a data branch: raw GitHub URLs are rate-limited and
  not meant for serving apps.
- A PR to `master` with each new file: the data would only update on a merge
  and a rebuild.

## Out of scope

- The apps: no web or iOS screens, distance calculation or "open now" logic.
- Hosting the web app. Only the JSON file is published.
- Public holidays and exceptions. The file holds regular weekly hours only, so
  on a public holiday an app could show a pharmacy as open when it's closed.
  The format's documentation says so, and the apps should tell users.
- Other data sources, such as Fimea or pharmacy websites, to fill gaps.
- Correcting the data. Mistakes are fixed in OpenStreetMap.

## Open questions

- Parse opening hours with an existing library, or a small parser of our own?
- When hours are a weekly pattern plus an exception ("PH off", or a different
  time on one date), is the weekly part kept or are the hours unknown?
- How few pharmacies is "suspiciously few"?
- What happens to the pharmacies with no name (21 on 2026-12-30)?
- GitHub Pages has to be enabled for the repo, with GitHub Actions as its
  source. When, and by whom?

---

**Next stage:** run `/sdlc`.
