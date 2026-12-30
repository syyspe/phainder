---
slug: 004-overpass-retry
date: 2026-12-30
needs: []
---

# Retry busy servers, and fail only when the data is too old

## Problem

The data job asks two Overpass servers, once each. Both can be too busy at the
same time, and the run then gives up in about a second. On 2026-12-30 that
happened in 4 of the 10 times both were asked, including both runs of the Pages
workflow after `003-overpass-fallback` was merged:

| Run (UTC) | GitHub's region | Private.coffee | VK Maps |
|---|---|---|---|
| 11:40 | `us-west-2` (AWS) | 504 | 504 |
| 11:45 | `westus2` (Azure) | 504 | 504 |

Such a run is marked as failed, although nothing is wrong for the users: the site
stays up with the earlier file. What we promise is data that is at most 7 days
old, and the page warns when it is older. Failing more often than that makes a
failed run mean little.

## What done looks like

1. If neither server gives a good answer, the job waits 30 seconds and asks them
   again, at most twice. So there are at most three rounds.
2. The run passes with fresh data as soon as any round gives a good answer.
3. If every round fails, the app is published with the earlier file, as today. The
   run passes if that file will still be at most 7 days old when the next daily run
   is due.
4. Otherwise the app is still published with that file, but the run is marked as
   failed. So a run fails before the page starts to warn, not after.
5. A run that passes with the earlier file says so, with the age of the data.
6. The log says why each server failed in each round.
7. Only failures of the servers are let through. A bug in the job or a failed
   install fails the run at once, whatever the data's age. The app is still
   published with the earlier file, as today.

## Approach

- **Retry:** in the data job, around the two servers. The order of the servers,
  and the minimum of 700 pharmacies stay the same.
- **Time limit:** 10 seconds per try, in place of 120. See the first open question
  for what it has to cover.
- **Age check:** on the earlier file that the Pages workflow downloads when the job
  has failed. It replaces the step that now fails every such run. The limit is the
  one the page uses in `web/src/OldDataNotice.tsx`.
- **Other failures stay failures:** if the web app doesn't build, the earlier file
  can't be downloaded or the deploy fails, the run fails whatever the data's age.

The brief of `003-overpass-fallback` rejected retries, because it was about a server
that refused the connection, and the same machine would be refused again. A busy
server is different: on 2026-12-30 a run failed with both busy, and one about two
minutes later passed.

## Out of scope

- More servers, or running our own.
- Running the workflow more than once a day.
- The web app, and the format of the pharmacy file.

## Related streams

- `003-overpass-fallback` is merged, but its last item is still open: a Pages run
  on AWS with fresh data. After this stream a passed run no longer proves that the
  data is fresh, so check the log for the server's name.

## Open questions

- **What do the 10 seconds cover?** They can't cover the whole answer, or nearly
  every good one would be cut off: good answers have taken 11 to 45 seconds. They
  can cover the wait until the server starts to answer. One request to each server
  from a home connection on 2026-12-30:

  | Server | Starts to answer | Whole answer |
  |---|---|---|
  | Private.coffee | 0.5 s | 22.2 s |
  | VK Maps | 0.2 s | 10.7 s |

  The rest of the answer then needs a longer limit of its own. Suggested: 60 seconds
  for the whole answer. Three rounds then take 7 minutes at most, and usually about
  one, so the job's 5-minute limit in `pages.yml` has to go up.
- How does the workflow tell a failure of the servers from any other failure of the
  job? Today both exit with 1.

---

**Next stage:** run `/sdlc`.
