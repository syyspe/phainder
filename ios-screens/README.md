# iOS app screenshots

Every screenshot that the iOS app's UI tests took on an iPhone 17 simulator with iOS 26.5, in the
[workflow run](https://github.com/syyspe/phainder/actions/runs/52930755757) of commit
[`0a8042a`](https://github.com/syyspe/phainder/commit/0a8042a73ffe379acf024f5e2643bf5478dc3304),
on 31 December 2026. They aren't updated when the app changes. How they are made is in the
[iOS app's docs](../docs/subsystems/ios-app/README.md#from-a-test-to-a-screenshot).

The pharmacies are made up. Many tests also set the time that the app uses, so an opening status
doesn't always match the clock at the top of the picture.

## The list

| Screenshot | What it shows |
|---|---|
| `list` in [English](list-en.png), [Finnish](list-fi.png), [Swedish](list-sv.png) | The nearest pharmacies. The second one has no name in the data |
| [`list-footer`](list-footer.png) | The end of the list, with the date of the data and the OpenStreetMap link |
| [`list-large-text-top`](list-large-text-top.png), [`list-large-text`](list-large-text.png) | The largest text size, in Finnish: the top of the page, and the first distance. In this run both are the same picture |

## Directions and calls

| Screenshot | What it shows |
|---|---|
| `links` in [English](links-en.png), [Finnish](links-fi.png), [Swedish](links-sv.png) | The first pharmacy has a phone number, so it has a call link. The others have none |
| [`links-large-text`](links-large-text.png) | The links at the largest text size, in Swedish |
| [`directions-in-maps`](directions-in-maps.png) | Apple Maps after a tap on "Directions". It first asks for the location itself |

## Opening status and the filter

| Screenshot | What it shows |
|---|---|
| `status` in [English](status-en.png), [Finnish](status-fi.png), [Swedish](status-sv.png) | An open pharmacy, one on a lunch break, one closed all day, and one with unknown hours |
| [`status-before-closing`](status-before-closing.png), [`status-after-closing`](status-after-closing.png) | The status changes at closing time while the app is open |
| [`status-returned`](status-returned.png) | The pharmacy closed while the app was in the background |
| [`filter-off`](filter-off.png), [`filter-on`](filter-on.png) | The same pharmacies without and with "Open now only" |
| `none-open` in [English](none-open-en.png), [Finnish](none-open-fi.png), [Swedish](none-open-sv.png) | The filter is on, and no pharmacy is known to be open |

## Location, failures and warnings

| Screenshot | What it shows |
|---|---|
| [`location-prompt`](location-prompt.png) | iOS asks if the app may use the location |
| [`prompt-refused`](prompt-refused.png) | After "Don't Allow" |
| `refused` in [English](refused-en.png), [Finnish](refused-fi.png), [Swedish](refused-sv.png) | The app isn't allowed to use the location |
| [`settings`](settings.png), [`returned`](returned.png) | iOS Settings after a tap on "Open Settings", and the list after the return to the app |
| `not-found` in [English](not-found-en.png), [Finnish](not-found-fi.png), [Swedish](not-found-sv.png) | The location can't be found |
| `file-failed` in [English](file-failed-en.png), [Finnish](file-failed-fi.png), [Swedish](file-failed-sv.png) | The list of pharmacies can't be loaded |
| [`both-failed`](both-failed.png) | Both the location and the list failed. The message is about the location |
| [`approximate`](approximate.png) | The user shares only an approximate location |
| [`old-data`](old-data.png) | The data is more than a week old |
