# iOS app

<!-- sources: ios/project.yml ios/Package.swift ios/Phainder-Info.plist ios/Phainder/ .github/workflows/ios.yml -->

Up: [architecture](../../architecture.md) · Index: [content plan](../../content-plan.md)

## Purpose

A native SwiftUI app for iPhone, on iOS 26 and later. It lists the 10 pharmacies nearest
to the user, with the name, address, distance and opening status of each, by the same
rules as the [web app](../web-app/README.md). It can also list only the open ones. Each
entry has a directions link, and a call link if its number is known. The data comes from the published
[pharmacy file](../pharmacy-data/README.md).

The app has the same features as the web app, so it has no map and doesn't work offline.
It isn't released, and it is tested only on a simulator, because there is no Apple
Developer membership.

It is for iPhone only: `TARGETED_DEVICE_FAMILY` in @file ios/project.yml is `"1"`. An iPad
can run iPhone apps in a phone-shaped layout, but this one hasn't been tested on an iPad,
not even on a simulator. The layout has no maximum width, so it isn't ready for an iPad's
full screen. "Call" shows whenever there is a number, also on a device that can't make calls.

The app can't be built on the Linux machine it is developed on, so a GitHub Actions
workflow builds and tests it. This page covers both.

## Key files

| File | What it does |
|---|---|
| @file ios/project.yml | The project: its settings, targets and scheme. XcodeGen makes the Xcode project from it |
| @file ios/Phainder-Info.plist | The fonts, the reason for asking for the location, and light colours only. Xcode adds the rest |
| @file ios/Package.swift | Only the rules and their tests, so that they can be tested without a Mac |
| @file ios/Phainder/PhainderApp.swift | The app's entry point, with one window |
| @file ios/Phainder/ContentView.swift | The screen: chooses between the list, a message and the loading text, keeps the time, and updates on return |
| @file ios/Phainder/Loader.swift | Loads one thing and holds its state. The only place that catches and logs failures |
| @file ios/Phainder/Sources.swift | The two functions that the screen loads from, and its clock |
| @file ios/Phainder/LocationRequest.swift | Asks iOS for the permission and the location, once |
| @file ios/Phainder/PharmacyDownload.swift | Fetches the pharmacy file |
| @file ios/Phainder/Rules/PharmacyFile.swift | Reads the file, joins an address, and says if the data is old |
| @file ios/Phainder/Rules/Nearest.swift | Sorts by distance, picks the 10 nearest or the 10 nearest open ones, and counts unknown hours |
| @file ios/Phainder/Rules/OpeningHours.swift | The week's hours, the time in Finland, and whether a pharmacy is open |
| @file ios/Phainder/Rules/Distance.swift | Measures a distance and writes it as text |
| @file ios/Phainder/Rules/Links.swift | Makes the addresses of the directions and call links |
| @file ios/Phainder/PharmacyList.swift | The holiday notice, the filter and the list: a sign for the first entry, rows for the rest |
| @file ios/Phainder/PharmacyEntry.swift | The sign and the row |
| @file ios/Phainder/OpeningStatus.swift | The status line of an entry |
| @file ios/Phainder/PharmacyLinks.swift | The directions and call links of an entry |
| @file ios/Phainder/NoticeView.swift | The messages with their buttons, and the warnings above the list |
| @file ios/Phainder/FooterView.swift | The date of the data and the OpenStreetMap link |
| @file ios/Phainder/Theme.swift | The colours, and the Overpass font from `Fonts/` |
| @file ios/Phainder/UITestScript.swift | Lets a UI test decide what the app loads and what time it is. Only in debug builds |
| @file .github/workflows/ios.yml | Lints, builds and tests the app, and keeps the screenshots |

## How it works

### From start to list

1. `ContentView` starts two loaders at the same time: one for the location and one for
   the pharmacy file.
2. `LocationRequest` asks for the permission if the user hasn't answered yet, and then for
   one location. The file is fetched each time, and nothing is stored on the phone.
3. When both are ready, `sortByDistance` sorts the pharmacies, and `PharmacyList` picks
   the 10 to show. The location is used only on the phone, and is never logged.

When the app comes back from the background, both load again, because the user may have
moved or changed a setting. The old list stays until the new results are in. A result from
an attempt that isn't the latest is dropped.

### Opening status

`openingState` compares today's times with the time in Finland, whatever the phone's time
zone is. The closing time itself counts as closed. Each entry then says one of these:

- open now or closed now, with today's hours
- closed all day today
- hours unknown, when the file has `null`. It is never shown as closed

`ContentView` reads the clock when the minute changes, so the status changes while the
app is open. It also reads it as soon as the user comes back, before the data has loaded
again. The same time decides whether the data is old.

A notice above the list says that hours on public holidays may differ, because the file
doesn't have them.

### The "open now" filter

With the filter on, `pickNearestOpen` picks the 10 nearest open pharmacies, however far
they are, and the first of them is the sign. A line says how many of the 10 nearest
overall have unknown hours, unless there are none. If no pharmacy is known to be open, a
text says so. The filter isn't remembered: it is off when the app starts, and after a
message has replaced the list.

### Directions and calls

