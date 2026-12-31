# The iOS app

What the streams below share. Each has its own brief. A stream that has to
change something here changes this file in its own PR. The last stream moves
what is still true into `docs/` and deletes this file
(`.claude/skills/sdlc/SKILL.md`, "Splits").

## Goal

Phainder is meant to be a web app and a native iOS app, and only the web app
exists. When every stream is done:

1. A SwiftUI app in `ios/` does what the web app does: it lists the pharmacies
   nearest to the user, with their opening status, an "open now" filter,
   directions and calls.
2. Every PR that changes it is built, tested and screenshotted in GitHub
   Actions.

Out of scope: the App Store, TestFlight, signing, and running on a real iPhone;
a map in the app; using the app without a connection; changes to the data file
or the web app.

## What the streams agree on

### How an iOS change is checked

There is no Mac and no Apple Developer membership, so nothing is tried on a real
iPhone. The `iOS` part of `CLAUDE.md` says how a change is verified, and how to do
it with few macOS runs.

### Same rules as the web app

The apps share no code, but they give the same answers. Where a brief doesn't
say otherwise, the iOS app does what `docs/subsystems/web-app/README.md`
describes. The rules are in `web/src/`, and their unit tests are a source of
cases for the Swift ones.

### The data

The app reads `https://syyspe.github.io/phainder/pharmacies.json`. The format is
in `docs/subsystems/pharmacy-data/README.md`. New fields may be added to the
file, so the app ignores those it doesn't know. The user's position never leaves
the phone and is never logged.

### Languages

Finnish, Swedish and English, and English if the phone uses none of them. The
app follows iOS, which also has a language setting for each app, so there is no
switch in the app. Every stream adds its texts in all three languages. The web
app's texts in `web/src/texts.ts` are the starting point.

### The look

The road-sign look in the `UI:` line of `CLAUDE.md`, also on iOS.

## Streams

`bash .claude/skills/sdlc/streams.sh` says how far each one is.

They run one after the other: 008, 009 and 010 change the same screen.

| Stream | Needs | Why there |
|---|---|---|
| `007-ios-foundation` | — | A minimal app and the macOS workflow. First, because nothing on iOS can be checked without it |
| `008-ios-nearest-list` | `007-ios-foundation` | Location, the file and the list, with every failure message. The first version that is of use |
| `009-ios-opening-hours` | `008-ios-nearest-list` | Opening status and the "open now" filter, added to the list's entries |
| `010-ios-directions-and-calls` | `009-ios-opening-hours` | The links in each entry. It changes the entries that 009 changes |

## Decisions

- Simulator only, no release — there is no Apple Developer membership; a release
  can be a split of its own later (2026-12-30)
- The same features as the web app — a map and offline use were rejected for this
  version (2026-12-30)
- The language is chosen in iOS, not in the app — it is the usual way on iOS and
  needs no code; a switch as on the web was rejected (2026-12-30)
- No red step on iOS, and only Ship runs the workflow: once when it opens the draft PR,
  then again after everything that run found is fixed in one push — macOS runners are too
  slow to get, and sometimes never start; `CLAUDE.md` has the rule (2026-12-30)
- Directions open Apple Maps — it needs no other app; Google Maps, as on the web,
  was rejected (2026-12-30)
