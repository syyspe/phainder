---
brief: brief/007-ios-foundation.md
branch: 007-ios-foundation
date: 2026-12-30
---

# A minimal iOS app, built and tested in GitHub Actions — Plan

## Context

`ios/` doesn't exist and the app can't be built on this Linux machine, so no iOS change
can be verified. This stream adds the smallest SwiftUI app and a macOS workflow that
builds it, tests it and keeps its screenshots. 008, 009 and 010 build on it.

## Affected files

- `ios/project.yml` — new: the XcodeGen spec. The `.xcodeproj` is generated from it
- `ios/Phainder/PhainderApp.swift` — new: the `@main` app, with one window
- `ios/Phainder/ContentView.swift` — new: the one screen
- `ios/Phainder/VersionText.swift` — new: `versionText(in: Bundle) -> String`
- `ios/PhainderTests/VersionTextTests.swift` — new: the unit test
- `ios/PhainderUITests/StartScreenTests.swift` — new: the UI test, with a screenshot
- `.github/workflows/ios.yml` — new: jobs `lint` and `test`
- `.gitignore` — adds `ios/*.xcodeproj/`
- `CLAUDE.md` — how an iOS change is verified; see "What CLAUDE.md says"
- `REVIEW.md` — "Already caught by lint" also names SwiftLint
- `README.md` — `ios/` is no longer "not created yet"; the status line
- `brief/split-ios-app.md` — "How an iOS change is checked" points to `CLAUDE.md`

### The project (`ios/project.yml`)

- `name: Phainder`; options `minimumXcodeGenVersion: 2.49.1`,
  `bundleIdPrefix: io.github.syyspe`, `deploymentTarget: { iOS: "26.0" }`
- Base settings: `SWIFT_VERSION: "6.0"`, `MARKETING_VERSION: "0.1.0"`,
  `CURRENT_PROJECT_VERSION: "1"`, `GENERATE_INFOPLIST_FILE: YES`,
  `CODE_SIGNING_ALLOWED: NO`, `TARGETED_DEVICE_FAMILY: "1"` (iPhone only)
- Targets, each with its folder of the same name as `sources`:
  - `Phainder`: `application`, with `INFOPLIST_KEY_UILaunchScreen_Generation: YES`
  - `PhainderTests`: `bundle.unit-test`, depends on `Phainder`
  - `PhainderUITests`: `bundle.ui-testing`, depends on `Phainder`
- One scheme, `Phainder`, that builds the app and runs both test targets

### The screen

Left-aligned: "Phainder" as a large title, and "Version 0.1.0" under it. System font and
colours. `versionText` reads `CFBundleShortVersionString` from the bundle.

### The workflow (`.github/workflows/ios.yml`)

`name: iOS`; `on: pull_request` with `paths: ['ios/**', '.github/workflows/ios.yml']`;
`permissions: contents: read`; no secrets; `defaults.run.shell: bash`, so that a failure
on the left of a pipe fails the step. Actions pinned by commit:

- `actions/checkout@3d3c42e5aac5ba805825da76410c181273ba90b1 # v7.0.1`
- `actions/upload-artifact@cf430e030ddbb5b0abf93d22962f4752f3646cd9 # v7.0.2`

**`lint`** — `ubuntu-latest`, 5 minutes. Downloads `swiftlint_linux_amd64.zip` 0.65.1 from
its GitHub release, checks its SHA-256
(`caeed6f4a679c35539ffaf124f6c4ab4a8416917f7d8796279dc52b74026059d`), and runs
`swiftlint-static lint --strict ios` with the default rules.

A new push cancels the PR's earlier run, and `test` needs `lint`, so that fewer macOS runners
are used.

**`test`** — `macos-26`, 30 minutes, with
`DEVELOPER_DIR: /Applications/Xcode_26.6.app/Contents/Developer` and the destination
`platform=iOS Simulator,name=iPhone 17,OS=26.5`:

1. Generate the project: download `xcodegen.zip` 2.49.1 to `$RUNNER_TEMP`, check its SHA-256
   (`85a9fc411a8d0c1679093b9cd56f6cc4d6b360758eb8a0819cc730e10730f63b`) with
   `shasum -a 256 --check`, and run `generate --spec ios/project.yml`. Keep the zip's
   folders together: the program reads its presets from `share/`.