- **Directions** open Apple Maps with the pharmacy's coordinates. Maps finds the user's
  position itself, so the app doesn't pass it on, and Maps chooses how to travel. The web
  app also uses Apple Maps on an iPhone or iPad, and Google Maps on other devices.
- **Call** is there only if the file has a phone number. The job writes one at most, but
  if the file has several, separated by `;`, the first is called. Only its digits and `+`
  go into the link. iOS asks the user to confirm the call. The job leaves out foreign and
  premium-rate numbers, so the app
  [doesn't check them itself](../pharmacy-data/README.md#how-the-job-works).

VoiceOver reads the pharmacy's name after the link's text. The links are side by side,
and one under the other at the accessibility text sizes. The simulator can't make calls,
so only the unit tests check the call address.

### When something fails

The screen checks in this order, and shows the first that applies in place of the list:

| What failed | Error | Message key |
|---|---|---|
| The location isn't allowed | `LocationError.refused` | `locationRefused`, with "Open Settings" |
| The location can't be found | `LocationError.notFound` | `locationNotFound` |
| The file can't be loaded | any `PharmacyFileError` | `fileFailed` |

Each message has a "Try again" button, which loads again only what failed. A failed update
on return also replaces the list, because the old list could be for another place.

Two warnings go above a list that works: `oldData` when the data is more than 7 days old,
and `approximate` when the user shares only an approximate location.

### Texts

The app follows the language of iOS: Finnish, Swedish or English, and English for any
other. There is no switch in the app, because iOS has a language setting for each app.
The texts are in `Localizable.strings` in each `.lproj` folder, and the reason for
asking for the location is in `InfoPlist.strings`. A unit test checks that the three
languages have the same keys.

### Tests

- **Rules:** `ios/Phainder/Rules/` uses nothing that only Apple has, so its tests also run
  on Linux, in Docker. `CLAUDE.md` has the command. The other tests run only in the workflow.
- **UI tests:** `Scenario.swift` starts the app with environment variables, and
  `UITestScript.swift` replaces the real sources with the outcomes they name, one per
  attempt. `UITEST_NOW` sets the time when the app starts, and the clock runs on from there.
  `LocationPromptTests` uses the real location and permission prompt.
- **Unit tests** run inside the app, so the scheme sets the same variables. Otherwise the
  app would ask for the location and fetch the file.

### The project

`ios/Phainder.xcodeproj` is generated and not committed, so a change to the project
goes in `ios/project.yml`. There are three targets, each with its code in the folder
of the same name: `Phainder` (the app), `PhainderTests` (unit tests) and
`PhainderUITests` (UI tests). The `Phainder` scheme builds the app and runs both
test targets.

Xcode generates most of the app's `Info.plist` from the build settings and merges it with
`ios/Phainder-Info.plist`, which has the rest. That file is outside `ios/Phainder/`, so
that it isn't also copied into the app as a resource. Code signing is off, so the app runs
only on a simulator.

### The workflow

It runs on each push to a pull request that changes `ios/` or the workflow. A new push
cancels the pull request's earlier run. macOS runners are slow to get and sometimes never
start, so runs are kept few: `CLAUDE.md` says when to push.

1. `lint` runs SwiftLint on Linux with its default rules. A warning fails it too.
2. `test` starts only if `lint` passed. It generates the project, builds the app and
   runs the tests on an iPhone simulator.

### From a test to a screenshot

1. A UI test adds the screenshot as an attachment with a name, such as `list-fi`, and
   the lifetime `keepAlways`.
2. `xcodebuild` saves the attachments in `Phainder.xcresult`.
3. The workflow exports them with `xcresulttool`, and copies each PNG that
   `manifest.json` lists to `<name>.png`.
4. It uploads them as the artifact `ios-screenshots`, also when a test failed. The
   step fails if there are no screenshots.

`CLAUDE.md` has the commands that follow a run and download the screenshots.
[ios-screens](../../../ios-screens/README.md) has those of one run, which aren't updated.

## Gotchas

- **The versions are pinned in the workflow, but the runner's image isn't.** If a new
  image drops the pinned Xcode or simulator, the run fails. Pick new values from the
  [image's list of software](https://github.com/actions/runner-images/blob/main/images/macos/macos-26-arm64-Readme.md)
  and change `DEVELOPER_DIR` and `DESTINATION`, and `runs-on` for another macOS.
- **XcodeGen and SwiftLint are pinned by version and SHA-256.** Change both together.
  For XcodeGen, `minimumXcodeGenVersion` in `ios/project.yml` names the version too.
- **Two screenshots with the same name overwrite each other**, so each name has to be
  unique among all the UI tests.
- **A permission prompt stays on top until it is answered**, also over the next tests'
  screenshots, and those tests can still pass. Maps shows one when a test opens it.
- **A job can end without a runner.** GitHub then cancels `test` before its first step,
  and the run counts as failed although nothing was tested. Run it again.
- **There is no navigation bar**, so nothing covers the list when it scrolls under the
  clock. `ContentView` puts a strip in the page's colour there; `list-footer` shows it.
- **The font is chosen by its PostScript name**, not its file name. A name that doesn't
  exist gives the system font without an error; `FontTests` finds that.

## Related

- [Web app](../web-app/README.md) — the other app. They share no code
