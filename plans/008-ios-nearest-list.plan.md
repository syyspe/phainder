---
brief: brief/008-ios-nearest-list.md
branch: 008-ios-nearest-list
date: 2026-12-30
---

# The nearest pharmacies on iOS — Plan

## Context

The iOS app is only a start screen. This stream makes it answer the app's question: which
pharmacies are nearest. It follows the web app's rules (`web/src/`) and look, and decides the
iOS error and logging rules.

macOS runners are scarce: one often takes over 10 minutes to start, or never does. So the `iOS`
workflow now runs only in Stage 4, once, and everything it finds is fixed in one push before it
runs again. To make one run likely to be enough, the plain Swift code is also compiled and tested
on this machine, in Docker.

## Before the build

Done in the planning session on approval, in this order, because Build reads `CLAUDE.md` and the
stage is read from what is committed after the plan:

1. Commit the new `### iOS` rules in `CLAUDE.md`, and the matching decision in
   `brief/split-ios-app.md`.
2. Commit this plan. Push nothing.

The rules, replacing the "Few runs", "Build" and "Ship" points:

- **Build starts no run**: push nothing and open no PR. No red step and no `Red:` commits, as
  now. Each step's tests are committed with its code.
- **Ship starts the run once.** Sync with a rebase, since nothing is published yet. Do Stage 4's
  steps up to and including "Found problems" first, without a run and without `proof.py`, and
  commit their fixes and the docs. Then push and open a draft PR, which starts the run.
- **Read the whole run before fixing anything**: every failure, and every screenshot. Fix it all,
  update the docs if needed, and push once. That push starts the second run. Repeat only if that
  one finds something.
- **A run that got no runner** has found nothing: `gh run rerun <id> --failed`, with no push.
- When the run of the last commit has passed, run `proof.py`, update the PR's description and mark
  it ready. If the default branch moves after the push, use `git merge origin/HEAD`.

## Affected files

App, `ios/Phainder/`:

- `Rules/Distance.swift` — new: `Position`, `distanceInMeters`, `distanceText`
- `Rules/Nearest.swift` — new: `NearbyPharmacy`, `pickNearest` (sorted, the first 10)
- `Rules/PharmacyFile.swift` — new: `PharmacyFile`, `Pharmacy`, `Address`, `parsePharmacyFile`,
  `addressText`, `isOld`
- `PharmacyDownload.swift` — new: `PharmacyFileError`, `fetchPharmacyFile`
- `LocationRequest.swift` — new: `UserLocation`, `LocationError`, the Core Location request
- `Loader.swift` — new: loading, failed or ready; the only place that catches and logs
- `Sources.swift` — new: the two functions the screen loads from, real by default
- `UITestScript.swift` — new, all inside `#if DEBUG`: scripted sources for the UI tests
- `ContentView.swift` — replaced: heading, content, footer; reloads on return
- `PharmacyList.swift`, `PharmacyEntry.swift`, `NoticeView.swift`, `FooterView.swift` — new
- `Theme.swift` — new: the colours of `web/src/index.css` and the Overpass font
- `PhainderApp.swift` — passes the sources
- `VersionText.swift` — deleted with its test: the web app shows no version
- `Fonts/` — new: `Overpass-Regular.ttf`, `-SemiBold.ttf`, `-Bold.ttf` and `OFL.txt`, unchanged
  from `RedHatOfficial/Overpass`
- `{fi,sv,en}.lproj/Localizable.strings` and `InfoPlist.strings` — new

Around it:

- `ios/Phainder-Info.plist` — new, outside the source folder: `UIAppFonts`,
  `NSLocationWhenInUseUsageDescription` (English), `UIUserInterfaceStyle` `Light`
- `ios/project.yml` — `INFOPLIST_FILE: Phainder-Info.plist` for the app. Xcode merges it with the
  generated one. The scheme's tests set `UITEST_LOCATIONS` and `UITEST_FILES`, so the app that
  hosts the unit tests doesn't ask for the location or fetch the file
- `ios/Package.swift` — new: only `Rules/` and its tests, for Docker
- `ios/PhainderTests/`, `ios/PhainderUITests/` — see Tests; `StartScreenTests` is deleted
- `CLAUDE.md` — the rules above; `Errors:` and `Logging:` for iOS; the Docker command
- `README.md` — status, and the font's license
- `brief/split-ios-app.md` — the decision about runs

The workflow file doesn't change: it already runs only for pull requests, so without a PR
nothing starts it.

## Design

### Rules (plain Swift, no Apple-only imports)

- Ported from `web/src/distance.ts` and `nearest.ts`: haversine with radius 6,371,000 m; under
  995 m rounded to 10 m; under 10 km to 0.1 km; otherwise whole km. Round first, then format the
  number with the locale, then a no-break space and `m` or `km`.
