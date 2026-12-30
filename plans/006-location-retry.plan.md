---
brief: brief/006-location-retry.md
branch: 006-location-retry
date: 2026-12-30
---

# Make "Try again" work after a refusal — Plan

## Context

On an iPhone, WebKit keeps a refusal of the location until the page is reloaded, so
"Try again" shows the same message at once, even after the user has fixed the setting.
And when location is off in Windows, Edge reports "not found", and that message gives
the user nothing to do. After this change "Try again" reloads the page after a refusal,
keeping the chosen language, and the "not found" message points to the device's settings.

## Affected files

- `web/src/App.tsx` — keeps the language in the history entry; after a refusal, "Try
  again" reloads the page
- `web/src/texts.ts` — new `locationNotFound` in three languages
- `web/e2e/languages.spec.ts`, `web/e2e/problems.spec.ts` — tests

`location.ts`, `useLoaded.ts` and `Notice.tsx` don't change: `wasRefused` already tells
a refusal apart, and `Notice` already takes an `onRetry`.

### The language

- When the user picks a language, `App` calls `history.replaceState({ language }, '')`
  as well as `setLanguage`.
- The first value of the state is `history.state?.language ??
  startingLanguage(navigator.language)`.
- The browser keeps `history.state` over a reload. The address doesn't change, and a
  new visit has no state, so it starts in the browser's language as today.

### The button

In `Content`, where the location has failed: `onRetry` is
`() => window.location.reload()` if `wasRefused(error)`, otherwise `location.retry`.
It has to be `window.location`, because the `location` prop hides the global one.

### The text

`locationNotFound`

- en: Your location couldn't be found. Check that location is on in your device's
  settings, and try again.
- fi: Sijaintiasi ei löytynyt. Tarkista, että sijainti on käytössä laitteen
  asetuksissa, ja yritä uudelleen.
- sv: Din plats kunde inte hittas. Kontrollera att platstjänster är på i enhetens
  inställningar och försök igen.

## Work order

1. `Keep the language over a reload`: the history entry, written on each change of
   language and read at the start — test: e2e `keeps the chosen language over a reload`
2. `Reload after a refusal`: the button's choice in `Content` — test: e2e `asks for the
   location again`, changed as described below. The same commit extends e2e `loads the
   file again after a failure` to check that there is no reload; that part passes
   already, so it can't fail first
3. `Say what to do when the location is not found`: the new text — test: e2e `asks for
   the location again when it is unavailable`, `asks for the location again when it is
   timed out` and `says that the location is not found in a browser without geolocation`

### Notes for the tests

- Chromium lets a page ask again after a refusal, so the test has to act like WebKit.
  Before `openPage`, an `addInitScript` wraps `navigator.geolocation.getCurrentPosition`:
  it calls the browser's own method, remembers an error with code 1, and from then on
  gives that error at once. The script runs again in each new document, so only a reload
  clears the memory. Without the reload the test fails on today's code.
- `asks for the location again`: after the three messages, press "Svenska", grant the
  permission and press "Försök igen". Then expect one list item, no alert, and the
  heading `Närmaste apotek`: this covers the language over the button's own reload.
- Attach `location-allowed` only after the list item is there. A screenshot straight
  after the click could catch the page halfway through the reload. The
  `location-refused` screens still come before, so the proof page can compare those.
- `keeps the chosen language over a reload`: in the English browser press "Suomi", call
  `page.reload()`, wait for `networkidle`, attach `language-after-reload`, then expect
  the Finnish heading and `aria-pressed` on "Suomi".
- No reload after a file failure: set a data attribute on `<html>` before pressing "Try
  again" and expect it to be there after the list shows. For a location that isn't
  found the existing tests already show it: a reload would run their init script again,
  and the location would fail again.

## Assumptions

Decided by the user on 2026-12-30:

- The language is kept in the browser's history entry, not in the address or in session
  storage.

Decided by this plan:

- The language is saved at every change, not only when "Try again" is pressed, so a
  reload by hand keeps it too — one rule, and an old choice can't come back.
- Edge's code for location being off in Windows isn't looked up — codes 2 and 3 get the
  same message.
- A browser without geolocation gets the new text too — it shares the message today.
- `window.location.reload()` clears WebKit's refusal as a reload by hand does — tried
  only by hand on the user's iPhone. The check after the merge covers it.

## Tests

- New: e2e `keeps the chosen language over a reload`
- Updated: in `web/e2e/problems.spec.ts`, `asks for the location again`, `loads the file
  again after a failure` (four tests) and the three tests with the "not found" message
- Verification command: `npm --prefix web test && npm --prefix data test`, then
  `npm --prefix web run test:e2e`; also the `web` build and lint

After the merge, because the site is published only from `master` (the PR lists these):

1. On the iPhone, set Safari Websites to Never and open the page: the refusal shows.
2. Pick a language other than the phone's. Set Safari Websites to "Ask Next Time" and
   press "Try again": Safari asks for permission, or the list shows, in that language.
3. The same in Chrome on the iPhone, with Chrome's own entry in Location Services.
4. In Edge, with location off in Windows: the new "not found" text shows. Turn location
   on and press "Try again": the list shows.

## Docs

- Update: `docs/subsystems/web-app/README.md` — "Languages" says that the choice isn't
  remembered; the table under "When something fails" (what "Try again" does after a
  refusal, and the new "not found" text); the Gotcha about a browser that has been told
  no, which should give WebKit's rule and the reload
- New: none

## Proof

1. e2e `asks for the location again` — the refusal, then the list after "Try again"
2. e2e `asks for the location again` — the list is in Swedish after the reload
2. e2e `keeps the chosen language over a reload` — the page in Finnish after a reload in
   an English browser
3. e2e `asks for the location again when it is unavailable` — the message says to check
   the device's settings, and doesn't mention blocking
3. e2e `asks for the location again when it is timed out` — the same message
4. e2e `loads the file again after a failure: network failure` — the file message, then
   the list; the test checks that the page wasn't reloaded
5. e2e `asks for the location again when it is unavailable` — the text in Finnish,
   Swedish and English

---

**Next stage:** run `/sdlc`.
