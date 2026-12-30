---
slug: 002-web-nearest-pharmacies
date: 2026-12-30
needs: []
---

# Nearest pharmacies on the web

## Problem

Phainder is meant to find the nearest pharmacy in Finland, but the web app is
still the Vite starter page. The pharmacy file it needs is now published and
its format is settled, so the first usable version can be built.

## What done looks like

1. When the user allows location, the page lists the closest pharmacies,
   nearest first, each with its distance.
2. Each pharmacy is marked open now, closed or hours unknown, and shows
   today's hours when they are known. Unknown is never shown as closed.
3. From a pharmacy the user can get directions, and call it if the file has a
   phone number.
4. An "open now" filter leaves only the pharmacies that are open. Those with
   unknown hours are hidden too, and a line says how many nearby ones were left
   out for that reason.
5. Without a location, a message explains that the app needs it, with a button
   to try again.
6. The page is in Finnish, Swedish and English. It starts in the browser's
   language, or in English if that is none of the three, and has a switch.
7. The page says that hours on public holidays may differ, because the file
   doesn't cover them.
8. The page shows "© OpenStreetMap contributors", linked to
   https://www.openstreetmap.org/copyright.
9. The app is live at `https://syyspe.github.io/phainder/`, and is published
   again when it changes on `master`. The data file keeps its address,
   `https://syyspe.github.io/phainder/pharmacies.json`, and its daily update.

## Approach

- **Data:** the browser reads the published JSON file and works out distances
  and "open now" itself. There is no backend, and the location isn't sent to
  one.
- **Opening times:** they are Finnish local time, so "open now" uses Finnish
  time whatever the device's time zone is.
- **UI:** use the `frontend-design` skill for the UI work. The plan decides the
  visual direction and replaces the `UI:` line in `CLAUDE.md`.
- **Languages:** the codes are `fi`, `sv` and `en`. Names and addresses stay as
  they are in the file. Claude drafts the texts; someone who knows Finnish and
  Swedish checks them.
- **Hosting:** GitHub Pages. A repo has one Pages site, so the app and the data
  file are deployed together. A failed OpenStreetMap fetch must not block a
  release of the app, and a release must not remove the last good data file.

Rejected:

- Another host, such as Cloudflare Pages or Netlify: one more account and
  service to look after.
- Open pharmacies first in the list: a closed one next door would drop below an
  open one far away.

## Out of scope

- Searching by city, postcode or address. Without a location there is only the
  message.
- The iOS app.
- Changes to the data file's format.

## Open questions

- How many pharmacies does the list show, and what counts as "nearby" in the
  line about unknown hours?
- Which map service do directions open?
- What does an entry show when the pharmacy has no name (21 on 2026-12-30)?
- What does the page show when the data file can't be loaded, or is old?
- How do the app and the data get deployed together when only one of them has
  changed, or when the fetch fails?
- The app's `Errors:` and `Logging:` contracts in `CLAUDE.md` aren't decided.
  This stream adds the app's first boundaries, so its plan decides them.
- Who checks the Swedish texts?

---

**Next stage:** run `/sdlc`.
