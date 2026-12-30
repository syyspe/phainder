---
brief: brief/005-location-messages.md
branch: 005-location-messages
date: 2026-12-30
---

# Say why there is no location — Plan

## Context

The page shows one message for every location failure, and it points only to the
browser's settings. On the user's iPhone the block was in the phone's own settings
(Location Services → Safari Websites), so the message led nowhere. After this change
the message depends on the failure (refused or not found) and, for a refusal, on the
device (iPhone or iPad, or anything else).

## Affected files

- `web/src/useLoaded.ts` — the `failed` state also carries the `error`, so the page can
  choose a message. It stays the only place that catches and logs
- `web/src/location.ts` — `wasRefused(error: Error): boolean`: whether the `cause` has
  the code `GeolocationPositionError.PERMISSION_DENIED`
- `web/src/device.ts` (new) — `isIphoneOrIpad({ userAgent, maxTouchPoints })`, called
  with `navigator`
- `web/src/App.tsx` — chooses one of the three location messages
- `web/src/texts.ts` — `noLocation` is replaced by `locationNotFound`,
  `locationRefused` and `locationRefusedIos`, in three languages
- `web/src/device.test.ts` (new), `web/e2e/problems.spec.ts` — tests
- `CLAUDE.md` — the `Errors:` line: the page may choose its message by the error

`Notice.tsx` doesn't change: it already takes a message and shows "Try again".

### The rules

- Code 1 is a refusal. Codes 2 (unavailable) and 3 (timed out) are "not found".
- An iPhone or iPad is a user agent with `iPhone` or `iPad`, or one with `Macintosh`
  and `maxTouchPoints > 1`. An iPad's Safari presents itself as a Mac, but a Mac has
  0 or 1 touch points and an iPad 5.

### The texts

`locationNotFound`

- en: Your location couldn't be found. Try again in a moment.
- fi: Sijaintiasi ei löytynyt. Yritä hetken kuluttua uudelleen.
- sv: Din plats kunde inte hittas. Försök igen om en stund.

`locationRefused`

- en: Phainder isn't allowed to use your location, which it needs to find the nearest
  pharmacies. Allow it in both your browser's and your device's settings.
- fi: Phainder ei saa käyttää sijaintiasi, jota se tarvitsee lähimpien apteekkien
  löytämiseen. Salli sijainti sekä selaimen että laitteen asetuksista.
- sv: Phainder får inte använda din plats, som behövs för att hitta de närmaste
  apoteken. Tillåt platsen i både webbläsarens och enhetens inställningar.

`locationRefusedIos`: the same first sentence, then

- en: Allow it in Settings → Privacy & Security → Location Services. Check that
  Location Services is on, and that Safari Websites, or the browser you use, isn't set
  to Never.
- fi: Salli sijainti kohdassa Asetukset → Tietosuoja ja suojaus → Sijaintipalvelut.
  Tarkista, että Sijaintipalvelut on käytössä ja että kohdan Safarin sivustot tai
  käyttämäsi selaimen asetuksena ei ole Ei koskaan.
- sv: Tillåt platsen i Inställningar → Integritet och säkerhet → Platstjänster.
  Kontrollera att Platstjänster är på och att Safari-webbplatser, eller webbläsaren du
  använder, inte är inställd på Aldrig.

## Work order

1. `Say when the location is not found`: the error in the `failed` state, `wasRefused`,
   and `locationNotFound` for codes 2 and 3. A refusal keeps today's text. The same
   commit updates the `Errors:` line in `CLAUDE.md` — test: e2e `asks for the location
   again when it is unavailable` and `asks for the location again when it is timed
   out`, which now expect the new text in all three languages
2. `Name both settings for a refusal`: `locationRefused` replaces `noLocation` — test:
   e2e `asks for the location again`, which now expects the new text in all three
   languages, and `shows the location message first when both fail`
