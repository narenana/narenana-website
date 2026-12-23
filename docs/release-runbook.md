# Redesign release runbook

## Release record — 23 December 2026, later (RELEASED): M4 redirect, Highland valley map page, map-page clips, Glen Run 8.2 km

The owner asked on 23 December: "Setup redirect and also build out the missing highland valley page" (the redirect was approved there), then "Release all three" (the Highland page, the map-page clips and the Glen Run fix).

| Order | App | Merge on production branch | Production deployment | Verified |
|---|---|---|---|---|
| 1 | Nanawing 2 | `main` merge of PR #123 | Run 51215491718 succeeded (production check included); `deployed.yml` passed again after the redirect | App HTML `noindex, follow`; sitemap lists only the guide |
| 2 | Cloudflare (zone narenana.com) | Single redirect rule `794627b1c77a494fb937cc7ee434eacb` in `http_request_dynamic_redirect` | Live at once | `nanawing2.narenana.com/` and `/?utm_source=x` give one 301 to `https://www.narenana.com/nanawing2/` (query kept); `/?play`, `/?site=ridge&play`, `/sw.js`, `/robots.txt`, `/sitemap.xml`, `/guides/how-to-play`, the manifest and `og.jpg` all 200 |
| 3 | Nanawing (fpvsim) | `main` a15d8b5 (`--no-ff` merge of `claude/highland-page`) | GitHub Actions run 51269320987 succeeded | `/maps/highland/` 200 with its H1, share images and sitemap entry; the landing tile links it; all 19 grid clips loaded (readyState 4) and playing on all four map pages; 1366 and 390 px with no sideways scroll |
| 4 | Website | `master` 7a2ebb3 (`--no-ff` merge of `ccr-257b3a00-pltw47`) | Workers Builds, live ~40 s after the push | Preflight: assets:check, `wrangler deploy --dry-run`, seo 40 + 1 TODO, catalog with `CATALOG_TEST_MUTATE=1` 70 pass + the same 9 empty-local-D1 failures. Live: "Glen Run · 8.2 km" on the homepage and the aircraft page, no "8.4 km" left, Highland link to `sim.narenana.com/maps/highland/`, "Listings from 14 Indian sellers", immutable asset caching, workers.dev noindex and www not, `/admin` and `/api/*` 401, the read-only in-stock check against production passes |

- **Not done:** the guide redirect (`/guides/how-to-play`), because www has no guide page yet; internal links to the bare `nanawing2.narenana.com/` now take one 301 hop.
- **Rollback:** delete the redirect rule in the zone's Redirect Rules; Nanawing 2, revert the PR #123 merge; Nanawing, revert a15d8b5 on `main`; website, roll back the Worker to the version before 7a2ebb3.
## Release record — 23 December 2026 (RELEASED): new homepage, /nanawing2/, in-sim videos, Highland and Alpine Ridge

The owner asked on 23 December: "lets merge and deploy all repos now". One repo at a time, each verified before the next.