2. Build: `xcodebuild build-for-testing`, piped to `xcbeautify --renderer github-actions`,
   which is on the image and writes an annotation for each failure.
3. Test: `xcodebuild test-without-building -parallel-testing-enabled NO
   -resultBundlePath "$RUNNER_TEMP/Phainder.xcresult"`, piped the same way.
4. Export the screenshots: `xcrun xcresulttool export attachments`, then copy each PNG that
   `manifest.json` lists to `<attachment name>.png` with `jq`. Runs also when the tests
   failed, but not when they never ran.
5. Upload them as the artifact `ios-screenshots`, with `if-no-files-found: error`, under
   the same condition.

A comment at the top of the file says what is pinned and where to look when a new image drops
it: the `macos-26-arm64` readme in `actions/runner-images`.

### What CLAUDE.md says

A `### iOS` part under Commands replaces the paragraph that says the workflow isn't
written yet:

- iOS is built and tested only by the `iOS` workflow, on PRs that change `ios/` or the
  workflow. A change is verified when the run of the PR's last commit has passed and its
  screenshots have been looked at.
- Follow it: `gh pr checks --watch`; why it failed: `gh run view <id> --log-failed`; the
  screenshots: `gh run download <id> -n ios-screenshots -D <new folder>`.
- Build: no red step for the iOS streams after this one. The tests are committed with the
  code, and the first run is when the draft PR is opened; fixes are pushed together. A push
  cancels the run before it, and one that changes only docs starts a run too.
- Ship: the branch is already published, so sync with `git merge origin/HEAD`, not a
  rebase. Push and wait for the run before `proof.py`. Then update the draft's description
  and mark it ready, instead of `gh pr create`.
- Proof entries for iOS are `gh` commands on the run of `HEAD`; `e2e` entries are only for
  the web. The autopilot can't build an iOS stream, because it doesn't push while it builds.
- Swift tests: Swift Testing for unit tests, XCTest for UI tests. A UI test attaches a
  screenshot of each screen, with a unique kebab-case name, before its assertions.

The Architecture line for `ios/`, the test locations under Conventions and "iOS is Swift"
(now with iOS 26 and Swift 6) are brought up to date too.

## Work order

1. `Build an empty app in GitHub Actions`: `project.yml` with the app target only, an app with
   an empty `ContentView`, `.gitignore`, and the workflow with `lint` and `test` up to a plain
   `xcodebuild build`. Push, open the draft PR, and get the run green — test: none: no
   behaviour to test yet, and nothing can run a test before this step
2. `Show the version`: `versionText` — test: `VersionTextTests` `says the app's version`,
   which expects `versionText(in: .main)` to be "Version 0.1.0". The `Red:` commit also adds
   the unit test target, the workflow's test step, and a stub that returns an empty string
3. `Show the start screen`: `ContentView` — test: UI test
   `StartScreenTests.testShowsNameAndVersion`, which launches the app, attaches the screenshot
   `start`, then expects the texts "Phainder" and "Version 0.1.0". The `Red:` commit also adds
   the UI test target and the workflow's export and upload steps, so the red run keeps a
   screenshot of the empty screen
4. `Say how iOS is verified`: `CLAUDE.md`, `REVIEW.md`, `README.md` and
   `brief/split-ios-app.md` — test: none: no behaviour change

Steps 2 and 3 share their runs: push both `Red:` commits and wait for one red run that fails
on both tests, then push their code and step 4 together. Put the failing lines of the red run
in the messages of the code commits: the `Red:` commits exist before their run does.

### Notes for the build

- The unit test runs inside the app, so `Bundle.main` is the app's bundle.
- SwiftLint's `swiftlint-static` runs on this machine; the zip's other program doesn't. Run it
  before each push. Everything else is first seen in the run.
- The names of the fields in `manifest.json` (`exportedFileName`,
  `suggestedHumanReadableName`, the latter ending in `_<number>_<UUID>.png`) are from memory.
  Print the file in the first run that has one, and correct the `jq` line if they differ.