- `parsePharmacyFile(Data) throws`: `Decodable`, which ignores unknown fields. `name`, `address`
  and each address part are optional. `fetchedAt` has milliseconds, which `.iso8601` can reject,
  so it is read with `Date.ISO8601FormatStyle(includingFractionalSeconds: true)`.
- `isOld(fetchedAt:now:)`: more than 7 days.

### Loading

- `fetchPharmacyFile(download:)` takes a function `(URL) async throws -> (Data, URLResponse)`. The
  default is an `.ephemeral` `URLSession`, so nothing is stored on the phone.
- `LocationRequest`: a main-actor `CLLocationManagerDelegate` made for each request, with one
  continuation. Undetermined → ask for when-in-use; allowed → `requestLocation()` with
  `kCLLocationAccuracyHundredMeters`; denied or restricted → `.refused`. `requestLocation()` has
  its own timeout. The authorization callback can come more than once: start the location once,
  and clear the continuation when it is resumed. `isApproximate` is `accuracyAuthorization ==
  .reducedAccuracy`.
- `Loader<Value>` (`@MainActor @Observable`): `load()` keeps what is showing until the new result
  is in; `retry()` shows the loading text first. A result from an attempt that is no longer the
  latest is dropped: a request that iOS cut off in the background must not replace a newer list.
- On return from the background, both loaders `load()`. `ContentView` sets a flag when
  `scenePhase` becomes `.background`, and reloads at the next `.active`. The permission prompt
  only makes the app inactive, so it doesn't cause a reload.

### Screen

Order of checks as in `web/src/App.tsx`: location failed, file failed, loading, list. Above the
list: the old-data warning, then the approximate-location note. The footer is always there; its
date appears when the file has loaded.

- First entry: blue sign, thin white line inside the edge, distance at 60 pt. The rest: rows with
  the distance in a column on the left. Font sizes follow the web's and scale with the text size.
- At accessibility text sizes a row's distance goes above its name. The sign's distance stays on
  one line and shrinks if it has to.
- Buttons and the link are at least 44 pt high. Names are headings for VoiceOver.
- "Open Settings" opens `UIApplication.openSettingsURLString`, only in the refused message.

### Texts

From `web/src/texts.ts`: heading, loading, noName, locationNotFound, fileFailed, retry,
straightLine, fetched. New or changed:

