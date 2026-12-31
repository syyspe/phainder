---
brief: brief/010-ios-directions-and-calls.md
branch: 010-ios-directions-and-calls
date: 2026-12-31
---

# Directions and calls on iOS — Plan

## Context

The iOS app says which pharmacy is nearest and whether it is open, but not how to get there or
its number. This stream adds a directions link and a call link to each entry, as on the web
(`web/src/PharmacyLinks.tsx`), but with Apple Maps. It is the last stream of the iOS split.

On approval, this plan is committed as `plans/010-ios-directions-and-calls.plan.md`. Nothing is
pushed before Ship.

## Affected files

App, `ios/Phainder/`:

- `Rules/Links.swift` — new: `directionsURL(to:)` and `callURL(for:)`
- `Rules/PharmacyFile.swift` — `Pharmacy` gets `phone: String?`, after `address`
- `PharmacyLinks.swift` — new: the two links of an entry
- `PharmacyEntry.swift` — `PharmacyDetails` shows the links under the status, in the tint colour that
  the sign and the row set
- `{fi,sv,en}.lproj/Localizable.strings` — `directions` and `call`

Around it:

- `ios/PhainderTests/Rules/LinksTests.swift` — new; `PharmacyFileTests.swift` and
  `NearestTests.swift` — updated
- `ios/PhainderUITests/LinkTests.swift` — new; `Scenario.swift` and `ListTests.swift` — updated
- `README.md` — the status paragraph

In Ship: the docs under Docs below, and `brief/split-ios-app.md` is deleted.

`project.yml`, `Package.swift` and the workflow don't change: they take whole folders.

## Design

### Rules (plain Swift, tested in Docker)

- `directionsURL(to pharmacy: Pharmacy) -> URL`:
  `https://maps.apple.com/directions?destination=<lat>,<lon>`. This is Apple's
  [unified Maps URL](https://developer.apple.com/documentation/mapkit/unified-map-urls), for iOS
  18.4 and later. Without `source`, Maps starts from the user's current location. There is no
  `mode`, so Maps chooses how to travel.
- `callURL(for phone: String) -> URL`: `tel:` and the text before the first `;`, with only `+` and
  the digits 0–9 kept.
- Both build the address from numbers or filtered characters, so `URL(string:)!` is safe, as in
  `FooterView`.

### Screen

- `PharmacyLinks(pharmacy:name:)` has one or two SwiftUI `Link`s. `name` is the `Text` that
  `PharmacyDetails` already makes, so a pharmacy without a name is called "Pharmacy" here too.
- Each link: Overpass semi-bold 16 pt, underlined, in the tint colour: white on the sign and `Color.ink` in a row (a colour
  parameter would have given `PharmacyDetails` a fourth). It is at
  least 44 × 44 pt, left-aligned, with `contentShape(.rect)` so that the whole area can be tapped.
  The minimum width matters: "Ring" is narrower than 44 pt. No icons and no filled buttons: the
  sign stays the only bold element.
- Side by side with 24 pt between them; at accessibility text sizes one under the other. The same
  `AnyLayout` pattern as in `PharmacyRow`. A text that is still too wide shrinks, as the sign's
  distance does, instead of breaking inside the word (added in Ship: "Vägbeskrivning").
- VoiceOver reads "Directions, Esimerkkiapteekki":
  `.accessibilityLabel(Text("\(Text("directions")), \(name)"))`. The label begins with the visible
  text, so Voice Control still finds the link by it.
- iOS itself asks the user to confirm before it calls, so the app doesn't.

### Texts

From `web/src/texts.ts`, word for word.

| Key | English | Finnish | Swedish |
|---|---|---|---|
| `directions` | Directions | Reittiohjeet | Vägbeskrivning |
| `call` | Call | Soita | Ring |

## Work order

No step has a `Red:` commit (`CLAUDE.md`, iOS). Step 1 runs its tests in Docker before the commit;
step 2's tests first run in Ship. Before each commit: SwiftLint (the workflow's pinned static
program), and `swiftc -frontend -parse` in Docker on the changed Swift files, which finds syntax
errors only.

1. `Make the links' addresses`: `Links.swift` and `Pharmacy.phone` — test: `LinksTests`,
   `PharmacyFileTests`
2. `Show directions and call links`: `PharmacyLinks.swift`, its place in `PharmacyEntry`, the texts,
   and phone numbers in `Scenario` — test: UI `LinkTests`, `ListTests`, and `TextsTests`
3. `Say what the app does now`: `README.md` — test: none: no behaviour change

### Notes for the build

- `phone` breaks the memberwise calls of `Pharmacy` in `PharmacyFileTests` (two) and `NearestTests`
  (one).
- `Scenario` gets `phones: [Int: String]`, by pharmacy number. The others have `null`, like the
  hours.
- Find a link with `app.descendants(matching: .any)[label].firstMatch`, as `testListFooter` does: a
  SwiftUI `Link` isn't always a `link` to XCUITest.