| Order | App | Merge on production branch | Production deployment | Verified |
|---|---|---|---|---|
| 1 | Website | `master` ce6fb13 (`--no-ff` merge of `ccr-257b3a00-pltw47`) | Workers Builds, live ~80 s after the push | Preflight: assets:check, `wrangler deploy --dry-run`, seo 40 + 1 TODO, aircraft 24/24, usage 14/14, catalog with `CATALOG_TEST_MUTATE=1` 70 pass + 9 empty-local-D1 failures (none touch branch code). Live: every page and new clip 200, immutable asset caching, workers.dev noindex and www not, "Listings from 14 Indian sellers", the read-only in-stock check against production passes, `/nanawing2/` in the sitemap |
| 2 | Nanawing (fpvsim) | `main` e0a4a56 (`--no-ff` merge of `claude/site-videos`) | GitHub Actions run 51149835810: tests, build, phone fit, real-input and sw.js header gates, Pages deploy — success | Live landing serves the 9 `/clips/` loops, the 6-course headline and the new map-page H1s. Local full suite 237/238 files (1 skipped). This push cancelled upstream's in-flight run for fe25bcd, which the release merge contains |
| 3 | Nanawing 2 | `main` c6d9574 (merge of PR #122) | Run 51160991807: candidate verified and promoted; "Verify production CDN bytes and headers" failed seconds after promotion while the CDN still served the old landing (26,504 bytes), as recorded in earlier releases | Both hosts then served the new landing (29,367 bytes); the dispatched "Is production serving what main ships" run 51162165236 passed. Locally: `npm ci`, typecheck, unit suite (physics specs time out only under full parallel load and pass alone), `build:static` twice, verify-build, offline + offline-updates gates (port 8779: another checkout's preview held 8769). `pr-smoke` "sky-surfer … flying" fails at the Smoke button on a clean origin/main build too |

- **Not done with this release:** the M4 redirect from `nanawing2.narenana.com/` to `www.narenana.com/nanawing2/` (the owner's call). Until it is on, both pages are indexable. Highland valley has no map page of its own yet (upstream); the homepage's Highland pick links to the Glen Run leaderboard.
- **Rollback:** website, roll back the Worker to the version before ce6fb13 in the dashboard; Nanawing, revert e0a4a56 on `main`; Nanawing 2, revert the PR #122 merge on `main` (CI re-verifies and promotes).

## Release record — 11 November 2026 (RELEASED): seo-content.mjs stops reverting the homepage

The owner asked to deploy it to production on 11 November. Website only; a build-script and test change, with nothing under `site/` changed.

| App | Merge on production branch | Production deployment | Rollback target | Verified |
|---|---|---|---|---|
| Website | `master` 892c087 (merge of PR #7, `claude/hungry-chatterjee-7d6d67`, fix a1b6943) | Worker version 8a3bc5c0 (Workers Builds) | 7b6e5434 (ff60036) | SEO suite on the release tree with `wrangler dev`: 40 pass, 1 todo; asset gate current (137 files). Live: homepage meta description, Organization/WebSite descriptions and VideoObjects identical to before; `/`, both video pages, `/catalog-methodology/`, `/chupito/`, sitemap 200; workers.dev noindex |

## Release record — 24 October 2026 (RELEASED): the TBS Chupito page

Owner approved on 24 October ("lets go to production"). Website only; the sims and the log viewer are unchanged.

| App | Merge on production branch | Production deployment | Rollback target | Verified |
|---|---|---|---|---|
| Website | `master` ec17463 (`--no-ff` merge of `feat/chupito-landing`) | Worker version 92642ae8 (Workers Builds) | 9d8706dc | 20/20 post-deploy checks: `/chupito/` 200 with canonical and index robots, live price line and seller tables, 13 prints, 301 from `/nanawing/chupito-simulator/`, share card, sitemap, inbound links, Wings strip gone, pictures 200 |

New with this release: the hourly cron runs the weekly 3D-prints check on Sundays from 04:00 UTC (`src/prints-live.js`, VIDEOS_KV `landing:prints`). To roll back, follow "Rollback (durable)" below with the version and merge above.

## Release record — 25 September 2026 (RELEASED)

The owner approved the release on 25 September, and all four apps are live. Everything below this section is the original preparation, kept for reference and for future releases.

| Order | App | Merge on production branch | Production deployment | Rollback target | Verified |
|---|---|---|---|---|---|
| 0 | Website hotfix (catalog D1 join pin) | `master` ed4fe58 | Worker version ba6af4ed | aaad215c (c3d95f3) | Pinned queries read 1,962–2,146 rows in D1 insights (were ~238,000) |
| 1 | Log viewer | `master` 4470505 (`[skip ci]`, see below) | Pages 3d9c2b42, direct upload of 4470505's build | 099917ae | New bundle via www; one Share launcher; styled 404; sample flight loads |
| 2 | Website | `master` 554a20f | Worker version a207e595 | ba6af4ed (the hotfix) | 20/20 post-deploy checks; read-only in-stock test on prod; 237/237 sitemap URLs 200 across all four sites; Chrome desktop and 390px |
| 3 | latest-router | manual `wrangler deploy` | Worker version f75b0a85 | 81576e80 | noindex on `/`, `/log-viewer/`, `/wings/` |
| 4 | Nanawing FPV | `main` f5c16fe | Pages e2ed149e (GitHub Actions run 36099555489, green) | 30da74f4 | New bundle; service worker registers and warms its offline cache |
| 4 | Nanawing 2 | `main` e2956fd (includes upstream 0c113cf and 8cb64e7) | Pages 9717be5b, build 7c228f6282c2c5fdeb57 | b5026429 (8cb64e7, build 61048f66) | See the note below |

**Notes from the release.** These corrections supersede the preparation text below where they differ.

- **Deploy mechanisms.**
  - **Website:** Workers Builds on `master`.
  - **Nanawing FPV:** GitHub Actions (`deploy.yml` on a push to `main`).
  - **Nanawing 2:** GitHub Actions, which deploys a candidate, verifies it, then promotes it.
  - **Log viewer:** production is a **manual direct upload**. Its Pages Git production builds have failed every time since July, so a merge alone never deploys it. For this release, `master` was merged with a `[skip ci]` message, and then the clean build of exactly that commit was uploaded:

    `VITE_RELEASE=<sha> npm run build`, then `wrangler pages deploy dist --project-name edgetx-log-parser --branch master --commit-hash <sha>`
- **Nanawing 2 CI run 36103039819 is red, but production is correct.** The candidate deploy, candidate verify and promote passed. "Verify production CDN" then failed 5 seconds after promotion. The CDN was still serving the previous build's 404 body (`c08fe8a5…`, which is b5026429's), and the 404 check does not wait for propagation. The same `verify-deployment.mjs` re-run against production a few minutes later passed on both hosts: worker and 404, all 87 asset hashes and headers, and offline landing to flight with no errors. The verifier fix was handed to the Nanawing 2 session.
- **Log viewer, a one-off.** Browsers that opened `/log-viewer/` between the log-viewer deploy and the website deploy have the old Worker's injected Share widget in their service-worker-cached shell. The new app keeps it hidden (`display:none`), and it clears with the next log-viewer build.
- **Not verifiable from here:** real offline boot on phones and devices, and Safari. Those remain owner checks.

## Current boundary

The owner authorized pushing the redesign to feature branches on 24 September. Main-branch merges, preview/production deployment, sitemap submission and production database writes remain unauthorized. Use [skip ci] on the push tip to prevent connected Pages builds and Workers Builds previews; do not open a PR that triggers preview deployment. The isolated D1 snapshot contains disposable test fixtures and MUST NOT be uploaded to production.

## Release revisions (exact)

Merge these revisions and nothing else. Each was validated as recorded in `release-readiness-review.md`.

| Repo | Branch | Revision |
|---|---|---|
| Website (`narenana-website`) | `fix/redesign-release-review` | Code revision **9d29abd**. Later commits on the branch may change `docs/` only; `git diff 9d29abd origin/fix/redesign-release-review -- . ':(exclude)docs'` must print nothing. |
| Log viewer (`edgetx-log-parser`) | `fix/log-viewer-404-assets` | **231ee2a**: `codex/site-theme-seo` a79165d plus the 404-page asset-path fix |
| Nanawing (`fpvsim`) | `codex/site-theme-seo` | **c60e87a** |
| Nanawing 2 (`nanawing2`) | `codex/site-theme-seo` | **62ec4a5**. **Not releasable as-is:** `origin/main` has moved to 0c113cf (three commits, including a new verify-before-promote deploy workflow). Integrate it first; see "Before approval" item 5. |

Never merge `codex/redesign-release` (4d751ed) into the website: it lacks the pre-production fixes, including the homepage query that read ~474,000 D1 rows per view. If a branch in the table has moved past the recorded revision, stop and re-review before merging it.

## Before approval

1. Check out exactly the revisions in the table above; confirm their clean tracked state and build output.
2. Run the website catalog and SEO tests, sitemap and link audits, and the Worker dry run. Start all four local previews before crawling. Do not rebuild an app while crawling it.
3. Run both simulator suites/typechecks/builds, the Nanawing 2 browser/offline gates, the FPV offline update probe, and the log parser tests/build. Verify Nanawing 2's committed build is identical after a second build.
4. Review dependency exceptions in `release-dependencies.md`, remaining real-device checks, and the final preview.
5. Confirm the release revisions include current upstream work. `git fetch` each repo and check `git merge-base --is-ancestor origin/<main> <release revision>`. The owner specifically requires pulling Nanawing 2 origin before deployment: integrate `origin/main` into the release branch, resolve generated output through a rebuild and repeat validation. As of 24 September, Nanawing 2 `origin/main` (0c113cf) is NOT contained in 62ec4a5. Recheck immediately before any authorized release; a previously fetched revision is not sufficient if origin has advanced. Never pull into or push main as part of this preparation.

## How every repo is merged (applies to all four)

Every push to a production branch deploys. The website deploys through Workers Builds on `master`. Nanawing and the log viewer deploy through the Pages Git integration. Nanawing 2 deploys through its GitHub Actions workflow on `main`, which verifies a candidate deployment before promoting it. So the merge itself is the deploy.

- Merge with a merge commit whose message does **not** start with `[skip ci]`: `git merge --no-ff <release-revision> -m "Release: redesign (<app>)"`. Never fast-forward. Every release branch tip is a `[skip ci]` commit, and a fast-forward would make it the production head, so the apps would silently skip their deploy while the website still deploys.
- One repo at a time. Before starting the next, wait for the build to report **Success** and confirm the live site serves the new build (new asset hashes), not just that the push went through.
- **Freeze other pushes to website `master`** for the release window, and tell any other thread working in the repo. A push from anyone during the window deploys whatever `master` holds.

### Standing rules for every website deploy (not only this release)

- **Asset versions are a deploy gate.** `wrangler.toml` `[build]` runs `node scripts/version-assets.mjs --check` before every `wrangler deploy`, including the Workers Builds deploy on each push to `master`. If any `/assets` reference is stale, broken or hand-labelled, the build fails and production keeps the previous version. The fix is always `npm run assets:version`, then commit. This matters because the Worker serves a current `?v=<hash>` URL as immutable for a year.
- **Edge-cache keys follow the deployed version.** Public HTML (homepage and catalog) is cached under keys that include the Worker version id (`CF_VERSION_METADATA`). A deploy or rollback therefore never serves another build's cached pages. No manual cache step or `PUBLIC_CACHE_RELEASE` bump is needed.

## Authorized deployment order (not executed)

The order matters because of one dependency. The new website Worker stops injecting the old Share widget into `/log-viewer/`, and only the new log-viewer build has its own.

- Website before log viewer: `/log-viewer/` has no Share button until the log viewer ships.
- Log viewer before website: compatible. The new log app hides the legacy widget when its own launcher exists.

No app links to the website's `/assets/family/*` files; each ships its own copy. In the log viewer this is true from 231ee2a: before that revision its 404 page linked the website's copies, which the old website does not have. So nothing else depends on the order.

0. **Preflight.**
   - Confirm every revision in the table above (and item 5 of "Before approval").
   - Record the live deployment of each app (IDs in the table below) and one asset URL per app, so both the change and a rollback can be verified.
   - Website, on the release revision:
     - `npm run assets:check` must pass.
     - The catalog suite with `CATALOG_TEST_MUTATE=1` and the SEO suite, both against a local worker, must pass.
     - `npx wrangler deploy --dry-run` must pass. It runs the same asset gate as the real deploy.
1. **Log viewer.** Merge to its production branch, following the merge rule above, and wait for Pages Success. Then check:
   - `https://www.narenana.com/log-viewer/` (still served by the OLD website Worker) shows the new asset hashes and exactly one `#nn-share-launcher`, with no visible legacy `#nn-shr`.
   - `https://www.narenana.com/log-viewer/no-such-page` renders the styled 404 page with its avatar.
2. **Website.** Merge to `master`. Workers Builds deploys it. Wait for Success, then run these checks.
   - **Log viewer:** `/log-viewer/` has no `#nn-shr` and still has the one new Share launcher. `/log-viewer` (no slash) 301s to `/log-viewer/`.
   - **Homepage:** shows "Listings from N Indian sellers" and four catalog cards.
   - **Edge cache.** The cache is per Cloudflare data centre, so compare responses from the same one: the `cf-ray` header ends in the data-centre code, e.g. `-BOM`. Repeat `curl -sI https://www.narenana.com/` until two consecutive responses show the same code; the second must carry `x-home-cache: HIT`. Do the same for a product page, which must carry `x-cat-cache: HIT`. HEAD requests are answered from the same entries.
   - **Assets:** versioned assets (`/assets/...?v=<hash>`) return `Cache-Control: public, max-age=31536000, immutable`.
   - **Noindex:** `https://narenana-website.narenana.workers.dev/` returns `X-Robots-Tag: noindex, nofollow`, and www does not.
   - **Sitemap vs in stock.** The sitemap must list exactly the in-stock models. Run the suite's read-only check against production (GET requests only): `CATALOG_BASE=https://www.narenana.com node --test --test-name-pattern="in-stock only" catalog/test/suite.mjs`. Landing pages are excluded by the test, so counting `<loc>` lines by hand gives a false failure.
   - **Admin:** anonymous `/admin` and `/api/*` return 401.
   - **Cron:** the next `*/15` cron run updates `job:last` (admin → System).
   - **D1 reads:** Cloudflare dashboard → D1 → catalog → Metrics. Rows read per day must stay far below the free 5M cap. Each render is edge-cached for about 15 minutes. Measured on the production snapshot:
     - homepage: about 4,100 rows per render;
     - grid, landing, browse, sitemap and the shared 404: about 2,000–4,300 rows each;
     - product page: about 650 rows.
3. **latest-router (optional, manual).** `cd latest-router && npx wrangler deploy`. It is not auto-deployed. The main Worker already marks its workers.dev host (what latest.narenana.com forwards to) as noindex. This adds router-level noindex for the forwarded `/log-viewer/` path too.
4. **Nanawing and Nanawing 2**, in either order, one at a time. Preserve Nanawing 2 notices, its offline manifest and its generated build mirror. Check online reload, then offline boot.
5. **Final checks.**
   - Verify homepage, product, category, watch and guide routes, redirects, 404s, the live leaderboard, the seller image proxy and admin authentication.
   - Test a returning browser, a fresh browser, the installed/offline simulator and the log app.
   - Inspect shared links and social cards.
   - No schema migration is required.
6. **Sitemaps last.** Only then submit/check sitemaps and representative Product/VideoObject URLs in Search Console/Rich Results. A submitted sitemap is not undone by a rollback. Monitor real-user Web Vitals and indexing afterwards.

## Rollback (durable)

A dashboard or `wrangler rollback` alone does NOT hold. Because production branches auto-deploy, the next push to `master` (from any thread) rebuilds HEAD and silently ships the redesign again. Every rollback therefore has two parts:

1. **Instant:**
   - Website: `npx wrangler rollback <version-id>`, or dashboard → Workers → narenana-website → Deployments.
   - Pages apps: dashboard → the project → Deployments → the recorded ID → Rollback.
   - Never restore the local test database.
2. **Durable, immediately after:** in each rolled-back repo, `git revert -m 1 <release-merge-commit>` and push to the production branch. The message must not start with `[skip ci]`. Keep the push freeze until that revert build reports Success, then confirm the live asset hashes match the recorded pre-release ones.

Roll back in **reverse** deployment order: sims, then website, then log viewer.

- An old website with a new log viewer is compatible. A new website with an old log viewer leaves `/log-viewer/` without Share.
- Restore both the previous Nanawing 2 shell and its verified offline manifest together; don't overwrite cached assets piecemeal.
- Check online reload followed by offline boot after rollback.

**Edge-cached pages across a rollback.** The redesign builds every cache key from scratch: page parameters plus `__release=<tag>.<deployed version id>`. It never reads an incoming `__release`, so no request can make it serve another build's entry, and each deployed version has its own keys. The pre-redesign build (`master` at `c3d95f3`) keys on the plain request URL. It could only serve a redesign entry for a request that spells out that entry's full key, including the version id, which is never exposed, within the 15-minute TTL. In practice the two builds don't share cached HTML.

### Re-release after a rollback

After `git revert -m 1`, `master` holds a commit that undoes the release. Merging the release branch again does **not** bring the redesign back: git considers those commits already merged, so only commits made after the revert would ship. To re-release:

1. On a new branch from `master`, revert the revert: `git revert <revert-commit>`. This restores the redesign.
2. Merge or cherry-pick the fix commits onto that branch.
3. Re-run the full preflight (item 0) **on the resulting tree**, not on the original release branch: `assets:check`, both suites and the dry run.
4. Merge that branch to `master` with the merge rule above.

These instructions are preparation only, not permission to execute a release.

## Read-only preflight snapshot — 24 September 2026

Existing production smoke checks passed all nine routes, including 15 video-feed entries, anonymous admin/API 401 and a real missing-page 404. See `release-public-smoke.json`; rerun `node scripts/release-public-smoke.mjs` before release. This validates the existing service, not the undeployed redesign. Website infrastructure configuration and catalog migrations are unchanged from the original baseline. The website Worker gains one binding, `version_metadata` (`CF_VERSION_METADATA`), which needs no dashboard setup.

Rollback candidates observed from Cloudflare deployment metadata (re-read immediately before deployment):

| Application | Deployment / version | Source |
|---|---|---|
| Website Worker | Deployment 8f2639a3-5943-4d75-b367-c8346b482616; version aaad215c-e50b-4d53-8dce-fe893549cd0d at 100% | 22 September deployment |
| Nanawing FPV | 30da74f4-3371-4d21-b1d8-292e7982031e | 07b47da |
| Nanawing 2 | 56c43b02-2404-4001-942d-b16f6a16f83a | 288838c |
| Log viewer | 099917ae-49b4-4a93-bb13-131cc71d8482 (latest successful entry) | a12147d |

The newer log deployment a03768f2-17a0-495e-be0e-6ddc5316788f reports Failure and must not be selected as a rollback target merely because it is first in the list. Confirm the active successful alias again before release. Nanawing 2 production has since changed deployment method (see above), so re-read its rollback target too. No deployment or rollback was executed.
