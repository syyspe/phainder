---
slug: 010-ios-directions-and-calls
date: 2026-12-30
needs: [009-ios-opening-hours]
---

# Directions and calls on iOS

## Problem

The iOS app says which pharmacy is nearest and whether it is open, but the user still
has to find the way or the phone number somewhere else. With this the app does what
the web app does.

## What done looks like

1. Each pharmacy has a directions link that opens Apple Maps with a route to it.
2. A pharmacy with a phone number has a call link, which starts a call to it.
3. A pharmacy without a number has no call link.
4. Touch targets are at least 44 points.
5. The texts are in Finnish, Swedish and English.
6. After this stream's PR has merged, `ios-screens/` in the repo's root has every
   screenshot of its last iOS run, and the README links to it and shows a few of them.

## Approach

- Directions use the pharmacy's coordinates, as on the web. Apple Maps finds the
  user's position itself, so the app doesn't pass it on.
- The number is cleaned as on the web: the first one if there are several separated by
  `;`, and only `+` and digits.
- Building the two links is plain Swift code with unit tests.
- This is the last stream of the split, so its Ship moves what is still true from the
  shared document into `docs/` and deletes it.
- The screenshots are the workflow's `ios-screenshots` artifact, downloaded with the
  command in `CLAUDE.md`, with their names kept. They go in a small PR of their own
  (`docs-ios-screens`) right after the merge: in this stream's PR, committing them would
  start another macOS run, and the pictures would no longer be from the run of the last
  commit. `ios-screens/` is outside `ios/`, so that PR starts no run. An
  `ios-screens/README.md` says what each picture shows and which commit it is from. When
  Ship hands off, it names this PR as what is left. Decided by the user on 2026-12-31.

Rejected:

- Google Maps, as on the web: Apple Maps needs no other app.

## Out of scope

- Choosing between map apps.
- The pharmacy's website. The web app doesn't show it either.

## Related streams

What the iOS streams share: [split-ios-app](split-ios-app.md).

## Open questions

- The simulator can't make calls. Is it enough that the unit tests check the link, or
  can the UI test check more?
- Should VoiceOver say which pharmacy a link belongs to? The web app's links don't.
- Walking, driving or public transport for the route, or Apple Maps' own choice?

---

**Next stage:** run `/sdlc`.
