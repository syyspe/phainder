---
slug: 012-mac-location-message
date: 2026-12-31
needs: []
---

# Name the Mac's location setting when the location is refused

## Problem

When the location is refused on a Mac, the page says to allow it in both the
browser's and the device's settings, but not where the device's setting is. An
iPhone or iPad gets the exact place, since stream 005.

Nobody has run into this. The user noticed it while asking whether the messages
work on a Mac, so it isn't urgent. The present message is correct, only general.

## What done looks like

1. When the location is refused on a Mac, the message names the place in macOS:
   System Settings → Privacy & Security → Location Services. It says to check that
   Location Services is on, and that the browser is on in the list.
2. The same message says to allow the location in the browser's settings too, without
   steps for any particular browser.
3. An iPad that presents itself as a Mac still gets the message for an iPhone or iPad.
4. Windows, Android and other devices still get the general message.
5. The new text is in Finnish, Swedish and English.

## Approach

- One more text for a refusal, chosen by the device, as the one for an iPhone or iPad
  is today in `web/src/App.tsx`.
- `web/src/device.ts` already tells an iPad from a Mac by its touch points. The check
  for a Mac builds on that.
- The user has no Mac, so the message can't be tried on one. It names only settings
  that Apple's documentation confirms, as macOS names them in each language.

Rejected:

- Naming Safari's own setting (Settings → Websites → Location) too: a longer message,
  and that part is no use in Chrome or Firefox.
- Leaving the message as it is: possible, since nobody has reported a problem, but the
  user chose to name the setting.

## Out of scope

- The message for a location that isn't found. It already says to check the device's
  settings, and stays the same on every device.
- Steps for particular browsers, and for Windows or Android.
- What "Try again" does.
- The iOS app.

## Open questions

- Which error do Safari, Chrome and Firefox give on a Mac when Location Services is
  off? If it isn't the one for a refusal, the user gets the general message for a
  location that isn't found, without the new steps.
- What are the exact names of these settings in Finnish and Swedish macOS?

---

**Next stage:** run `/sdlc`.
