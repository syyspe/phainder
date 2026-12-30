---
slug: 007-ios-foundation
date: 2026-12-30
needs: []
---

# A minimal iOS app, built and tested in GitHub Actions

## Problem

`ios/` doesn't exist, and the app can't be built on the Linux machine that this
repo is developed on. Until a macOS runner builds it, runs its tests and takes
its screenshots, no iOS change can be verified.

## What done looks like

1. `ios/` has a SwiftUI app named Phainder that starts and shows one simple
   screen.
2. It has one unit test and one UI test, and both pass.
3. A GitHub Actions workflow builds the app and runs both kinds of test on an
   iPhone simulator on a macOS runner. It runs on PRs that change `ios/` or the
   workflow itself.
4. A failed build or test fails the run, and the log says which test failed.
5. The UI test takes a screenshot, and the run keeps the screenshots where they can
   be downloaded from Linux with `gh`.
6. `CLAUDE.md` says how an iOS change is verified, now that the workflow exists:
   how to follow the run and get the screenshots.

## Approach

- Everything in `ios/` has to be possible to write and review as text on Linux,
  without opening Xcode.
- No signing: the simulator doesn't need it.
- The workflow needs only read access to the repo and no secrets. Its actions are
  pinned to a commit, as in `pages.yml`.

## Out of scope

- Location, the pharmacy file and the list: `008-ios-nearest-list`.
- The final look, an app icon and the three languages.
- Signing, TestFlight and the App Store.

## Related streams

What the iOS streams share: [split-ios-app](split-ios-app.md). The other three
wait for this one.

## Open questions

- How is the Xcode project kept: generated from a text file, for example with
  XcodeGen, or committed as it is? A generator is a new dependency.
- What is the oldest iOS version that the app supports?
- Which macOS runner, Xcode version and simulator, and how are they pinned, so that
  a new runner image doesn't break the run?
- XCTest or Swift Testing for the unit tests?
- Is there a linter or formatter for Swift? If so, does it run on Linux?
- How do the autopilot's and Stage 4's proof steps work for a change that can't be
  run locally?

---

**Next stage:** run `/sdlc`.
