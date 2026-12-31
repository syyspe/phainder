---
brief: brief/009-ios-opening-hours.md
branch: 009-ios-opening-hours
date: 2026-12-31
---

# Opening hours on iOS — Plan

## Context

The iOS list doesn't say whether a pharmacy is open, so the user can walk to a closed one. This
stream adds the opening status, today's hours and the "open now" filter, by the same rules as the
web app (`web/src/openingHours.ts`, `nearest.ts`, `OpeningStatus.tsx`, `PharmacyList.tsx`).

On approval, this plan is committed as `plans/009-ios-opening-hours.plan.md`. Nothing is pushed
before Ship.

## Affected files

App, `ios/Phainder/`:

- `Rules/OpeningHours.swift` — new: `TimeRange`, `Week`, `FinnishTime`, `OpeningState`,
  `toFinnishTime`, `openingState`, `hoursText`
- `Rules/PharmacyFile.swift` — `Pharmacy` gets `hours: Week?`
- `Rules/Nearest.swift` — split into `sortByDistance` and `pickNearest`; new `pickNearestOpen`
  and `countUnknownHours`
- `OpeningStatus.swift` — new: the status line of an entry
- `PharmacyEntry.swift` — the sign and the row show the status line
- `PharmacyList.swift` — the holiday notice, the filter, its two texts, and the entries
- `ContentView.swift` — holds the current time and keeps it up to date
- `Sources.swift` — a third source, `clock`, the real time by default
- `UITestScript.swift` — `UITEST_NOW`
- `Theme.swift` — the web's open colour, `#0b6b35`
- `{fi,sv,en}.lproj/Localizable.strings` — the new texts, and `oldData`

Around it:

- `ios/PhainderTests/Rules/OpeningHoursTests.swift` — new; `NearestTests.swift` and
  `PharmacyFileTests.swift` — updated
- `ios/PhainderUITests/StatusTests.swift` and `FilterTests.swift` — new; `Scenario.swift`,
  `ListTests.swift` and `ProblemTests.swift` — updated
- `README.md` — the status paragraph
- `brief/010-ios-directions-and-calls.md` — the screenshots in the repo, see below

`project.yml`, `Package.swift` and the workflow don't change: they take whole folders.

## Design

### Rules (plain Swift, tested in Docker)

- `Week: Equatable, Decodable` has seven `[TimeRange]` properties, `mon` to `sun`, so a file that
  lacks a day is unreadable and never looks closed. `func times(on weekday: Int) -> [TimeRange]`
  indexes `[sun, mon, tue, wed, thu, fri, sat]` with Foundation's weekday, where Sunday is 1.
- `toFinnishTime(_ date: Date) -> FinnishTime` (`weekday: Int`, `time: String` as `HH:MM`): a
  Gregorian `Calendar` whose `timeZone` is `Europe/Helsinki`, never `Calendar.current`.
- `openingState(of hours: Week?, at now: FinnishTime) -> OpeningState` (`open`, `closed`,
  `unknown`): `nil` is unknown; otherwise open if `opens <= time && time < closes` for one of
  today's times. The texts compare as on the web, also with `24:00`.
- `hoursText([TimeRange])`: `09:00–11:30, 12:30–17:00`.
- `sortByDistance(_:from:)` returns all; `pickNearest(sorted)` the first 10;
  `pickNearestOpen(sorted, at:)` the first 10 open ones; `countUnknownHours(sorted)` counts `nil`
  hours among the first 10.

### The time

- `Sources.clock: @MainActor () -> Date`, by default `{ .now }`. `ContentView` keeps `now` in
  `@State`, first set in `init` from the clock.
- `.task(id: scenePhase)` runs a loop until it is cancelled: set `now`, then sleep until the next
  full minute. Hours are in whole minutes, so the status changes when the minute does. SwiftUI
  restarts the task when the phase changes, so the status is right **as soon as the user comes
  back**, without waiting for the reload or the next minute. This answers the brief's open
  question.
- The sleep is `try? await Task.sleep(for:)`: its only error is the cancellation, which the
  loop's condition handles.
- `isOld` uses the same `now`, as on the web.

### Screen

- Status line under the address, 16 pt, one `Text` made by interpolating two (`+` on `Text` is
  deprecated in iOS 26). It wraps when it has to:
  - open: **Open now** Today 09:00–18:00 — bold, in the open colour in a row and white on the sign
  - closed, with hours today: **Closed now** Today 09:00–18:00
  - closed, no hours today: Closed all day today
  - unknown: Hours unknown
- Above the entries, as on the web: the holiday notice; the filter; with the filter on and a count
  over 0, the left-out line; and if there are no entries, the "none open" text.
- The filter is a native `Toggle` with the switch style, a semi-bold label, `Color.sign` as tint
  and at least 44 pt high. Its identifier is `onlyOpen`. Its state is `@State` in `PharmacyList`.
- The first *shown* entry is the sign, so with the filter on it is the nearest open one.

### Texts

From `web/src/texts.ts`, word for word. The user reviewed them there.

