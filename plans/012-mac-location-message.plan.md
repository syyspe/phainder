---
brief: brief/012-mac-location-message.md
branch: 012-mac-location-message
date: 2026-12-31
---

# Name the Mac's location setting when the location is refused — Plan

## Context

When the location is refused on a Mac, the page only says to allow it in the browser's
and the device's settings. An iPhone or iPad already gets the exact place. This change
gives a Mac the same, with a third text for a refusal, chosen by the device.

On approval, this file is committed as `plans/012-mac-location-message.plan.md`, and
the session stops there. The build is a session of its own.

## Affected files

- `web/src/device.ts` — a new `isMac`, beside `isIphoneOrIpad`: the user agent has
  `Macintosh`, and there is at most one touch point
- `web/src/texts.ts` — a new text, `locationRefusedMac`, in the `Texts` type and in all
  three languages
- `web/src/App.tsx` — `locationMessage` chooses that text on a Mac
- `web/src/device.test.ts` — unit tests of `isMac`
- `web/e2e/problems.spec.ts` — a browser test of the message on a Mac

## Work order

1. `Name the Mac's location setting`: add `isMac` and `locationRefusedMac`, and choose
   the text in `locationMessage` — test: e2e `names the Mac's settings on a Mac` (all
   three languages, and "Try again"); `device.test.ts`: `recognises a Mac`, `does not
   take an iPhone, iPad, Android or Windows device for a Mac`

### The texts

Each starts with the same first sentence as `locationRefused` in its language, then:

- English: "Allow it in System Settings → Privacy & Security → Location Services. Check
  that Location Services is on, and that the browser you use is on in the list. Allow it
  in your browser's settings too."
- Finnish: "Salli sijainti kohdassa Järjestelmäasetukset → Tietosuoja ja suojaus →
  Sijaintipalvelut. Tarkista, että Sijaintipalvelut on käytössä ja että käyttämäsi
  selain on luettelossa päällä. Salli sijainti myös selaimen asetuksista."
- Swedish: "Tillåt platsen i Systeminställningar → Integritet och säkerhet →
  Platstjänster. Kontrollera att Platstjänster är på och att webbläsaren du använder är
  på i listan. Tillåt platsen även i webbläsarens inställningar."

### Notes for the tests

- The e2e test goes in its own `describe`, like the one for the iPad: `permissions: []`,
  and `userAgent` and `viewport` from `devices['Desktop Safari']`. It leaves
  `maxTouchPoints` as it is, which is what makes it a Mac.
- Use the existing `expectLocationMessages`, with the screen name
  `location-refused-mac`. It attaches each screen before its assertion.
- The unit tests reuse the user agents in `device.test.ts`. The Mac's is tried with 0
  and 1 touch points for a Mac, and with 5 for an iPad.

## Assumptions

- A refusal is what the page usually gets when macOS blocks the location, so the new
  text shows then. This answers the brief's first open question as far as the browsers'
  sources do; it hasn't been tried on a Mac:
  - Chrome: a denied system permission becomes `PERMISSION_DENIED`. That Location
    Services being off counts as denied is inferred.
  - Safari: a denied authorization goes to WebKit's denial callback. That the page then
    gets `PERMISSION_DENIED` is inferred.
  - Firefox: not settled. It may give a refusal, or time out. After a timeout the user
    gets the "couldn't be found" message, which also says to check the device's
    settings. The brief leaves that message as it is.
- The names are those in Apple's Mac User Guide for macOS 27, in English, Finnish and
  Swedish (support.apple.com, `mac-help/mh35873`), read on 2026-12-31. This answers the
  second open question.
- The message doesn't cover macOS 12 and older, which call the app System Preferences —
  the brief asks for System Settings.
- An iPad is told from a Mac only by its touch points, as today.

## Tests

- New: e2e `names the Mac's settings on a Mac`; unit `recognises a Mac` and `does not
  take an iPhone, iPad, Android or Windows device for a Mac`
- Updated: none. The existing tests of the general message, the iPhone and the iPad
  must pass unchanged
- Verification command: `npm --prefix web test && npm --prefix data test`, then
  `npm --prefix web run test:e2e`; also `npm --prefix web run build` and
  `npm --prefix web run lint`

## Docs

- Update: `docs/subsystems/web-app/README.md` — the `device.ts` row under Key files; the
  table under "When something fails", which needs a row for a Mac; the Gotchas about
  iOS's own setting, which macOS has too, and about an iPad that presents itself as a
  Mac, which `isMac` also relies on
- New: none

## Proof

1. e2e `names the Mac's settings on a Mac` — System Settings → Privacy & Security →
   Location Services, that it is on, and that the browser is on in the list
2. e2e `names the Mac's settings on a Mac` — the last sentence, about the browser's
   settings
3. e2e `names the phone's settings on an iPad that presents itself as a Mac` — the
   message for an iPhone or iPad, unchanged
4. e2e `asks for the location again` — the general message, on Windows
4. `npm --prefix web test -- device --reporter=verbose` — `does not take an iPhone,
   iPad, Android or Windows device for a Mac` passes
5. e2e `names the Mac's settings on a Mac` — the message in Finnish, Swedish and English

---

**Next stage:** run `/sdlc`.
