---
slug: 008-ios-nearest-list
date: 2026-12-30
needs: [007-ios-foundation]
---

# The nearest pharmacies on iOS

## Problem

After `007-ios-foundation` the iOS app builds but does nothing useful. This is the
first version that answers the question the app is for: which pharmacies are
nearest.

## What done looks like

1. The app asks for the location. When it is allowed, the app lists the 10 closest
   pharmacies, nearest first, each with its name, address and distance.
2. Distances are measured and rounded as on the web, and the screen says that they
   are in a straight line.
3. The first pharmacy is a large blue road sign and the rest are plain rows, as on
   the web.
4. If the location is refused, a message says so and where in the phone's settings to
   allow it. If it can't be found, a different message says that.
5. If the pharmacy file can't be loaded, a message says so.
6. Each of these has a "Try again" button that works, also after the user has fixed
   the setting and come back to the app.
7. If the data is more than 7 days old, a warning shows above the list.
8. The screen shows the date of the data and "© OpenStreetMap contributors", linked to
   https://www.openstreetmap.org/copyright.
9. All texts are in Finnish, Swedish and English, including the reason that iOS shows
   when it asks for the location.
10. The screenshots show the list in each language, and each message.
11. `CLAUDE.md` has the `Errors:` and `Logging:` rules for iOS.

## Approach

- The app fetches the published file each time it loads. Nothing is stored on the
  phone.
- Sorting, distances and reading the file are plain Swift code with unit tests,
  separate from the screens.
- The location is asked for only while the app is in use.
- This stream adds the app's first boundaries, so its plan decides the iOS error and
  logging rules, with the `error-handling` and `logging` skills. An error's own text
  is never shown.
- The tests don't depend on the published file or a real position.

Rejected:

- Pharmacies as pins on a map: not in this version, see the shared document.

## Out of scope

- Opening hours: `009-ios-opening-hours`. Until then the app shows none.
- Directions and calls: `010-ios-directions-and-calls`.
- Searching by city, postcode or address.
- Using the app without a connection.

## Related streams

What the iOS streams share: [split-ios-app](split-ios-app.md).

## Open questions

- Should the message for a refused location have a button that opens the app's page
  in Settings? On the web that wasn't possible.
- iOS lets the user share only an approximate location. Is that good enough for the
  list, or does the app say something about it?
- Does the list update when the user comes back to the app after moving?
- How do the UI tests give the app a position, a refusal, a pharmacy file and a
  failure?
- Is the Overpass font bundled with the app, and does its license ask for anything?
- How does the look work with large text sizes and dark mode? On the web it has
  light colours only.
- Who checks the new Finnish and Swedish texts?

---

**Next stage:** run `/sdlc`.
