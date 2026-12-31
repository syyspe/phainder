# Web app

<!-- sources: web/src/App.tsx web/src/Footer.tsx web/src/LanguageSwitch.tsx web/src/Notice.tsx web/src/OldDataNotice.tsx web/src/OpeningStatus.tsx web/src/PharmacyEntry.tsx web/src/PharmacyLinks.tsx web/src/PharmacyList.tsx web/src/device.ts web/src/distance.ts web/src/index.css web/src/location.ts web/src/nearest.ts web/src/openingHours.ts web/src/pharmacyFile.ts web/src/texts.ts web/src/useLoaded.ts web/src/useNow.ts web/vite.config.ts -->

Up: [architecture](../../architecture.md) · Index: [content plan](../../content-plan.md)

## Purpose

One page that lists the pharmacies nearest to the user. Everything is worked out
in the browser from the published [pharmacy file](../pharmacy-data/README.md).
The app doesn't send the user's position anywhere.

## Key files

| File | What it does |
|---|---|
| @file web/src/App.tsx | Loads the position and the file, and chooses between a message and the list |
| @file web/src/useLoaded.ts | Loading, failed with its error, or ready, with a retry. The only place that catches errors |
| @file web/src/location.ts | The browser's position as a promise, with a 15-second timeout; whether a failure was a refusal |
| @file web/src/device.ts | Whether the device is an iPhone or iPad, or a Mac |
| @file web/src/pharmacyFile.ts | The file's types; fetches the file and checks that it has a list |
| @file web/src/nearest.ts | Sorts by distance, picks the entries, counts unknown hours |
| @file web/src/distance.ts | Straight-line distance and its rounded text |
| @file web/src/openingHours.ts | Finnish day and time; whether a pharmacy is open |
| @file web/src/useNow.ts | The current time, updated every minute |
| @file web/src/texts.ts | Every text in Finnish, Swedish and English; the starting language |
| @file web/src/PharmacyList.tsx | The holiday notice, the filter and the entries |
| @file web/src/PharmacyEntry.tsx | One entry: the first as a road sign, the rest as rows |
| @file web/src/OpeningStatus.tsx | An entry's status and today's hours |
| @file web/src/PharmacyLinks.tsx | An entry's directions and call links |
| @file web/src/Notice.tsx | A failure message with a "Try again" button |
| @file web/src/OldDataNotice.tsx | The warning about old data |
| @file web/src/LanguageSwitch.tsx | The three language buttons |
| @file web/src/Footer.tsx | How distances are measured, the date of the data and the OpenStreetMap credit |
| @file web/src/index.css | The theme: colours, font and keyboard focus |

## How it works

`App` starts two loads when the page opens: the position and `pharmacies.json`.
Until both are ready it shows a loading text, or a message if one has failed.
Then `PharmacyList` sorts all the pharmacies by distance and shows the first 10.

### Opening status

`toFinnishTime` gives the weekday and `HH:MM` in `Europe/Helsinki`, whatever the
device's time zone. `statusAt` compares them as text with today's hours. The
closing time itself counts as closed, and `null` hours are unknown, never closed.
The page works the status out again every minute.

### The "open now" filter

With the filter on, the list has the 10 nearest *open* pharmacies, however far
they are. Those with unknown hours are left out. The line above the list counts
them among the 10 nearest overall, which are the ones shown without the filter.

### Directions and calls

Directions open Apple Maps on an iPhone or iPad, and Google Maps on other devices,
with the pharmacy's coordinates only. The call link
keeps only `+` and digits. The job writes one number at most, but if the file has
several separated by `;`, the link uses the first. A pharmacy without a number has
no call link. The job leaves out foreign and premium-rate numbers, so the app
[doesn't check them itself](../pharmacy-data/README.md#how-the-job-works).

### Languages

The page starts in the browser's language if that is Finnish, Swedish or English,
and in English otherwise. A language that the user picks is kept in the browser's
history entry (`history.state`), so it lasts over a reload but not to a new visit.
Changing it also changes the page's title and `<html lang>`. A new text goes in the
`Texts` type, so TypeScript reports a language that lacks it.

## When something fails

| What fails | What the page shows |
|---|---|
| The position is refused on an iPhone or iPad | That it isn't allowed, the place in the phone's settings, and "Try again" |
| The position is refused on a Mac | That it isn't allowed, the place in the Mac's settings, to allow it in the browser's settings too, and "Try again" |
| The position is refused on another device | That it isn't allowed, to allow it in the browser's and the device's settings, and "Try again" |
| The position is unavailable or times out, or the browser has no geolocation | That it couldn't be found, to check that location is on in the device's settings, and "Try again" |
| The file can't be reached, has an error status, isn't JSON or has no list | The file message and "Try again" |
| Both the position and the file | The location message first |
| The data is more than 7 days old | A warning above the list, which still shows |

After a refusal, "Try again" reloads the page. After any other failure it only loads
again what failed.

`useLoaded` writes one `console.error` per failure, and nothing else logs. Other
code throws an `Error` with a specific message and its `cause`, which the page
never shows.

## Interfaces

- **Reads** `pharmacies.json` from its own address, `/phainder/`. The dev server
  gets it from the published site, through the proxy in @file web/vite.config.ts.
- **Published** together with the file. See
  [publishing](../pharmacy-data/README.md#publishing).

## Gotchas

- **Distances are in a straight line**, so they are shorter than the route that
  the map app shows. The footer says so.
- **In development each load runs twice**, because of React's `StrictMode`, so a
  failure is logged twice.
- **A browser that has been told no** may not ask for the position again. The
  message for a refusal therefore names the settings to change. WebKit, which
  Safari and Chrome on an iPhone use, also keeps a refusal until the page is
  reloaded, even if the setting has been fixed. That is why "Try again" reloads.
  Chromium doesn't do this, so the browser test imitates it.
- **iOS has its own setting for the location**, under Location Services, with
  an entry for Safari Websites and one for each other browser. The message for an
  iPhone or iPad covers them all, because the app doesn't detect the browser.
- **macOS has its own setting too**, with an entry for each browser. The message for
  a Mac names it as macOS 13 and later do. It hasn't been tried on a real Mac. If a
  browser reports a timeout there instead of a refusal, which Firefox may do, the
  user gets the message for a position that couldn't be found.
- **Safari on an iPad can present itself as a Mac.** `isIphoneOrIpad` takes a
  "Mac" with more than one touch point for an iPad, and `isMac` takes the rest for
  Macs.