3. `Give the steps on an iPhone or iPad`: `device.ts` and `locationRefusedIos` — test:
   e2e `names the phone's settings on an iPhone` (all three languages, and "Try again")
   and `names the phone's settings on an iPad that presents itself as a Mac`;
   `device.test.ts`: `recognises an iPhone and an iPad`, `recognises an iPad that
   presents itself as a Mac`, `does not take a Mac, Android or Windows device for one`

### Notes for the tests

- Switch languages with the page's own buttons, and attach one screen per language
  before the assertions, for example `location-refused-fi`. Keep the existing screen
  names for English, so the proof page can compare them with the old page.
- The iPhone and iPad tests go in a `describe` with `permissions: []`, which makes
  Chromium refuse the location with code 1.
- Take only `userAgent` and `viewport` from Playwright's `devices`: a whole device also
  sets the browser, which `test.use` rejects inside a `describe`.
- For the iPad, use the `Desktop Safari` user agent and define
  `navigator.maxTouchPoints` as 5 in `addInitScript`.

## Assumptions

Decided by the user on 2026-12-30:

- "Safari Websites" is "Safarin sivustot" in Finnish iOS.
- One iOS text names both Safari Websites and "the browser you use" — it is right for
  Chrome too, without detecting the browser.
- The user checks the message on a real iPhone after the merge — the site is published
  only from `master`.

Decided by this plan:

- With Location Services off, iOS gives the code for a refusal — from WebKit's source,
  where a denied or restricted authorization ends as a denied permission. iOS reports
  "denied" when Location Services is off. Not tried on a device: the check after the
  merge covers it.
- "Safari-webbplatser" is the Swedish name — it comes from Swedish guides found by
  search, not from Apple. The other names in the path are from Apple's support pages.
- "Isn't set to Never" rather than the options to choose — the options are long, and
  any of the others works.
- Safari's own location setting for websites isn't named — the brief asks for the two
  places in Location Services.
- A Windows or Android tablet gets the general text — its user agent has no
  `Macintosh`.

## Tests

- New: the two e2e tests and three unit tests of step 3
- Updated: the e2e tests of steps 1 and 2, in `web/e2e/problems.spec.ts`
- Failure cases: refused (code 1), unavailable (2), timed out (3), and both the
  location and the file failing. The existing tests of the file's failures stay as
  they are
- Verification command: `npm --prefix web test && npm --prefix data test`, then
  `npm --prefix web run test:e2e`; also the `web` build and lint

After the merge, on an iPhone (the PR lists these steps):

1. Turn Location Services off and open the published page: the iPhone text shows.
2. Turn it on, set Safari Websites to Never and reload: the same text shows.
3. Compare the names in the text with those in the phone's settings.
4. Set Safari Websites to "Ask Next Time", reload and allow: the list shows.

## Docs

- Update: `docs/subsystems/web-app/README.md` — Key files (`device.ts` is new;
  `location.ts` and `useLoaded.ts` do more) and its `sources` line; the table under
  "When something fails", which has one row for all location failures; the Gotcha about
  the browser's settings. Add there how an iPad is recognised
- New: none

## Proof

An entry runs one test, so an item with several has an entry for each.

1. e2e `asks for the location again` — the refusal message, then the list once allowed
2. e2e `names the phone's settings on an iPhone` — Location Services and Safari
   Websites in the message
2. e2e `names the phone's settings on an iPad that presents itself as a Mac` — the same
   message
3. e2e `asks for the location again` — the browser's and the device's settings, without
   the iPhone steps
4. e2e `asks for the location again when it is unavailable` — "couldn't be found", with
   no mention of settings
4. e2e `asks for the location again when it is timed out` — the same message
5. e2e `names the phone's settings on an iPhone` — the iPhone message in Finnish, Swedish
   and English, with "Try again"
5. e2e `asks for the location again` — the general refusal in the three languages
5. e2e `asks for the location again when it is unavailable` — "not found" in the three
   languages

---

**Next stage:** run `/sdlc`.