| Key | English | Finnish | Swedish |
|---|---|---|---|
| `locationRefused` (after the web's first sentence) | Allow it in Settings → Privacy & Security → Location Services → Phainder. Check also that Location Services is on. | Salli sijainti kohdassa Asetukset → Tietosuoja ja suojaus → Sijaintipalvelut → Phainder. Tarkista myös, että Sijaintipalvelut on käytössä. | Tillåt platsen i Inställningar → Integritet och säkerhet → Platstjänster → Phainder. Kontrollera också att Platstjänster är på. |
| `openSettings` | Open Settings | Avaa Asetukset | Öppna Inställningar |
| `approximate` | Phainder only has your approximate location, so the order and the distances may be wrong. You can allow your precise location in Settings. | Phainder tietää vain likimääräisen sijaintisi, joten järjestys ja etäisyydet voivat olla väärin. Voit sallia tarkan sijainnin Asetuksista. | Phainder känner bara till din ungefärliga plats, så ordningen och avstånden kan vara fel. Du kan tillåta din exakta plats i Inställningar. |
| `oldData` | This data is more than a week old, so it may be out of date. | Tiedot ovat yli viikon vanhoja, joten ne voivat olla vanhentuneita. | Uppgifterna är över en vecka gamla, så de kan vara inaktuella. |
| Location reason | Your location is used to find the nearest pharmacies. It stays on your phone. | Sijaintiasi käytetään lähimpien apteekkien löytämiseen. Se ei lähde puhelimestasi. | Din plats används för att hitta de närmaste apoteken. Den lämnar inte telefonen. |

### UI tests' sources

The test sets the launch environment: `UITEST_LOCATIONS`, a list such as `refused,60.17 24.94`
with one outcome per attempt (also `notFound`, and `approximate 60.17 24.94`); `UITEST_FILES`,
such as `failed,ok`; and `UITEST_FILE_JSON`. The last outcome repeats. The JSON goes through
`parsePharmacyFile`. A source with no variable is the real one.

## Work order

No step has a `Red:` commit. Steps 1 and 2 run their tests in Docker before the commit. The others
are first run in Stage 4. Before each commit: SwiftLint (the workflow's pinned static program),
and `swiftc -frontend -parse` in Docker on the changed Swift files, which finds syntax errors only.

1. `Measure and sort distances`: `Package.swift`, `Distance.swift`, `Nearest.swift`, the `Pharmacy`
   and `Address` types that it sorts, and the Docker command in `CLAUDE.md` — test: `DistanceTests`, `NearestTests`
2. `Read the pharmacy file`: `PharmacyFile.swift` — test: `PharmacyFileTests`
3. `Load the file and the location`: `PharmacyDownload.swift`, `LocationRequest.swift`,
   `Loader.swift`, `Sources.swift`, `Phainder-Info.plist`, `InfoPlist.strings`, and the
   `Errors:` and `Logging:` lines — test: `PharmacyDownloadTests`, `LoaderTests`
4. `Show the list`: theme, font, texts, the views, `UITestScript.swift`; delete the version text
   and its tests — test: `TextsTests`, `FontTests`, UI `ListTests`
5. `Show what went wrong`: `NoticeView`, retry, "Open Settings", both warnings — test: UI
   `ProblemTests`
6. `Update on return`: the reload — test: UI `ReturnTests`
7. `Ask for the real location`: no new app code unless the test needs it — test: UI
   `LocationPromptTests`
8. `Say what the app does now`: `README.md` — test: none: no behaviour change

### Notes for the build

- Docker, from the repo root. The repo is read-only in the container, so nothing is left in it:
  `docker run --rm -v "$PWD/ios:/ios:ro" -w /ios swift:6.3 swift test --scratch-path /tmp/build`.
  If SwiftPM needs to write beside `Package.swift`, copy `/ios` inside the container first.
- The package's target is named `Phainder`, so `@testable import Phainder` works in both places.
- SwiftLint's default rules reject trailing commas, lines over 120 characters and names under 3
  letters.
- XCUITest throws on a query by text over 128 characters. Find messages by accessibility
  identifier and compare `label`.
- Read the fonts' PostScript names from the files (`fc-scan`) before using them in `Font.custom`.
- A UI test sets the language with `-AppleLanguages (fi) -AppleLocale fi_FI`. iOS shows the
  permission prompt in the simulator's own language, so its Finnish and Swedish texts are checked
  by `TextsTests`.
- Start the UI tests' names with `testList`, `testProblem`, `testReturn` and `testPrompt`: the
  Proof section finds them in the log by class or by name.
- Look up any Apple API that isn't certain in the documentation: a wrong guess costs a macOS run.

## Assumptions

Decided by the user on 2026-12-30:

- The iOS workflow runs only in Stage 4: once, then again after all fixes. A rule for all iOS
  streams, so it goes in `CLAUDE.md`.
- Plain Swift code is tested locally in Docker (`swift:6.3`).
- "Open Settings" beside "Try again" when the location is refused.
- An approximate location gives the list with a note.
- The app updates by itself when it comes back from the background.

Decided by this plan:

- If the update on return fails, its message replaces the old list — an old list with no warning
  could be for another place.
- Light colours only, also in dark mode — the `UI:` line says so.
- The Overpass font is bundled — the look depends on it. Its license (OFL 1.1) asks that the
  copyright and license go with each copy, so `OFL.txt` is in the app too.
- The user checks the new Finnish and Swedish texts in the PR — the texts are in the table above.
- `.strings` files, not a string catalog — easier to review in a diff.
- The old-data warning doesn't mention hours, because the app shows none until 009.
- The scripted sources are in the app under `#if DEBUG`, so a release build doesn't have them. Two
  UI tests use the real location and prompt, so that code is run too.

## Contracts

- Errors (iOS): code throws an enum case that names the failure and keeps the underlying error:
  `PharmacyFileError` (`unreachable`, `badStatus`, `unreadable`) and `LocationError` (`refused`,
  `notFound`). `Loader.swift` is the only place that catches them for the user; code that wraps an
  error may catch it to rethrow. The screen chooses a message by the error in the user's language,
  with "Try again", and never shows the error's own text.
- Logging (iOS): Apple's `Logger`, subsystem `io.github.syyspe.Phainder`. `Loader.swift` writes one
  `error` per failure, with a fixed message and the error; nothing else logs. The user's position
  is never logged.

## Tests

- New, unit, also in Docker: `DistanceTests` and `NearestTests` with the cases of
  `web/src/distance.test.ts` and `nearest.test.ts`, a Finnish decimal comma, and at most 10
  entries; `PharmacyFileTests`: a full pharmacy, one with only the required fields, an unknown
  field, address texts with missing parts, exactly 7 days and just over
- New, unit, only in the workflow: `PharmacyDownloadTests`; `LoaderTests` (ready, failed, retry,
  keeps the old value while loading, drops an older attempt's result); `TextsTests` (the three
  languages have the same keys and the location reason); `FontTests` (each font loads)
- New, UI, each with screenshots:
  - `ListTests`: `list-fi`, `list-sv`, `list-en`, `list-footer`, `list-large-text`
  - `ProblemTests`: `refused-fi`, `-sv`, `-en`, then retry to the list; the same three for
    `not-found` and `file-failed`; `old-data`; `approximate`
  - `ReturnTests`: refused, "Open Settings" (`settings`), back to the app, and the list shows
    without a tap (`returned`)
  - `LocationPromptTests`: reset the permission, set the simulator's position, `location-prompt`,
    allow, and the list shows; and once more with a refusal, `prompt-refused`
- Deleted: `VersionTextTests`, `StartScreenTests`
- Failure cases: no connection → `unreachable`; status 404 → `badStatus`; not JSON, no list, or a
  bad date → `unreadable`, all with the file message. Refused or restricted → the refused message;
  no position or a timeout → the not-found message. Both failed → the location message first
- Verification command: `npm --prefix web test && npm --prefix data test`, `npm --prefix web run
  test:e2e`, the Docker command, and the `iOS` run of the PR's last commit

## Docs

- Update: `docs/subsystems/ios-app/README.md` — purpose, key files, how it works, failures, the
  local tests; its version-text parts are no longer true
- Update: `docs/architecture.md` — `ios/` is more than a start screen, and it reads the file
- Update: `docs/content-plan.md` — `ios/Package.swift` as an entry point; exclude the fonts'
  license and the `.strings` files if `doc-check.py` asks for them

## Proof

The entries read the run of `HEAD`, so it must have passed first. The Ship session looks at the
pictures itself.

1. `gh run view "$(gh run list --branch 008-ios-nearest-list --workflow iOS --json databaseId,headSha --jq ".[] | select(.headSha == \"$(git rev-parse HEAD)\") | .databaseId" | head -1)" --log | grep -E "ListTests|LocationPromptTests|testList|testPrompt"` — the prompt and the list passed
2. `docker run --rm -v "$PWD/ios:/ios:ro" -w /ios swift:6.3 swift test --scratch-path /tmp/build` — the distance and sorting tests pass
3. `d=$(mktemp -d) && gh run download "$(gh run list --branch 008-ios-nearest-list --workflow iOS --json databaseId,headSha --jq ".[] | select(.headSha == \"$(git rev-parse HEAD)\") | .databaseId" | head -1)" -n ios-screenshots -D "$d" && ls -l "$d"/list-*` — the sign and the rows
4. `d=$(mktemp -d) && gh run download "$(gh run list --branch 008-ios-nearest-list --workflow iOS --json databaseId,headSha --jq ".[] | select(.headSha == \"$(git rev-parse HEAD)\") | .databaseId" | head -1)" -n ios-screenshots -D "$d" && ls -l "$d"/refused-* "$d"/not-found-*` — both location messages
5. `d=$(mktemp -d) && gh run download "$(gh run list --branch 008-ios-nearest-list --workflow iOS --json databaseId,headSha --jq ".[] | select(.headSha == \"$(git rev-parse HEAD)\") | .databaseId" | head -1)" -n ios-screenshots -D "$d" && ls -l "$d"/file-failed-*` — the file message
6. `gh run view "$(gh run list --branch 008-ios-nearest-list --workflow iOS --json databaseId,headSha --jq ".[] | select(.headSha == \"$(git rev-parse HEAD)\") | .databaseId" | head -1)" --log | grep -E "ProblemTests|ReturnTests|testProblem|testReturn"` — each retry, and the return from Settings, passed
7. `d=$(mktemp -d) && gh run download "$(gh run list --branch 008-ios-nearest-list --workflow iOS --json databaseId,headSha --jq ".[] | select(.headSha == \"$(git rev-parse HEAD)\") | .databaseId" | head -1)" -n ios-screenshots -D "$d" && ls -l "$d"/old-data.png` — the warning over the list
8. `d=$(mktemp -d) && gh run download "$(gh run list --branch 008-ios-nearest-list --workflow iOS --json databaseId,headSha --jq ".[] | select(.headSha == \"$(git rev-parse HEAD)\") | .databaseId" | head -1)" -n ios-screenshots -D "$d" && ls -l "$d"/list-footer.png` — the date and the OpenStreetMap link
9. `grep -H . ios/Phainder/*.lproj/*.strings` — every text in three languages
10. `d=$(mktemp -d) && gh run download "$(gh run list --branch 008-ios-nearest-list --workflow iOS --json databaseId,headSha --jq ".[] | select(.headSha == \"$(git rev-parse HEAD)\") | .databaseId" | head -1)" -n ios-screenshots -D "$d" && ls -l "$d"` — all the screenshots
11. `sed -n '/^- Errors:/,/^- UI:/p' CLAUDE.md` — the iOS error and logging rules

## Risks / rollback

- The screens, the font and the location code can't be compiled here. If the first run stops at a
  compile error, its tests haven't run, so the second run can still find problems. One run and one
  retest is the aim, not a guarantee.

---

**Next stage:** run `/sdlc`.
