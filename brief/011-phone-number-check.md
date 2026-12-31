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

1. A pharmacy whose number isn't Finnish has no `phone` in the file.
2. The same goes for the premium-rate numbers, `0600` and `0700`, and for a number with
   a `0` after `+358`.
3. The pharmacy itself stays in the file, and the apps show it without a call link.
4. Other Finnish numbers are kept, including `020` and `0300`, which many pharmacies
   use.

## Approach

- The check is in the data job, beside the one for websites in `data/src/pharmacy.ts`.
  Both apps get it from the file, without a change or an update.
- A number is kept only if it starts with `+358`, and the next digits aren't `0`, `600`
  or `700`. Spaces and other separators don't matter.
- If there are several numbers, separated by `;`, the first one decides, because it is
  the one that the apps call.

Rejected:

- Checking in the apps: the same rule twice, and the iOS app would need an update.
- Repairing a malformed number: that would be a guess. It should be corrected in
  OpenStreetMap.

## Out of scope

- Checking websites beyond today's check that the address is well formed. Browsers
  already warn about known bad sites, and neither app shows the website.
- Prices of other Finnish numbers.
- Whether a number really belongs to the pharmacy.

## Open questions

- A Finnish number without the country code, such as `09 123456`, would be left out.
  There are none today. Should the job convert them to `+358` instead?

---

**Next stage:** run `/sdlc`.
