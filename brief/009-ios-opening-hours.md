---
slug: 009-ios-opening-hours
date: 2026-12-30
needs: [008-ios-nearest-list]
---

# Opening hours on iOS

## Problem

The list from `008-ios-nearest-list` doesn't say whether a pharmacy is open, so the
user can walk to a closed one. The web app shows this already.

## What done looks like

1. Each pharmacy is marked open now, closed or hours unknown, in words, and shows
   today's hours when they are known. Unknown is never shown as closed.
2. "Open now" uses Finnish time, whatever the phone's time zone is.
3. The status changes while the app is open, when a pharmacy opens or closes.
4. An "open now" filter lists the 10 nearest open pharmacies, however far they are.
5. With the filter on, a line says how many of the 10 nearest overall were left out
   because their hours are unknown.
6. If no pharmacy with known hours is open, a text says so.
7. The screen says that hours on public holidays may differ.
8. The new texts are in Finnish, Swedish and English.

## Approach

- The same rules as in `web/src/openingHours.ts` and `web/src/nearest.ts`: the closing
  time itself counts as closed, `closes` can be `"24:00"`, and a day can have several
  times.
- The rules are plain Swift code with unit tests. The cases include a phone in another
  time zone, a lunch break and midnight.
- The tests set the time themselves, so they don't depend on when they run.

## Out of scope

- The hours of the whole week. The web app shows only today's.
- Which days are public holidays: the file doesn't have them.
- Remembering the filter between visits.

## Related streams

What the iOS streams share: [split-ios-app](split-ios-app.md).

## Open questions

- Does the status update as soon as the user comes back to the app, or only at the
  next minute?

---

**Next stage:** run `/sdlc`.
