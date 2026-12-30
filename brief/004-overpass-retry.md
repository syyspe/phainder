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
   run passes if that file's `fetchedAt` is at most 7 days old.
4. If that file is more than 7 days old, the app is still published with it, but
   the run is marked as failed.
5. A run that passes with the earlier file says so, with the age of the data.
6. The log says why each server failed in each round.

## Approach

- **Retry:** in the data job, around the two servers. The order of the servers,
  the 120 seconds per server and the minimum of 700 pharmacies stay the same.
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

- **Time limits:** the workflow gives the job 5 minutes, install included, and the
  whole run 15. Busy servers answer in about a second, so three rounds usually take
  about a minute. If every request ran to its 120 seconds, they would take 13. Should
  the limits go up, or the job stop starting new rounds after a certain time?
- **The last day:** the workflow runs once a day, so the data can pass 7 days
  between two runs. The page could then warn for up to a day before a run fails.
  Is that fine, or should a run fail when the data would get too old before the
  next one?
- **Faults in the job itself:** a bug in the job, or a failed install, would also
  pass for up to 7 days, with only the message of item 5. Is that fine, or should
  only failures of the servers be let through?

---

**Next stage:** run `/sdlc`.
