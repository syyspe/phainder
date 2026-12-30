# iOS app

<!-- sources: ios/project.yml ios/Phainder/ .github/workflows/ios.yml -->

Up: [architecture](../../architecture.md) · Index: [content plan](../../content-plan.md)

## Purpose

A native SwiftUI app for iPhone, on iOS 26 and later. So far it is only a start
screen with the app's name and version. It doesn't read the
[pharmacy file](../pharmacy-data/README.md) yet.

The app can't be built on the Linux machine it is developed on, so a GitHub Actions
workflow builds and tests it. This page covers both.

## Key files

| File | What it does |
|---|---|
| @file ios/project.yml | The project: its settings, targets and scheme. XcodeGen makes the Xcode project from it |
| @file ios/Phainder/PhainderApp.swift | The app's entry point, with one window |
| @file ios/Phainder/ContentView.swift | The start screen |
| @file ios/Phainder/VersionText.swift | The version text, read from the app's bundle |
| @file .github/workflows/ios.yml | Lints, builds and tests the app, and keeps the screenshots |

## How it works

### The project

`ios/Phainder.xcodeproj` is generated and not committed, so a change to the project
goes in `ios/project.yml`. There are three targets, each with its code in the folder
of the same name: `Phainder` (the app), `PhainderTests` (unit tests) and
`PhainderUITests` (UI tests). The `Phainder` scheme builds the app and runs both
test targets.

There is no `Info.plist` file: Xcode generates it from the build settings. The version
is `MARKETING_VERSION`, and `versionText` reads it from the bundle as
`CFBundleShortVersionString`. Code signing is off, so the app runs only on a
simulator.

### The workflow

It runs on each push to a pull request that changes `ios/` or the workflow. A new push
cancels the pull request's earlier run.

1. `lint` runs SwiftLint on Linux with its default rules. A warning fails it too.
2. `test` starts only if `lint` passed. It generates the project, builds the app and
   runs the tests on an iPhone simulator.

### From a test to a screenshot

1. A UI test adds the screenshot as an attachment with a name, such as `start`, and
   the lifetime `keepAlways`.
2. `xcodebuild` saves the attachments in `Phainder.xcresult`.
3. The workflow exports them with `xcresulttool`, and copies each PNG that
   `manifest.json` lists to `<name>.png`.
4. It uploads them as the artifact `ios-screenshots`, also when a test failed. The
   step fails if there are no screenshots.

`CLAUDE.md` has the commands that follow a run and download the screenshots.

## Gotchas

- **The versions are pinned in the workflow, but the runner's image isn't.** If a new
  image drops the pinned Xcode or simulator, the run fails. Pick new values from the
  [image's list of software](https://github.com/actions/runner-images/blob/main/images/macos/macos-26-arm64-Readme.md)
  and change `DEVELOPER_DIR` and `DESTINATION`, and `runs-on` for another macOS.
- **XcodeGen and SwiftLint are pinned by version and SHA-256.** Change both together.
  For XcodeGen, `minimumXcodeGenVersion` in `ios/project.yml` names the version too.
- **Two screenshots with the same name overwrite each other**, so each name has to be
  unique among all the UI tests.
- **A job can end without a runner.** GitHub then cancels `test` before its first step,
  and the run counts as failed although nothing was tested. Run it again.
- **The tests expect the version as text**, so a change to `MARKETING_VERSION` also
  changes both tests.

## Related

- [Web app](../web-app/README.md) — the other app. They share no code
