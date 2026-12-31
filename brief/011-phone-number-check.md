---
slug: 011-phone-number-check
date: 2026-12-31
needs: []
---

# Leave out phone numbers that aren't safe to call

## Problem

The data job copies the phone number from OpenStreetMap without checking it, and both
apps make a call link from it. Anyone can edit OpenStreetMap, so a typo or vandalism
could put a foreign or premium-rate number behind "Call", and the call could be
expensive for the user.

No user is affected today. In the file fetched on 2026-12-30, 701 of 786 pharmacies
have a phone number, all start with `+358`, and none is a `0600` or `0700` number. One
is malformed: Yli-Maarian apteekki has `+358 0207 928 481`, with a `0` too many, so the
call probably fails.

## What done looks like

1. The file never has a number that isn't Finnish, a premium-rate number (`0600` or
   `0700`), a number with a `0` after `+358`, or one without the country code.
2. If a pharmacy has several numbers, the file has the first one that passes, even when
   an earlier one doesn't.
3. If none passes, the pharmacy stays in the file without `phone`, and the apps show it
   without a call link.
4. Other Finnish numbers are kept, including `020` and `0300`, which many pharmacies
   use.

## Approach

- The check is in the data job, beside the one for websites in `data/src/pharmacy.ts`.
  Both apps get it from the file, without a change or an update.
- A number is kept only if it starts with `+358`, and the next digits aren't `0`, `600`
  or `700`. Spaces and other separators don't matter.
- OpenStreetMap separates several numbers with `;`. The job checks them in order and
  writes only the first one that passes. The apps already call the first number in the
  file. No pharmacy has several today.

Rejected:

- Checking in the apps: the same rule twice, and the iOS app would need an update.
- Repairing a malformed number: that would be a guess. It should be corrected in
  OpenStreetMap.
- Converting a number without the country code, such as `09 123456`, to `+358`: it is
  left out instead. There are none today.

## Out of scope

- Checking websites beyond today's check that the address is well formed. Browsers
  already warn about known bad sites, and neither app shows the website.
- Prices of other Finnish numbers.
- Whether a number really belongs to the pharmacy.

---

**Next stage:** run `/sdlc`.