- After step 3's green run, download the artifact and look at `start.png`.

## Assumptions

Decided by the user on 2026-12-30:

- XcodeGen, not a committed `.xcodeproj`.
- iOS 26 is the oldest version.
- SwiftLint, in CI.
- An early draft PR for the red runs; iOS streams aren't run by the autopilot.
- As few macOS runs as possible — a runner can take over 10 minutes to start, for a job of
  one minute. Decided during the build.
- No red step for the iOS streams after this one, for the same reason. Decided during the build,
  after this stream's red run.

Decided by this plan:

- Runner `macos-26` with Xcode 26.6, not `xcode-27` — that image has open reports from this
  month of jobs that hang or never start (actions/runner-images #15609 and #15616). Moving
  later changes three values in the workflow.
- The Xcode path and simulator are pinned by name. The image itself can't be pinned, so when it
  drops one of them the run fails until the value is changed by hand.
- Swift Testing for unit tests and XCTest for UI tests — Apple still says to use XCTest for UI
  tests, and Swift Testing's UI support has an open launch bug in the Xcode 27.3 beta.
- iPhone only — the brief tests on an iPhone simulator, and the web app is built for a phone
  first. An iPad can still run it as an iPhone app.
- The version on the screen gives the unit test something real to check. 008 replaces the
  screen, and may drop it.
- SwiftLint's default rules, with `--strict` so that a warning fails too. The static program
  skips the rules that need SourceKit, such as `statement_position`.

## Tests

- New: unit `says the app's version`; UI `testShowsNameAndVersion`
- Failure cases: none; the app has no boundary yet. 008 decides the iOS `Errors:` and
  `Logging:` rules
- Verification command: `npm --prefix web test && npm --prefix data test`, then
  `npm --prefix web run test:e2e`; and the `iOS` run of the PR's last commit

## Docs

- Update: `docs/architecture.md` — "Parts" says that `ios/` and its workflow don't exist;
  add its entry points; "How the parts talk" says that the iOS app isn't built yet
- Update: `docs/content-plan.md` — add `ios/` and `.github/workflows/ios.yml` to `include`,
  the test folders to `exclude`, the entry points and the new page
- New: `docs/subsystems/ios-app/README.md` — the project file, the targets, the workflow, what
  is pinned and how to move it, and how a screenshot gets from a test to the artifact

## Proof

The entries read the run of `HEAD`, so push and wait for the run first.

1. `gh run download "$(gh run list --branch 007-ios-foundation --workflow iOS --json databaseId,headSha --jq ".[] | select(.headSha == \"$(git rev-parse HEAD)\") | .databaseId" | head -1)" -n ios-screenshots -D "$(mktemp -d)" && cat ios/Phainder/ContentView.swift` — the screenshots download, and the code of the one screen. The build session looks at the picture itself
2. `gh run view "$(gh run list --branch 007-ios-foundation --workflow iOS --json databaseId,headSha --jq ".[] | select(.headSha == \"$(git rev-parse HEAD)\") | .databaseId" | head -1)" --log | grep -E "says the app|testShowsNameAndVersion"` — both tests passed
3. `gh pr checks 007-ios-foundation; sed -n '/^on:/,/^permissions:/p' .github/workflows/ios.yml` — `lint` and `test` passed, and the paths that start a run
4. `gh run view "$(gh run list --branch 007-ios-foundation --workflow iOS --json databaseId,headSha --jq ".[] | select(.headSha == \"$(git log -1 --grep='^Red:' --format=%H)\") | .databaseId" | head -1)" --log-failed | tail -40` — the red run of step 3 names `testShowsNameAndVersion`
5. `d=$(mktemp -d) && gh run download "$(gh run list --branch 007-ios-foundation --workflow iOS --json databaseId,headSha --jq ".[] | select(.headSha == \"$(git rev-parse HEAD)\") | .databaseId" | head -1)" -n ios-screenshots -D "$d" && ls -l "$d"` — `start.png`, downloaded on Linux
6. `sed -n '/^### iOS/,/^## Conventions/p' CLAUDE.md` — how to follow the run and get the screenshots

---

**Next stage:** run `/sdlc`.
