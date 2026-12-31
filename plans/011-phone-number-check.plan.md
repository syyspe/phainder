---
brief: brief/011-phone-number-check.md
branch: 011-phone-number-check
date: 2026-12-31
---

# Leave out phone numbers that aren't safe to call — Plan

## Context

The data job copies phone numbers from OpenStreetMap unchecked, and both apps make a call link from
them. Anyone can edit OpenStreetMap, so a foreign or premium-rate number could end up behind "Call".
The job will write only the first number that is safe to call, or none.

On approval, this plan is committed as `plans/011-phone-number-check.plan.md`.

## Affected files

- `data/src/pharmacy.ts` — `toPharmacy` gets the phone from a new `toPhone`, beside `toWebsite`
- `data/src/pharmacy.test.ts` — the tests of the rule

Neither app changes: both already handle a pharmacy without `phone`.

## Design

`phone: toPhone([tags.phone, tags['contact:phone']])`, where `toPhone`:

1. joins the tags with `;` and splits at `;` (a missing tag becomes an empty text, which doesn't pass)
2. trims each number
3. returns the first that passes, as written in OpenStreetMap, or `undefined`

A small `isSafeToCall(number)` removes everything except `+` and the digits 0–9, as both apps do before
they call, then tests `/^\+358(?!0|600|700)\d+$/`. So the check sees what would be dialled. A comment
says why these prefixes are refused.

Tried on the file fetched on 2026-12-30: it changes only Yli-Maarian apteekki, which loses its malformed
number. The other 700 numbers stay exactly as they are.

## Work order

1. `Keep only numbers that are safe to call`: `toPhone` and `isSafeToCall` in `data/src/pharmacy.ts` —
   test: `leaves out a phone number that is not safe to call`, `uses the first phone number that is safe
   to call`

## Assumptions

- `phone` and `contact:phone` count as several numbers, in that order: if nothing in `phone` passes,
  `contact:phone` is tried. The brief doesn't mention the two tags, but wants the first number that passes.
- Only `;` separates numbers, as the brief says. With `,` or `/` between two complete numbers, the second
  `+` makes the check fail, so the pharmacy gets no phone. No number has these today.
- `+358 (0)9 …` is left out, as a `0` after `+358`. The brief rejects repairing numbers.
- The length isn't checked, because the brief doesn't ask for it.
- A left-out number isn't logged: the `Logging:` contract has no line for it, and a left-out website isn't
  logged either.

## Tests

In `data/src/pharmacy.test.ts`:

- New: `leaves out a phone number that is not safe to call: %s` — `+46 8 123456`, `+358 600 12345`,
  `+358600 12345`, `+358 700 12345`, `+358 0207 928 481`, `+358 (0)9 123456`, `09 123456`,
  `+358 9 123456, +358 600 12345`. The whole result equals `bareResult`, so the pharmacy itself stays
- New: `uses the first phone number that is safe to call` — `+358 600 12345; +358 9 123456;+358 9 654321`
  gives `+358 9 123456`; an unsafe `phone` with a safe `contact:phone` gives the latter
- New, already passes before the code, so committed with it and not in the `Red:` commit:
  `keeps other Finnish phone numbers: %s` — `+358 20 1234567`, `+358 300 12345`, `+358-9-123456`
- Failure cases: none new. A number that doesn't pass is left out, and never fails the run
- Verification command: `npm --prefix web test && npm --prefix data test`, `npm --prefix data run
  typecheck`, `npm --prefix data run lint`, and `npm --prefix web run test:e2e`

## Docs

- Update: `docs/subsystems/pharmacy-data/README.md` — the `phone` row of the format table (one Finnish
  number that isn't premium-rate, spacing as in OpenStreetMap); "A field that OpenStreetMap has no value
  for is left out" (so is one that fails its check); step 3 of "How the job works"
- Update: `docs/subsystems/web-app/README.md` and `docs/subsystems/ios-app/README.md` — "Directions and
  calls" both say what happens if the file has several numbers. The job now writes only one; the apps
  still accept several

## Proof

1. `node --input-type=module -e 'import { toPharmacy } from "./data/src/pharmacy.ts"; for (const phone of ["+46 8 123456", "+358 600 12345", "+358 700 12345", "+358 0207 928 481", "09 123456"]) console.log(phone, "->", toPharmacy({ type: "node", id: 1, lat: 60, lon: 25, tags: { phone } }).phone)'` —
   every number gives `undefined`
2. `node --input-type=module -e 'import { toPharmacy } from "./data/src/pharmacy.ts"; const phone = "+358 600 12345;+358 9 123456;+358 9 654321"; console.log(phone, "->", toPharmacy({ type: "node", id: 1, lat: 60, lon: 25, tags: { phone } }).phone)'` —
   gives `+358 9 123456`
3. e2e `links to directions and the phone` — the second pharmacy has no phone, and shows Directions
   without Call. The test exists already, so the screens before and after are the same
4. `node --input-type=module -e 'import { toPharmacy } from "./data/src/pharmacy.ts"; for (const phone of ["+358 20 1234567", "+358 300 12345"]) console.log(phone, "->", toPharmacy({ type: "node", id: 1, lat: 60, lon: 25, tags: { phone } }).phone)'` —
   both numbers are kept as they are

---

**Next stage:** run `/sdlc`.
