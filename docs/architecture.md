# Architecture

<!-- sources: web/index.html web/src/main.tsx web/package.json web/vite.config.ts web/playwright.config.ts ios/project.yml ios/Phainder/PhainderApp.swift -->

Up: [content plan](content-plan.md)

## Purpose

Phainder finds the nearest pharmacy in Finland. It is two separate apps, one
for the web and one for iOS, showing the same pharmacy data.

## Parts

- `web/` — the web app, in React and TypeScript, built with Vite and styled
  with Tailwind CSS. It lists the pharmacies nearest to the user. Details:
  [web app](subsystems/web-app/README.md).
- `ios/` — the native SwiftUI app. It lists the pharmacies nearest to the user
  and says which are open, with links for directions and calls. A GitHub Actions
  workflow builds and tests it on a macOS runner and keeps its screenshots. Details:
  [iOS app](subsystems/ios-app/README.md).
- `data/` — the data job, in TypeScript, which Node runs directly. It makes the
  pharmacy JSON file from OpenStreetMap data. Details:
  [pharmacy data](subsystems/pharmacy-data/README.md).

Another GitHub Actions workflow publishes the web app and the file together on
GitHub Pages. It runs daily with new data, and when the web app changes on
`master`, with the file that is already published:
[publishing](subsystems/pharmacy-data/README.md#publishing).

## Entry points

- **Web app:** `web/index.html` loads `web/src/main.tsx`, which renders `App`.
- **Dev server, build and unit tests:** the scripts in `web/package.json`, all
  configured by `web/vite.config.ts`.
- **Browser tests:** `web/playwright.config.ts` starts its own dev server on
  port 5183 and runs the tests in `web/e2e/`. They answer the request for the
  file themselves.
- **iOS app:** `ios/Phainder/PhainderApp.swift` shows `ContentView`. XcodeGen makes
  the Xcode project from `ios/project.yml`.
- **iOS build and tests:** `.github/workflows/ios.yml`, on pull requests.
- **iOS rules' tests, without a Mac:** `ios/Package.swift`, in Docker.
- **Data job:** `npm --prefix data start` runs `data/src/main.ts`.
- **Age check:** `npm --prefix data run check-age` runs `data/src/checkAge.ts`,
  for the publishing workflow.

## How the parts talk

The apps share no code and never call each other, and there is no backend. The
job writes one static JSON file for both apps to read. Opening hours are
simplified in the job, so neither app interprets raw opening hours.

The web app reads the file from its own site. The iOS app reads the published
one, <https://syyspe.github.io/phainder/pharmacies.json>.

## Contracts and compatibility

OpenStreetMap data is licensed under
[ODbL 1.0](https://opendatacommons.org/licenses/odbl/1-0/), separately from the
code's MIT license:

- Both apps show "© OpenStreetMap contributors", linked to
  [openstreetmap.org/copyright](https://www.openstreetmap.org/copyright).
- The JSON file is derived from that data, so it is published under ODbL too.
