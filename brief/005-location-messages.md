---
slug: 005-location-messages
date: 2026-12-30
needs: []
---

# Say why there is no location

## Problem

On the user's iPhone, the page only said that it needs the location and to allow
it in the browser's settings. That was the wrong place to look. iOS has its own
setting for Safari under Privacy & Security → Location Services → Safari
Websites, and the page worked once Location Services was checked and Safari
Websites was set to "Ask Next Time". Anyone with the same setting is stuck, and
without a location the app shows nothing else.

The page also shows this one message when the location is unavailable or takes
too long, although nothing is blocked then.

## What done looks like

1. When the location is refused, the message says so and tells the user to allow
   it.
2. On an iPhone or iPad, that message names both places in the phone's settings:
   Location Services being on, and Safari Websites in its list.
3. On other devices, it says to allow the location in both the browser's and the
   device's settings, without the iPhone steps.
4. When the location is unavailable or times out, the message says that it
   couldn't be found, and doesn't mention blocking or settings.
5. All of them keep the "Try again" button, and are in Finnish, Swedish and
   English.

## Approach

- The browser's error code tells a refusal from the other two failures. Today
  `web/src/location.ts` passes it on only as the `cause`, and the page doesn't
  look at it.
- The page detects an iPhone or iPad to choose between the two texts for a
  refusal.
- `useLoaded.ts` stays the only place that catches and logs errors, and the page
  never shows an error's own text.
- The settings are named as iOS names them in each language.

Rejected:

- The iPhone steps for everyone: longer, and of no use on other devices.
- One general text for everyone: it wouldn't name Safari Websites, which is what
  was needed here.

## Out of scope

- Searching by city, postcode or address when there is no location.
- Steps for Android or for particular browsers.
- When the page asks for the location, and the 15-second timeout.

## Open questions

- How is an iPad recognised? Safari on an iPad can present itself as a Mac.
- Which error code does iOS give when Location Services is off altogether? If it
  isn't the one for a refusal, the user gets the message without the steps.
- Safari Websites covers Safari. What should the message say in another browser
  on an iPhone, such as Chrome, which has its own entry in Location Services?
- What are the exact names of these settings in Finnish and Swedish iOS?
- Who checks the message on a real iPhone? The browser tests run in Chromium.

---

**Next stage:** run `/sdlc`.