- Each entry is about 46 pt taller, so the page is about 460 pt longer: `testListFooter` needs one
  more fast swipe.
- Take every screenshot before the assertions. For Maps, keep the result of
  `wait(for: .runningForeground, timeout: 30)`, take the screenshot, then assert.
- Look up any Apple API that isn't certain in the documentation: a wrong guess costs a macOS run.

## Assumptions

- Decided by the user on 2026-12-31: Maps chooses how to travel; VoiceOver names the pharmacy; the
  UI test taps Directions but not Call.
- A phone text without any digits isn't handled — as on the web, and none of the 701 numbers in the
  published file is like that (checked on 2026-12-31).
- The links stay in place when the text is large, one under the other — side by side,
  "Reittiohjeet" and "Soita" don't fit at the largest sizes.
- The links to `split-ios-app.md` in the briefs 007–010 stay when the file is deleted — briefs are a
  record of their time, and git keeps the file.

## Tests

- New, unit, in Docker, `LinksTests`: the directions address of a pharmacy; a number with spaces and
  a hyphen; the first of two numbers separated by `;`; a number without `+`
- Updated, unit, in Docker: `PharmacyFileTests`: a phone number read, and a missing one is `nil`,
  one that isn't text is rejected; `NearestTests`: only the new argument
- New, UI, `LinkTests`:
  - `testLinksInFinnish`, `InSwedish`, `InEnglish` (`links-fi`, `-sv`, `-en`): pharmacy 1 has two
    numbers, 2 has none and no name. Both links of 1 are there, by their full VoiceOver labels, and
    are at least 44 × 44 pt; 2 has directions and no call link
  - `testLinksWithLargeText` (`links-large-text`): in Swedish, which has the longest word, at the largest
    size, both links can be tapped and stay inside the screen
  - `testDirectionsOpenAppleMaps` (`directions-in-maps`): a tap brings `com.apple.Maps` to the front.
    The test then refuses the location prompt of Maps, which would cover the next screenshots
- Updated, UI: `ListTests` (the extra swipe)
- Failure cases: no new boundary. A `phone` that isn't text → `PharmacyFileError.unreadable`, with
  the file message, as for any other field
- Verification command: `npm --prefix web test && npm --prefix data test`, `npm --prefix web run
  test:e2e`, the Docker command in `CLAUDE.md`, and the `iOS` run of the PR's last commit

## Docs

- Update: `docs/subsystems/ios-app/README.md` — the purpose says that there are no links yet; new key
  files; a "Directions and calls" section. From the split document: simulator only and no release,
  no map and no offline use, the language chosen in iOS, Apple Maps instead of Google Maps, and why
  the runs are few
- Update: `docs/architecture.md` — what the iOS app does
- Update: `docs/content-plan.md` — what the iOS page covers
- Delete: `brief/split-ios-app.md`, once what is still true has moved

When Ship hands off, it names what is left after the merge: the PR `docs-ios-screens`, with
`ios-screens/`, its `README.md`, and the link and a few pictures in the root `README.md`.

## Proof

The entries that use `gh` read the run of `HEAD`, so it must have passed first. The Ship session
looks at the pictures itself.

1. `docker run --rm -v "$PWD/ios:/ios:ro" -w /ios swift:6.3 swift test --scratch-path /tmp/build && gh run view "$(gh run list --branch 010-ios-directions-and-calls --workflow iOS --json databaseId,headSha --jq ".[] | select(.headSha == \"$(git rev-parse HEAD)\") | .databaseId" | head -1)" --log | grep -E "testDirections"` — the address is right, and a tap opened Apple Maps; `directions-in-maps` shows it
2. `docker run --rm -v "$PWD/ios:/ios:ro" -w /ios swift:6.3 swift test --scratch-path /tmp/build` — the call address tests passed. The simulator can't make the call itself
3. `d=$(mktemp -d) && gh run download "$(gh run list --branch 010-ios-directions-and-calls --workflow iOS --json databaseId,headSha --jq ".[] | select(.headSha == \"$(git rev-parse HEAD)\") | .databaseId" | head -1)" -n ios-screenshots -D "$d" && ls -l "$d"/links-*` — the second pharmacy has no call link
4. `gh run view "$(gh run list --branch 010-ios-directions-and-calls --workflow iOS --json databaseId,headSha --jq ".[] | select(.headSha == \"$(git rev-parse HEAD)\") | .databaseId" | head -1)" --log | grep -E "testLinks"` — the tests that measure the links passed
5. `grep -HE '^"(directions|call)"' ios/Phainder/*.lproj/Localizable.strings` — each text in three languages
6. None — it is done in a PR of its own after this one has merged

## Risks / rollback

- `testDirectionsOpenAppleMaps` depends on Apple's app in the simulator, which may show a welcome
  screen or a permission prompt. The test therefore checks only that Maps is in front, not that a
  route is drawn. If it is unsteady in Ship, ask the user before dropping it.

---

**Next stage:** run `/sdlc`.
