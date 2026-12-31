# Phainder

Phainder finds the nearest pharmacy in Finland. This repo holds two apps
and the job that makes their data:

- **`web/`** — a web app in React, TypeScript and Tailwind CSS
- **`ios/`** — a native iPhone app in SwiftUI
- **`data/`** — a TypeScript job that makes the list of pharmacies

There is no backend. The job runs once a day and produces one static JSON file
of pharmacies from [OpenStreetMap](https://www.openstreetmap.org) data, with
opening hours already simplified, and both apps read it.

Anyone can edit OpenStreetMap, so the job checks the phone numbers before the apps make
call links from them. Foreign, premium-rate (`0600` and `0700`) and malformed numbers are
left out.

**Status:** both apps work. They list the nearest pharmacies, say which are open now, and
have links for directions and calls, in Finnish, Swedish and English.

- The web app is published at <https://syyspe.github.io/phainder/>.
- The iOS app isn't in the App Store. To try it, [run it on a simulator](#run-the-ios-app).
  It is for iPhone only, and hasn't been tested on an iPad.

The iOS app on a simulator, with made-up pharmacies:

<p>
  <img src="ios-screens/links-en.png" width="240" alt="The nearest pharmacy on a large blue sign, with links for directions and calls, and the next ones in rows below it">
  <img src="ios-screens/status-en.png" width="240" alt="Pharmacies that are open, on a lunch break, closed all day, and with unknown hours">
  <img src="ios-screens/filter-on.png" width="240" alt="The list with only the pharmacies that are open now">
</p>

[All the screenshots](ios-screens/README.md) show the other languages, large text and what the
app says when something fails.

## Run the web app

You need [Node.js](https://nodejs.org) 26.15.1 or later (`.nvmrc` has the
version, so `nvm install` picks it up).

```
cd web
npm install
npm run dev
```

Then open the address it prints. The page asks for your location, and the dev
server gets the pharmacies from the published file. To check the code, in the same folder:

```
npm test                          # unit tests
npm run lint
npm run build
npx playwright install chromium   # once, for the browser tests
npm run test:e2e                  # browser tests
```

## Run the iOS app

You need a Mac with Xcode 26 and an iOS 26 simulator, and
[XcodeGen](https://github.com/yonaskolb/XcodeGen) 2.49.1 or later, which makes the Xcode
project from `ios/project.yml`. From the repo root:

```
brew install xcodegen
xcodegen generate --spec ios/project.yml
open ios/Phainder.xcodeproj
```

In Xcode, choose the `Phainder` scheme and an iPhone simulator, and press Run (⌘R). Code
signing is off, so the app runs only on a simulator, not on a phone.

The app asks for your location, and the simulator has to be given one. For the centre of
Helsinki, with the simulator running:

```
xcrun simctl location booted set 60.1699,24.9384
```

If the app has already said that it can't find you, press "Try again". To run the unit and
UI tests, press ⌘U. The automated runs use Xcode 26.6 and an iPhone 17 with iOS 26.5.

### Built without a Mac

The iOS app is developed on Linux, where it can't be built. Three things stand in for a Mac:

- [A GitHub Actions workflow](.github/workflows/ios.yml) builds the app on a macOS runner,
  and runs the unit and UI tests on an iPhone simulator.
- The UI tests take a [screenshot of each screen](ios-screens/README.md), and those are
  looked at before a change is merged.
- The rules, such as distances and opening hours, are plain Swift, so their tests also run
  on Linux.

It hasn't been tested on a real iPhone, or on an iPad at all.

## Run the data job

With the same Node.js version, from the repo root:

```
npm --prefix data install
npm --prefix data start
```

It fetches the pharmacies and writes `data/dist/pharmacies.json`. The file's
format, and how it is published, are in
[docs/subsystems/pharmacy-data](docs/subsystems/pharmacy-data/README.md).

## How this repo is worked on

The repo is developed with [Claude Code](https://claude.com/claude-code) in four stages, and
each one leaves something in git that the next one reads:

```
brief  →  plan  →  code + tests  →  pull request
```

| Path | What it has |
|---|---|
| [`brief/`](brief/README.md) | What to build and why, one file per change |
| [`plans/`](plans/README.md) | How each change was to be built and checked |
| [`docs/`](docs/architecture.md) | How the code works now |
| [`CLAUDE.md`](CLAUDE.md) | The commands and conventions, for people and for Claude |
| [`REVIEW.md`](REVIEW.md) | What a review looks for |
| `.claude/` | The skills, agents and hooks that run the process |

Changes reach the default branch only through pull requests. You don't need any of this to
run the apps. The process comes from a template,
[ai-sdlc-skeleton-personal](https://github.com/syyspe/ai-sdlc-skeleton-personal), and its
README explains it in full.

## License

The code is under the [MIT license](LICENSE).

The pharmacy data is not. It comes from OpenStreetMap, © OpenStreetMap
contributors, and is available under the [Open Database License
(ODbL) 1.0](https://opendatacommons.org/licenses/odbl/1-0/). That includes the
JSON file made from it. See
[openstreetmap.org/copyright](https://www.openstreetmap.org/copyright).

The Overpass font in the iOS app is under the [SIL Open Font License
1.1](ios/Phainder/Fonts/OFL.txt).
