---
slug: 003-overpass-fallback
date: 2026-12-30
needs: []
---

# A second Overpass server for the pharmacy data

## Problem

The data job gets the pharmacies from one server, `overpass-api.de`. It refused
the connection (`ECONNREFUSED`) in both runs of the Pages workflow on
2026-12-30, so the site was published with the earlier file and the runs were
marked as failed.

| Run (UTC) | GitHub's region | Result |
|---|---|---|
| 08:48 | `northcentralus` (Azure) | fetched 786 pharmacies |
| 10:01 | `us-east-1` (AWS) | connection refused |
| 10:10 | `us-east-1` (AWS) | connection refused |

The job's code was the same in all three, and the server answered from
elsewhere just after both failures. It probably refuses some or all of
Amazon's addresses, but three runs don't prove it. GitHub picks the cloud
provider for Linux runners, and its docs show no way to choose the region. So
whether the data gets updated may be down to luck each day, and after 7 days
without an update the page warns that the data is old.

## What done looks like

1. If the first Overpass server can't be reached or gives an unusable answer,
   the job tries a second one in the same run.
2. The run passes, with fresh data, if either server gives a good answer.
3. If both fail, the job fails as it does today: the published file stays, and
   the run is marked as failed.
4. The log says which server the data came from, and why the other one failed.
5. The Pages workflow has passed on GitHub with fresh data from an AWS runner.

## Approach

- **Where:** in the data job, `data/src/overpass.ts`. The query, the file's
  format and the apps stay the same.
- **Candidate:** `https://overpass.private.coffee/api/interpreter`, run by the
  Austrian non-profit Private.coffee. Its page allows use in any project without
  registration. On 2026-12-30 it answered our query from a home connection in 24
  seconds, with the same 786 pharmacies as the published file and data from the
  same day. It hasn't been tried from GitHub.
- **Before building on it:** check that it accepts connections from an AWS
  runner.

Alternative, if no second server is suitable: fetch the data in a separate job on
a Windows runner. GitHub hosts those in Azure, where the one good run was. It
changes only the workflow, but rests on that single run and still depends on one
server.

Rejected:

- Retrying the same server: the retry comes from the same machine, so it would
  probably be refused again.
- Choosing the runner's region: GitHub's docs show no setting for it.

## Out of scope

- The web app, and the format of the pharmacy file.
- Sources other than OpenStreetMap.
- Running our own Overpass server.

## Open questions

- May we use `overpass-api.de` at all? The OpenStreetMap wiki says that it is
  "for use by the OSM community only", for one-off queries and scripts that check
  OpenStreetMap's quality. The server's own policy couldn't be read, because the
  page blocks automated readers. If the answer is no, Private.coffee becomes the
  first server, and another one is needed as the second.
- Private.coffee asks for a `User-Agent` with the project's name and a way to
  contact us. Today the job sends only `pharmacy-data-job`. What may it send: the
  repo's address, or something else?
- How long may each server take? The workflow gives the whole job 5 minutes.
- How is an AWS runner tested before the merge? GitHub picks the provider, and
  the Pages workflow deploys only from `master`.

---

**Next stage:** run `/sdlc`.
