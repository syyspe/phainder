---
slug: 006-location-retry
date: 2026-12-30
needs: []
---

# Make "Try again" work after a refusal, and help when no location is found

## Problem

Stream 005 was tried on real devices after its merge. The message on an iPhone is
right, but two things don't work:

- **"Try again" on an iPhone.** In both Safari and Chrome, pressing it seems to do
  nothing. WebKit, which both use, keeps a refusal until the page is reloaded: its
  source says that the permission "can not change again in the lifetime of this page".
  The button only asks for the location again, so the same message comes back at once,
  even after the user has fixed the setting as the message told them to.
- **The message in Edge on Windows.** It said only "Your location couldn't be found.
  Try again in a moment.", which isn't helpful: location was off in Windows, and the
  message doesn't mention it. Edge doesn't report this as a refusal, so the page can't
  tell it from a location that really wasn't found. The button itself works there.

## What done looks like

1. After a refusal, "Try again" reloads the page. On an iPhone where the setting has
   been fixed, the list then shows, or the browser asks for permission.
2. The language that the user has chosen is kept over that reload.
3. When the location isn't found, the message also gives the user something to do:
   check that location is on in the device's settings. It doesn't say that anything is
   blocked.
4. When the location isn't found, or the file fails, "Try again" works as it does
   today, without a reload.
5. The new text is in Finnish, Swedish and English.

## Approach

- `wasRefused` in `web/src/location.ts` already tells a refusal from the other
  failures. The page uses it to choose what the button does, as it does for the message.
- The reload is for a refusal on every device, not only on an iPhone: one rule, and
  other browsers lose nothing by it.
- This reverses one decision of 005, that the message for a location that isn't found
  doesn't mention settings.

Rejected:

- Telling the user to reload the page: the button is there for that.
- Reloading after every failure: the other failures can be tried again without it.

## Out of scope

- Steps for Windows, Android or particular browsers.
- Remembering the language between visits.
- Searching by city, postcode or address when there is no location.
- The 15-second timeout.

## Open questions

- Which `code` does Edge give when location is off in Windows: unavailable (2) or timed
  out (3)? Both get the same message, so this matters only if the plan wants to tell
  them apart.
- How is the language carried over the reload: in the address, or in the browser's
  session storage?
- How is the button tested? The browser tests run in Chromium, which lets a page ask
  again after a refusal, so the existing test passes without a reload.
- Is a reload enough on a real iPhone, in Safari and in Chrome? This comes from
  WebKit's source and hasn't been tried.

---

**Next stage:** run `/sdlc`.