| Key | English | Finnish | Swedish |
|---|---|---|---|
| `open` | Open now | Avoinna nyt | Öppet nu |
| `closed` | Closed now | Nyt suljettu | Stängt nu |
| `closedToday` | Closed all day today | Tänään suljettu koko päivän | Stängt hela dagen i dag |
| `unknownHours` | Hours unknown | Aukioloajat eivät tiedossa | Öppettiderna är okända |
| `hoursToday %@` | Today %@ | Tänään %@ | I dag %@ |
| `onlyOpen` | Open now only | Vain nyt avoinna olevat | Bara de som är öppna nu |
| `leftOut %lld` | Left out of the 10 nearest because their hours are unknown: %lld | 10 lähimmästä jätetty pois, koska aukioloajat eivät ole tiedossa: %lld | Utelämnade bland de 10 närmaste eftersom öppettiderna är okända: %lld |
| `noneOpen` | No pharmacy with known hours is open now. | Yksikään apteekki, jonka aukioloajat tiedetään, ei ole nyt avoinna. | Inget apotek med kända öppettider är öppet nu. |
| `holidays` | Hours on public holidays may differ. | Aukioloajat voivat poiketa pyhäpäivinä. | Öppettiderna kan avvika på helgdagar. |
| `oldData` (changed) | This data is more than a week old, so the hours may be out of date. | Tiedot ovat yli viikon vanhoja, joten aukioloajat voivat olla vanhentuneita. | Uppgifterna är över en vecka gamla, så öppettiderna kan vara inaktuella. |

### UI tests' time and hours

- `UITEST_NOW` is seconds since 1970. The app's clock starts there at launch and then runs at
  normal speed. Without it the clock is real.
- `Scenario` gets `now: Date?` and `hours: [Int: String]`, the hours as JSON by pharmacy number.
  A pharmacy that isn't named has `null`, as now. A helper makes a week that is closed except for
  given times on Wednesday.
- The day is Wednesday 30 December 2026. Noon in Finland is `1_798_624_800`, 16:00 is
  `1_798_639_200`.

### Screenshots in the repo (for 010, not this stream)

The user wants a complete set of the iOS screens in the repo, linked from the README, because
without a Mac or a developer account nobody can be shown the app itself. 010 changes every entry,
so the set is stored once, after it. This stream only writes that into 010's brief:

- Under "What done looks like": "6. After this stream's PR has merged, `ios-screens/` in the
  repo's root has every screenshot of its last iOS run, and the README links to it and shows a
  few of them."
- Under "Approach": "The screenshots are the workflow's `ios-screenshots` artifact, downloaded
  with the command in `CLAUDE.md`, with their names kept. They go in a small PR of their own
  (`docs-ios-screens`) right after the merge: in this stream's PR, committing them would start
  another macOS run, and the pictures would no longer be from the run of the last commit.
  `ios-screens/` is outside `ios/`, so that PR starts no run. An `ios-screens/README.md` says
  what each picture shows and which commit it is from. When Ship hands off, it names this PR as
  what is left. Decided by the user on 2026-12-31."

## Work order

No step has a `Red:` commit. Steps 1 and 2 run their tests in Docker before the commit; steps 3
and 4 are first run in Ship. Before each commit: SwiftLint (the workflow's pinned static program),
and `swiftc -frontend -parse` in Docker on the changed Swift files, which finds syntax errors only.

1. `Read the opening hours`: `OpeningHours.swift` and `Pharmacy.hours` — test:
   `OpeningHoursTests`, `PharmacyFileTests`
2. `Pick the nearest open ones`: `Nearest.swift`, and its call in `ContentView` — test:
   `NearestTests`
3. `Show the opening status`: the clock, the status line, the holiday notice, their texts,
   `oldData`, `UITEST_NOW` and `Scenario` — test: UI `StatusTests`, `ListTests`, `ProblemTests`,
   and `TextsTests`
4. `Filter by open now`: the toggle, the left-out line and the "none open" text — test: UI
   `FilterTests`, and `ListTests` at the largest text size
5. `Say what the app does now`: `README.md` — test: none: no behaviour change
6. `Plan the stored screenshots`: 010's brief — test: none: no behaviour change

### Notes for the build

- Changing `Pharmacy` breaks its memberwise calls in both rule tests: add `hours:`.
- A tap in the middle of a `Toggle` hits its label, which doesn't switch it. Tap by a coordinate
  about 25 pt in from the trailing edge of `app.switches["onlyOpen"].firstMatch`, and check
  `value` (`"0"` or `"1"`) after it.
- The page is longer now. `testListFooter` needs one more fast swipe. In `testListWithLargeText`
  the first distance may start below the screen: take `list-large-text-top` first, then scroll
  slowly only until the distance is hittable, and then take `list-large-text`.
- XCUITest throws on a query by text over 128 characters. All the new texts are shorter.
- Test names start with `testStatus` and `testFilter`: the Proof section finds them in the log.
- Look up any Apple API that isn't certain in the documentation: a wrong guess costs a macOS run.

## Assumptions

- The screenshots are stored after 010, not in this stream — decided by the user on 2026-12-31.
- The status updates as soon as the user comes back — a stale "Open now" is what this feature is
  meant to prevent, and it costs no extra code.
- A native switch instead of the web's checkbox — iOS has no checkbox, and VoiceOver knows it.
- The filter turns off if a failure message replaces the list — as on the web, and the switch
  shows it.
- No left-out line when the count is 0 — as on the web.
- `oldData` now mentions hours — 008 left them out only because the app showed none.
- A file with a day missing is unreadable — the format promises all seven, and a guess could show
  a wrong "closed".

## Tests

- New, unit, in Docker, `OpeningHoursTests`: the cases of `web/src/openingHours.test.ts` (Finnish
  time in winter and summer, also past midnight; the minute before and at opening and closing; a
  lunch break; `24:00`; unknown apart from closed), Sunday and Monday as the ends of the week, and
  the hours' text with two times
- Updated, unit, in Docker: `NearestTests`: open ones beyond the 10 nearest, at most 10 open ones,
  unknown hours counted only among the 10 nearest; `PharmacyFileTests`: hours read, `null` hours,
  a missing day rejected
- New, UI:
  - `StatusTests`: `testStatusInFinnish`, `InSwedish`, `InEnglish` (`status-fi`, `-sv`, `-en`):
    open, a lunch break, closed all day and unknown, with the holiday notice.
    `testStatusChangesAtClosing` (`status-before-closing`, `status-after-closing`): starts at
    15:59:30 and waits. `testStatusOnReturn` (`status-returned`): starts at 15:59:30, goes to the
    home screen for 35 s, and says closed within 5 s of coming back
  - `FilterTests`: `testFilterShowsOnlyOpen` (`filter-off`, `filter-on`): 1 and 11 open, 2 and 3
    unknown, the rest closed; it lists 1 and 11, and the left-out count is 2.
    `testFilterWithNoneOpen` in each language (`none-open-fi`, `-sv`, `-en`)
- Updated, UI: `ListTests` (above), `ProblemTests` (the new `oldData` text)
- Failure cases: no new boundary. Hours that don't fit the format → `PharmacyFileError.unreadable`,
  with the file message
- Verification command: `npm --prefix web test && npm --prefix data test`, `npm --prefix web run
  test:e2e`, the Docker command in `CLAUDE.md`, and the `iOS` run of the PR's last commit

## Docs

- Update: `docs/subsystems/ios-app/README.md` — the purpose says that there are no hours; new key
  files; how the status, the clock and the filter work; `UITEST_NOW`; `pickNearest` no longer sorts
- Update: `docs/architecture.md` — "without opening hours so far"
- Update: `docs/content-plan.md` — what the iOS page covers
- `docs/subsystems/pharmacy-data/README.md` — check only: "as the web app does" about holidays now
  holds for both apps

## Proof

The entries that use `gh` read the run of `HEAD`, so it must have passed first. The Ship session
looks at the pictures itself.

1. `d=$(mktemp -d) && gh run download "$(gh run list --branch 009-ios-opening-hours --workflow iOS --json databaseId,headSha --jq ".[] | select(.headSha == \"$(git rev-parse HEAD)\") | .databaseId" | head -1)" -n ios-screenshots -D "$d" && ls -l "$d"/status-*` — the status in three languages
2. `docker run --rm -e TZ=America/New_York -v "$PWD/ios:/ios:ro" -w /ios swift:6.3 swift test --scratch-path /tmp/build` — the opening-hours tests pass on a machine in New York time
3. `gh run view "$(gh run list --branch 009-ios-opening-hours --workflow iOS --json databaseId,headSha --jq ".[] | select(.headSha == \"$(git rev-parse HEAD)\") | .databaseId" | head -1)" --log | grep -E "testStatus"` — the change at closing time and on return passed
4. `gh run view "$(gh run list --branch 009-ios-opening-hours --workflow iOS --json databaseId,headSha --jq ".[] | select(.headSha == \"$(git rev-parse HEAD)\") | .databaseId" | head -1)" --log | grep -E "testFilter"` — the filter tests passed
5. `d=$(mktemp -d) && gh run download "$(gh run list --branch 009-ios-opening-hours --workflow iOS --json databaseId,headSha --jq ".[] | select(.headSha == \"$(git rev-parse HEAD)\") | .databaseId" | head -1)" -n ios-screenshots -D "$d" && ls -l "$d"/filter-*` — the line with the count
6. `d=$(mktemp -d) && gh run download "$(gh run list --branch 009-ios-opening-hours --workflow iOS --json databaseId,headSha --jq ".[] | select(.headSha == \"$(git rev-parse HEAD)\") | .databaseId" | head -1)" -n ios-screenshots -D "$d" && ls -l "$d"/none-open-*` — the text when none is open
7. `grep -H holidays ios/Phainder/*.lproj/Localizable.strings ios/Phainder/PharmacyList.swift` — the notice, in three languages and on the screen; `status-*` shows it
8. `grep -HE '^"(open|closed|closedToday|unknownHours|hoursToday %@|onlyOpen|leftOut %lld|noneOpen|holidays|oldData)"' ios/Phainder/*.lproj/Localizable.strings` — each text in three languages

---

**Next stage:** run `/sdlc`.
