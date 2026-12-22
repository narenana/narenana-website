# One site: moving every indexable page onto www.narenana.com

**Status (7 Oct, 22:50 IST):** in progress.
- M1 is done.
- M2 is live on all three sites: the website and the Nanawing sim on 6 Oct, Nanawing 2 on 7 Oct. Only the log viewer's items remain, with the log viewer session.
- M3 is next, due **Fri 16 Oct**.

**Window:** Tue 6 Oct → Tue 17 Nov 2026. Results are judged in February 2027.
- **Revised 6 Oct:** M2 finished eight days early, so the later milestones move one week earlier.
- The work now finishes **Tue 10 Nov**, and 11–17 Nov is buffer.
- The 17 Nov deadline is unchanged.

**Owner:** narenana. Every production deploy needs the owner's OK, as usual.
**Covers four repos:**
- `narenana-website`: this repo. It runs www.narenana.com and Wings.
- `fpvsim`: Nanawing, sim.narenana.com.
- `nanawing2`: nanawing2.narenana.com.
- `edgetx-log-parser`: the log viewer, www.narenana.com/log-viewer/.

> ### Changing facts or content before 17 Nov? Update this plan in the same change.
> This applies to any of the four repos, and to people and AI sessions alike. Update the plan if you:
> - change something a visitor can read: maps, courses, aircraft, controls, log formats, feature or privacy claims, prices or seller wording, the header or footer, a page title;
> - add, remove or rename a page or URL.
>
> Then:
> 1. Make your change as usual.
> 2. Add a dated line to the **[Change log](#change-log)** at the bottom: what changed, which repo and commit, and which milestone it touches.
> 3. If a page or URL was added, removed or renamed, update the **[URL map](#url-map)**.
> 4. If a fact changed, update its row in the **[Fact inventory](#fact-inventory)**. Fix the other copies listed there in the same change, or add them to the M2 list.
> 5. If your change moves a milestone's date or scope, edit the milestone and say why in the Change log.
>
> Until M3 (Fri 16 Oct) new pages still go where they go today. From M3 on, every new guide, landing or map page for any product is written in this repo under `content/<product>/`.

---

## 1. The decision (made 6 Oct 2026)

1. **One site.** Every page Google indexes lives on `www.narenana.com`, one folder per product. No product keeps indexable pages on its own subdomain.
2. **Folder names, permanent:** `/nanawing/` for the FPV sim and `/nanawing2/` for Nanawing 2. `/log-viewer/` and `/wings/` stay as they are. These names never change once live.
3. **The homepage is Nanawing's front door.** `www.narenana.com/` stays Nanawing-first and owns the search "nanawing". `sim.narenana.com/` redirects there. `/nanawing/` holds the guides, map pages and leaderboard; `/nanawing/` itself redirects to `/`. The homepage's share tags stay umbrella ("narenana — free RC flight simulators & RC plane prices in India"), as decided on 25 Sep.
4. **The apps stay where they run.** The sims keep running at `sim.narenana.com/?play` and `nanawing2.narenana.com/?play`, hidden from search (noindex). Players keep their saved radio calibration, pilot name, personal bests and offline cache, and installed apps keep working. Only the pages move.
5. **One content home.** Every marketing and content page, for every product, is written and built in this repo. Facts stay owned by the apps, which publish them in a small file that pages read.
6. **Not one big repo.** The four repos stay separate (see [§4](#4-how-content-will-be-managed)).

Rejected: moving the apps themselves under www. It would take about 13–19 engineer-days. Players would lose saved data unless we built a handoff. The sim's offline code would wipe other products' caches on a shared host. Nanawing 2's installed app would claim all of www. The pages would gain nothing in search over this plan. The research is summarised in [§9](#9-evidence).

## 2. Why, and what this will and won't do

**Our numbers** (28 days, 9 Sep–5 Oct 2026):
- Search Console: 247 clicks. sim.narenana.com took 207 of them, and 114 came from the one search "nanawing".
- The log viewer, already a www folder, is the only page set ranking for non-brand searches (positions 6–8). Wings got 5 clicks.
- So nearly all of the site's search value, and the links behind it, sits on a host that Wings, the log viewer and Nanawing 2 don't share.

**What Google says:**
- Subdomains and folders can both rank.
- Google also uses site-wide signals, and it says it "tend[s] to see subdomains apart from root domains".
- Its own staff advise keeping a site together unless a part should "stand on its own".
- On one host, Nanawing's popularity is structurally part of the same site as Wings and the log viewer. On subdomains that isn't guaranteed.

**What it won't do:**
- Fix Wings' rankings. Wings is already on www and averages position 17, so its problem is the pages, not the domain.
- Add traffic together. Google says merged sites don't simply sum.
- Expect a few weeks of swings on "nanawing". Judge the result at about 3 months.

## 3. Target structure

| URL | What lives there | Built in |
|---|---|---|
| `www.narenana.com/` | Nanawing's front door and the umbrella homepage (Nanawing 2, log viewer, Wings sections) | website |
| `/nanawing/guides/`, `/nanawing/guides/<slug>/` | The Nanawing guides | website |
| `/nanawing/maps/island/`, `/nanawing/maps/desert/`, `/nanawing/maps/parkland/` | Map pages (the Island guide merges into the Island map page). Parkland's page was added with the Parkland release (live 14 Oct; Change log, 13 and 14 Oct) | website |
| `/nanawing/leaderboard/` | Live standings, rendered by the Worker from the leaderboard database, so they are crawlable | website |
| `/chupito/` (was `/nanawing/chupito-simulator/`, 301) | The TBS Chupito’s landing page (searches for "chupito sim" / "chupito simulator", where no page existed): watch it fly, fly it in Nanawing (the spec card, what to practise first), buy it in India (one card per bundle with the sellers’ live prices and stock), print the parts, replay your logs, and the owner’s thanks to Team BlackSheep. Copy in `content/nanawing/chupito-simulator.json`, built by `scripts/build-nanawing-landing.mjs`, gated by `npm run landing:audit` (`docs/landing-pages.md`). Added 22 Oct 2026; laid out as a product page with the real wing in the hero, 24 Oct. | website |
| `/nanawing2/`, `/nanawing2/guides/how-to-play/` | Nanawing 2 landing page and guide | website |
| `/log-viewer/…` | Unchanged URLs. The page sources move here; the app stays in its repo | website (pages), log viewer repo (app) |
| `/wings/…`, `/videos/…`, `/catalog-methodology/` | Unchanged | website |
| `sim.narenana.com/?play`, `nanawing2.narenana.com/?play` | The apps only, noindexed | app repos |
| `sim.narenana.com/radio-bridge`, the apps' `/404` | App infrastructure, stays | app repos |

## 4. How content will be managed

**Today:**
- 17 facts are copied 3–8 times each across the four repos: maps, courses, aircraft, controls, log formats, claims, header, footer, structured data.
- On 6 Oct, 15 of them disagreed on the live sites (see [§7](#7-live-inconsistencies-to-fix-m2)).
- Nothing ties a feature change in an app to the pages that describe it.

**Hub and spokes:**

- **One content home: this repo.**
  - `content/<product>/*.json` holds every guide, landing and map page. It uses the log viewer's proven page shape: slug, title, meta description, H1, sections, related links.
  - `family/products.json` is the only source for product names, nav captions, URLs, footer and the structured-data entities (one `@id` scheme).
  - One generator, `scripts/build-content.mjs`, builds the pages. It replaces both `scripts/seo-content.mjs`'s patching and the log viewer's `scripts/gen-content.mjs`. It also produces the sitemap and lastmod dates.
- **Facts stay owned by the apps.** Each app's build writes a `product.json` from its own code:
  - Nanawing: maps (with the beta flag), courses with lengths and medals, aircraft and measured specs, keyboard rows, claims.
  - Nanawing 2: selectable aircraft and keymap.
  - Log viewer: formats, firmware limits, what data leaves the browser.
  - Wings: the Worker serves seller and model counts from the database.

  Pages use fact tokens such as `{{nanawing.courses.count}}`. Static homepage text uses `data-fact` spans that the Worker fills from the latest facts, the way the seller count works today. When the sim adds a map, the pages follow.
- **Checks that fail when things disagree:**
  - Each app gets a contract test: its `product.json` must match its code, and its own HTML must not contradict it. This would have caught "5 aircraft".
  - This repo gets a test that every fact token resolves and no content contradicts the facts.
  - Every repo gets a header/footer test.
  - A daily live drift audit crawls all sitemaps and checks the header and footer, counts, beta labels, structured data, lastmod, analytics and broken outbound links. Failures go to one GitHub issue and to `/stats`.
- **Cross-repo flags.**
  - After an app deploys, it notifies this repo (`repository_dispatch`), and a workflow opens a PR such as "facts(nanawing2): aircraft 5 → 8" that lists the pages affected.
  - A change to the family header or footer here opens sync PRs in the app repos.
- **In-app text stays in the app repos:** menus, the hangar, controls screens, the debrief panel, error messages.

**Why not one big repo:**
- The sim repo is about 516 MB of art and terrain, and every checkout and AI session would carry it.
- The website and log viewer are public, while the sims are private with different licences.
- The four apps deploy four different ways: Workers Builds, GitHub Actions, a gated 40–60 minute pipeline, and a manual upload.

## 5. Milestones

Revised 6 Oct. The "Was" column is the original 6 Oct schedule.

| # | Due | Was | What | Status |
|---|---|---|---|---|
| **M1** | **Tue 6 Oct** | Tue 6 Oct | Plan and guardrails | **Done** 6 Oct |
| **M2** | **Wed 14 Oct** | Wed 14 Oct | Fix today's drift in place; merge the two Island pages | **Live** on all three sites: the website and fpvsim 6 Oct, Nanawing 2 7 Oct. Log viewer items with the log viewer session, by Fri 16 Oct |
| **M3** | **Fri 16 Oct** | Wed 21 Oct | One content home, facts files and checks; new pages ready on a preview | Next |
| **M4** | **Tue 20 Oct** | Tue 27 Oct | Nanawing 2's pages move to `/nanawing2/` (the trial run) | — |
| — | 20 Oct → 3 Nov | 27 Oct → 10 Nov | Let Nanawing 2's move settle (Google's advice: one host at a time) | — |
| **M5** | **Wed 4 Nov** | Wed 11 Nov | Nanawing's pages move; the homepage takes over as its front door | — |
| **M6** | **Tue 10 Nov** | Tue 17 Nov | Close-out: links everywhere, off-site links, docs; plan closed | — |
| — | 11–17 Nov | — | Buffer. **Hard deadline Tue 17 Nov** | — |
| — | Mon 23 Nov, Mon 7 Dec | Mon 30 Nov, Mon 14 Dec | Checkpoints; old page copies deleted after 7 Dec | — |
| — | Mon 8 Feb 2027 | Mon 8 Feb 2027 | Three-month verdict on the move | — |

Rough effort: M2 2–3 days, M3 5–7 days, M4 2–3 days, M5 4–6 days, M6 1–2 days.

**How each repo deploys:**
- **website:** Workers Builds on push to `master`, live in about 2 minutes.
- **fpvsim:** GitHub Actions on push to `main`, about 12 minutes.
- **nanawing2:** a PR runs about an hour of gates and a candidate; merging re-runs them on `main` and promotes, about another hour. Merge one PR at a time.
- **log viewer:** a manual upload.

### M1: Plan and guardrails (Tue 6 Oct) — done

- [x] Decisions recorded ([§1](#1-the-decision-made-6-oct-2026)).
- [x] URL map written and frozen ([§6](#url-map)).
- [x] Fact inventory and live inconsistencies listed ([§7](#7-live-inconsistencies-to-fix-m2), [§8](#fact-inventory)).
- [x] Baseline numbers recorded ([§10](#10-measurement)).
- [x] The "update this plan" rule added to all four repos (`CLAUDE.md` and `AGENTS.md`), as docs-only `[skip ci]` commits.

### M2: Fix today's drift in place (due Wed 14 Oct) — live on all three sites

No moves between hosts. One page merge on the sim host. Checklist and status in [§7](#7-live-inconsistencies-to-fix-m2).

- [x] Website live 6 Oct (`2f12b44`).
- [x] fpvsim live 6 Oct (`0de8fe7`, deployed 16:17 UTC).
- [x] Nanawing 2 live 7 Oct, inside Nanawing 2's consolidated release [PR #64](https://github.com/narenana/nanawing2/pull/64) (merged 17:10 UTC as `7195988`, live build `04d4c81e`).
  - Checked live: "8 powered aircraft" with no "5 aircraft" left; the new header and footer; "the Island and the Desert"; no private GitHub link.
  - The guide lists Electric Kato, Extra 3D and Gee Bee.
- [ ] Log viewer items (header and footer, AI Debrief copy, old widget guard), by the log viewer session, by Fri 16 Oct.

Exit: every item in §7 is either fixed or assigned to a later milestone, and the live sites agree with each other.

### M3: One content home, facts files and checks (Fri 16 Oct)

**Started early, 8 Oct: the first content page.** `/nanawing/aircraft/`, built in this repo (branch `feat/nanawing-aircraft-page`). It brings the first pieces of the content home:
- [x] `content/_facts/nanawing.json`: a hand-made snapshot of fpvsim's aircraft, specs, courses and credits, until fpvsim publishes `product.json`.
- [x] `content/nanawing/aircraft.json`: the page copy.
- [x] `scripts/build-nanawing-pages.mjs`: the generator.
- [x] `scripts/page-shell.mjs`: the editorial shell, moved out of `seo-content.mjs`. Both generators use it; the existing pages came out byte-identical.
- [x] Live lap records filled in by the Worker (`src/aircraft-records.js`, through the FPVSIM_BOARD service binding), cached per release like the homepage.

The old sim guide forwards to it (fpvsim `feat/aircraft-page-move`).

Also in M3:
- [x] The 768px sideways scroll, fixed 8 Oct: the header CTA, `family/shell.css` at 761–1080px.
- [ ] The Share button over "Back to the top".
- [ ] One fact-token phrase for Nanawing's controls on www.

Website:
- [ ] Create `family/products.json`, and move `brand-shell.mjs` and the family assets to `family/`. Publish a family manifest with a hash per file.
- [ ] Add `content/<product>/` and `scripts/build-content.mjs`. Port `/videos/*` and `/catalog-methodology/` to them with no visible change.
- [ ] Generate the sitemap's static pages and lastmod from the content sources. This retires `STATIC_PAGE_LASTMOD` and `site/sitemap.xml`. `/log-viewer/` gets a single owner.
- [ ] Generate robots.txt from `products.json`. **Keep crawling allowed on the old hosts**, or Google can't see the redirects.
- [ ] Add `data-fact` spans on the homepage, filled by the Worker from the facts files (hourly cron → KV).
- [ ] Build the new `/nanawing/…` and `/nanawing2/…` pages from the moved sources. Review them on a `wrangler versions upload` preview only; they are not routed in production yet.
- [x] Write the Nanawing 2 landing page for `/nanawing2/` from its current landing. *11 Nov, branch `ccr-257b3a00-pltw47`, not live: `site/nanawing2/index.html`, generated by `scripts/redesign/build-nanawing2-page.mjs` from its template (not yet built from `content/nanawing2/`, which waits on `build-content.mjs`).*
- [ ] Decide what of the sim landing (FAQ, controls summary, aircraft, maps) moves into the homepage and what into the guides. Owner review before M5.
- [ ] Add the fact-token test, the header/footer test and the daily drift audit, which updates one GitHub issue and `/stats`.
- [ ] Add the `repository_dispatch` receiver that opens facts PRs.

Each app:
- [ ] fpvsim: write `product.json` at build from `src/world/maps.ts`, `src/race/courses.ts` + `desertCourses.json` + `src/world/parkland/parklandCourses.json` (with each course's aircraft allow-list: Estate Run is Spectre-only), `src/aircraft/catalog.ts` + `src/config/aircraftSpecs.ts`, `src/hud/menuCopy.ts`. Add a contract test that generalises `tools/mapPages.test.mjs`. Map-page images (hero, shots, `tracks.json`) are published alongside it. Until then, www's `content/_facts/nanawing.json` carries the allow-list by hand (`courses[].aircraft`, since 13 Oct).
- [ ] nanawing2: write `product.json` from `lib/aircraft-availability.ts` and `lib/keymap.ts`, plus a contract test.
- [ ] log viewer (the log viewer session): write `product.json` covering formats, firmware limits and data flows. Move `content/pages/*.json` into this repo; URLs are unchanged.
- [ ] All three: `family:sync` (generalising nanawing2's `scripts/sync-brand.mjs`), the header/footer test, and a deploy step that notifies this repo.

Exit: changing a fact in an app's code opens a PR here, and a contradicting page fails CI.

### M4: Nanawing 2's pages move (Tue 20 Oct)

Open the Nanawing 2 PR by **Mon 19 Oct**: its gates take about an hour, and the merge takes another hour on `main`. Merge only when no other Nanawing 2 release is running, and check with the Nanawing 2 session first.

- [ ] Before the redirect, point every "Fly"/"Play" link for Nanawing 2, in all four repos, at `nanawing2.narenana.com/?play…`. A link to the bare root would bounce back to www.
- [ ] Mark the app's HTML noindex. It is only ever served for `?play` once the root redirects.
- [ ] Route `/nanawing2/` and `/nanawing2/guides/how-to-play/` in production and add them to the www sitemap.
- [ ] **Owner, Cloudflare dashboard:** add a zone redirect rule so `nanawing2.narenana.com/` without a `play` query gets a 301 to `https://www.narenana.com/nanawing2/`, and `/guides/how-to-play` gets a 301 to `/nanawing2/guides/how-to-play/`. Exempt `/?play…`, `/sw.js`, `/robots.txt` and app assets. Single hop, query kept.
- [ ] Remove the page from Nanawing 2's own sitemap (leave the app's robots.txt allowing crawl).
- [ ] **Owner, Search Console:** submit the updated www sitemap and inspect the two new URLs.
- [ ] Update internal links: family nav, homepage, Wings "practise" links, log viewer pages.
- [ ] Verify: every old URL gives one 301 to its exact new URL; the app still opens with saved radio profiles; the offline gate passes.

Settle until **3 Nov**. Watch Nanawing 2's sessions and the moved URLs' impressions, and check for 404s.

### M5: Nanawing's pages move (Wed 4 Nov)

- [ ] Before the redirect, point every "Fly"/"Play" link for Nanawing at `sim.narenana.com/?play…`, in all four repos. There are about 270 runtime references to `sim.narenana.com` (counted 6 Oct). Pages that move get www links.
- [ ] Split fpvsim's landing from its app: the app boots at `/?play`. Make the service worker tolerate a redirected `/` navigation, so returning players and installed apps keep opening the app. Mark the app's HTML noindex.
- [ ] Fold the sim landing's unique content into the homepage and guides, as agreed in M3.
- [ ] Route `/nanawing/guides/…`, `/nanawing/maps/…` and `/nanawing/leaderboard/` in production. `/nanawing/` gets a 301 to `/`. Add them to the www sitemap.
- [ ] **Owner, Cloudflare dashboard:** add a zone redirect rule so `sim.narenana.com/` without `play` gets a 301 to `https://www.narenana.com/`, and each page gets a 301 to its exact new URL per the [URL map](#url-map). Exempt `/?play…`, `/sw.js`, `/radio-bridge*`, `/robots.txt` and app assets. Single hop: the-island goes straight to `/nanawing/maps/island/`.
- [ ] The map pages' stats beacon (`public/maps/maps.js`) moves to the www pages or is removed.
- [ ] Remove the moved pages from the sim's sitemap.
- [ ] **Owner, Search Console:** submit the updated www sitemap and inspect the top new URLs.
- [ ] Verify the same things as M4, plus that the radio bridge to Nanawing 2 still works.
- [ ] From the next day, watch "nanawing" by landing page daily for 6–8 weeks.

### M6: Close-out (Tue 10 Nov)

11–17 Nov is buffer for anything that slipped. The deadline is Tue 17 Nov.

- [ ] No internal link anywhere points at a redirected URL.
- [ ] **Owner:** update off-site links you control: YouTube descriptions and pinned comments, social profiles, forum and Reddit posts.
- [ ] Mark the old page copies in fpvsim and nanawing2 as retired. Keep them until the 7 Dec checkpoint so rollback stays possible, then delete them.
- [ ] Update `docs/release-runbook.md` and `docs/theme-rollout.md` for the new content home.
- [ ] Remove the "update this plan" note from the four repos' `CLAUDE.md`/`AGENTS.md`, replacing it with the permanent rule: content lives in `narenana-website/content/<product>/`, and facts come from `product.json`.
- [ ] Mark this plan done.

## 6. URL map

<a id="url-map"></a>

Frozen 6 Oct. Edit this table whenever a page is added, removed or renamed before 17 Nov.

| Old URL | New URL | When | Notes |
|---|---|---|---|
| `sim.narenana.com/` (no `play`) | `www.narenana.com/` | M5 | The homepage is Nanawing's front door. The owner approved the Chupito + Spectre artwork on 16 Oct (`fpvsim` main `5174ae5`); carry this art at M5. No URL change. |
| `sim.narenana.com/?play…` | stays | — | The app, noindex. Live since 19 Oct (`549cb1f`): opens the engine-free Hangar first; Launch loads the selected world. URL and map/aircraft preselection unchanged. |
| `sim.narenana.com/guides/` | `www.narenana.com/nanawing/guides/` | M5 | |
| `sim.narenana.com/guides/how-to-play` | `/nanawing/guides/how-to-play/` | M5 | |
| `sim.narenana.com/guides/fpv-wings` | `/nanawing/guides/fpv-wings/` | M5 | |
| `sim.narenana.com/guides/aircraft` | `www.narenana.com/nanawing/aircraft/` | **8 Oct** (early) | The aircraft page, built on www. Until M5 the old URL is a meta-refresh + canonical page, because the sim's service worker can't follow a cross-host 301; M5 makes it a 301. 21 Oct release: Nanawing One, Morok and Spectre pictures match their live prop colours; the Spectre-led share image is `spectre-share-v3.jpg` (v2 retained). Canonical page and redirects unchanged |
| `sim.narenana.com/guides/leaderboard` | `/nanawing/guides/leaderboard/` | M5 | The guide; standings are `/nanawing/leaderboard/` |
| `sim.narenana.com/guides/how-its-built` | `/nanawing/guides/how-its-built/` | M5 | |
| `sim.narenana.com/guides/fpv-simulator-no-controller` | `/nanawing/guides/fpv-simulator-no-controller/` | M5 | |
| `sim.narenana.com/guides/fpv-simulator-chromebook` | `/nanawing/guides/fpv-simulator-chromebook/` | M5 | |
| `sim.narenana.com/guides/practice-fpv-without-a-drone` | `/nanawing/guides/practice-fpv-without-a-drone/` | M5 | |
| `sim.narenana.com/guides/the-island` | `sim.narenana.com/maps/island/` (M2), then `/nanawing/maps/island/` (M5) | M2, M5 | Merged into the map page; at M5 the redirect goes straight to the final URL |
| `sim.narenana.com/maps/island/` | `/nanawing/maps/island/` | M5 | |
| `sim.narenana.com/maps/desert/` | `/nanawing/maps/desert/` | M5 | |
| `sim.narenana.com/maps/parkland/` | `/nanawing/maps/parkland/` | M5 | **Added 13 Oct, live 14 Oct** with Parkland (fpvsim branch `parkland`, `946f467`; released as fpvsim main 244670f). Built in fpvsim with the other map pages (`tools/buildMapPages.mjs`; canonical and og:url `https://sim.narenana.com/maps/parkland/`; in the sim sitemap), because it was written before M3. If Parkland ships after M3 (16 Oct), the owner may prefer it rebuilt here under `content/nanawing/` first; the fpvsim page is the drop-in until then |
| `sim.narenana.com/leaderboard/` | `/nanawing/leaderboard/` | M5 | Server-rendered, crawlable |
| `sim.narenana.com/radio-bridge`, `/404` | stay | — | App infrastructure |
| `www.narenana.com/nanawing/` | 301 to `www.narenana.com/` | M5 | Decision 3 |
| `nanawing2.narenana.com/` (no `play`) | `www.narenana.com/nanawing2/` | M4 | **Page built 11 Nov** on branch `ccr-257b3a00-pltw47` (`site/nanawing2/index.html`; canonical www; in `site/sitemap.xml` and the Worker's sitemap list). Not live. Merging the branch publishes it, so the owner's redirect rule (M4) should go live the same day, or the old landing and this page both index for a while. Its Fly links already go to `nanawing2.narenana.com/?play` |
| `nanawing2.narenana.com/?play…` | stays | — | The app, noindex |
| `nanawing2.narenana.com/guides/how-to-play` | `/nanawing2/guides/how-to-play/` | M4 | |
| `nanawing2.narenana.com/404` | stays | — | |
| `www.narenana.com/log-viewer/…` (12 pages) | unchanged | M3 | Sources move to this repo; no redirects |
| `www.narenana.com/`, `/wings/…`, `/videos/…`, `/catalog-methodology/` | unchanged | — | 11 Nov: the homepage is redesigned on branch `ccr-257b3a00-pltw47` (same URL). It carries the approved formation art (M5 item) and points its Nanawing Fly links at `sim.narenana.com/?play` (M5 item); the header button is the shared `familyNav()` one and still opens `sim.narenana.com` |

Rules: every old URL gets one 301 to its exact new URL, never a chain or a catch-all to a homepage. Redirects stay forever; AI assistants and old links will cite the old URLs for years. The old hosts' robots.txt keeps allowing crawl.

## 7. Live inconsistencies to fix (M2)

Found on the live sites on 6 Oct.

- [x] **21 Oct, livery release artwork:** regenerated www's Nanawing One, Morok and Spectre aircraft images from the bright-prop variants (orange/yellow/orange), refreshed image hashes and versioned the Spectre share card as v3. Sim Hangar, homepage, leaderboard, maps and guide thumbnails match. Chupito red and Darkwing blue remain unchanged. Corrected Morok's image description to its actual single fin; no aircraft specification change.

**M2 status (6 Oct, 17:30 IST).** The owner approved the release on 6 Oct.

| Repo | Released as | State |
|---|---|---|
| website | `2f12b44` (merge of `feat/m2-content-fixes`) | **Live** 6 Oct. Checked: "See all 8 aircraft", the controls phrase, the full Sukhoi name, homepage lastmod |
| fpvsim | `0de8fe7` (merge of `feat/m2-content-fixes`) | **Live** 6 Oct. Checked: new header on every page, `/guides/the-island` 301 → `/maps/island/`, the Island tour, the full Sukhoi name |
| nanawing2 | Inside [PR #64](https://github.com/narenana/nanawing2/pull/64) (`release/2026-10-07`, merged as `7195988`), which contains M2's `e18adca` and `ceba5ab` | **Live** 7 Oct, 17:14 UTC (build `04d4c81e`). Checked: 8 powered aircraft, the new header and footer, the two-maps line, no private GitHub link, and the guide lists all 8 |

Still open:
- **Log viewer items** (header and footer, the debrief copy, the old widget guard): the log viewer session's, by Fri 16 Oct.

Decided:
- **In-game wording in Nanawing 2** (owner, 6 Oct): keep the "coming" messaging for touch controls.
  - The in-game notice ("Touch flight controls are coming later") and the Hangar chip stay as they are.
  - The landing's "aren't supported yet" says the same thing.

Correction to the Island item below: there is no separate race menu. The Hangar tab is labelled "Leaderboard" and only browses the boards; a race starts when you fly through the green arch. What was stale in the old guide was the single course and the single railway loop.

Also found during M2 and fixed on the branches:
- fpvsim's service worker turned moved pages into an error page for returning players.
- The service worker also deleted some offline map files after each deploy.
- The aircraft guide's climb rates didn't match the measured specs: Morok 24.6 and Sukhoi 32.3 m/s.
- Nanawing 2's landing CSS overrode the family footer's padding.

Found and not yet fixed (all already live):
- **Nanawing 2 landing:** the final "Ready?" heading and its buttons are nearly invisible on the dark background, because `simulator.css` sets `--tx` for `#landing`. **Scheduled for M4:** the landing is rebuilt on www as `/nanawing2/`, so fix it there rather than in the old page.
- **www at 768px:** the page scrolls sideways by 11px (the `.nn-cta` header button and `.depth-image`). **Fixed 8 Oct:** the header's CTA button at 761–1080px. Checked at 761, 768, 800, 1024 and 1080px, with no sideways scroll.
- **www at 1366px:** the floating Share button covers "Back to the top". **Scheduled for M3.**
- **Nanawing's controls** are worded four ways on www. **Scheduled for M3**, with a fact token.

- [ ] **Two different headers are live on www.** fpvsim, nanawing2 and the log viewer still show "Compare RC aircraft" and "Explore your flights", against the website's current "Compare RC plane prices" and "Replay your flight logs". Copy the current `familyNav()` output into fpvsim (index, guides, leaderboard, 404) and nanawing2 (index, guide, 404, `build/` mirror). The log viewer session does `scripts/brand-shell.mjs` and `src/FamilyNav.jsx`.
- [ ] **The footer tagline differs.** www says "Free sims and tools for RC pilots."; the apps say "Made for the joy of flying." Use the website's `familyFooter()` everywhere.
- [ ] **The Nanawing 2 aircraft count disagrees.**
  - The source of truth, `lib/aircraft-availability.ts`, says 8 selectable powered aircraft.
  - Fix the "5 aircraft" stat strip on nanawing2.narenana.com.
  - Fix the guide's list, which names 5: add Electric Kato, Extra 3D and Gee Bee.
  - Fix "See all 5 aircraft" on the www homepage.
- [ ] **Nanawing 2 describes Nanawing as one island** (index.html ~415, "exploring an island"). Mention both maps.
- [ ] **The Island guide contradicts the Island map page.**
  - Racing: it says "no race menu" and one course, but there are two courses (Windmill Run 4.3 km, River Run 8.1 km) and a race menu.
  - It says "a railway loop", against two rail loops in the code.
  - Fix: merge `guides/the-island` into `maps/island/` with a 301 on the sim host. Fold the tour prose in and drop the stale parts. Link `/maps/island/` from the guides index.
- [ ] **Sitemap lastmod dates are stale:**
  - the sim's `public/sitemap.xml` says 26 Sep for pages changed on 4 Oct;
  - the www homepage lastmod says 27 Sep (`STATIC_PAGE_LASTMOD`).

  Fix by hand now; M3 automates it.
- [x] **FAQPage structured data contradicts itself across repos.** Five sim guides use it, while the log viewer bans it on purpose. **Decided 6 Oct: keep it.**
  - Any page with a visible FAQ carries FAQPage markup that matches it word for word.
  - The M3 generator emits it from each page's `faqs`.
  - The log viewer's "no FAQPage" rule (`scripts/gen-content.mjs` comment, growth plan) is retired; its pages get the markup when their sources move here in M3.
  - Since Aug 2023, Google shows FAQ rich results only for well-known government and health sites, so the markup mainly helps other search engines and AI assistants read the answers.
- [ ] **Nanawing 2's "Source & feedback" link points at a private GitHub repo**, which returns 404 for visitors. Replace it with the contact link.
- [ ] **The log viewer's copy hasn't caught up with what it now does** (log viewer session). The AI Flight Debrief isn't mentioned anywhere. "Nothing is uploaded" sits next to consent-gated findings sent to `/api/debrief`, usage counts to `/api/usage` and anonymous Sentry error reports. The log file itself never leaves the browser; say exactly what does. *(2026-10-12: the `/api/usage` counts now also carry anonymous flight attributes — firmware family, airframe type and a crash-grade flight outcome — derived in the browser; still no coordinates, filename or log content. See the Change log.)*
- [ ] **Stale internal notes:**
  - `docs/post-release-todo.md` says the log viewer has no GA or Sentry ID; both are set now.
  - The `forward()` comment in `src/index.js` mentions a share widget the Worker no longer injects.
  - The log viewer's `share.css` has a guard for that old widget.
- [x] **Names vary.** "Sukhoi S-70" vs "Sukhoi S-70 Okhotnik". Nanawing 2's input is described four ways (keyboard / gamepad / RC radio / USB game controller). Pick one wording each.
  - **Decided:** "Sukhoi S-70 Okhotnik" (6 Oct) and "keyboard, gamepad or USB RC radio" for Nanawing 2 (6 Oct).
  - **Owner, 7 Oct:** the new aircraft is **"WUDFLY Spectre"**, in full wherever a name is shown, the same rule as the Sukhoi. "The Spectre" is fine only as a second reference in the same text.
- Later milestones:
  - **M3:** structured-data `@id` conflicts across hosts (one scheme in `products.json`); map pages without the family header and footer; `/log-viewer/` listed in two sitemaps; GA4 missing on the sim guides.
  - **M5:** two hosts competing for "nanawing" with near-identical titles.
  - **At the Spectre release (shipped 8 Oct; see the Change log):**
    - [x] **www homepage:** the racing card's list and the podium's aircraft `<select>` now include the WUDFLY Spectre (`spectre`; the production leaderboard accepts it). The Desert line says "a manufacturing plant", not "army base", to match the civilian Desert.
    - [ ] **Name: "WUDFLY Spectre"** (owner, 7 Oct). The release shipped it in full on the sim's landing, map pages and aircraft guide. Two places still use short forms:
      - the in-game name, "Spectre" (fpvsim `src/aircraft/catalog.ts`, shown in the Hangar);
      - "Spectre · WUDFLY" on the sim's leaderboard page.
      
      Both change to "WUDFLY Spectre". That's an fpvsim change, which needs a preview and the owner's OK to deploy.
    - **At the Parkland release (released 14 Oct, owner's OK; see the Change log, 13 and 14 Oct).** Shipped in this order:
      1. [x] The **production** leaderboard worker with `parkland-estate-run` in `COURSES` and the server-side aircraft allow-list (backups first; no schema change).
      2. [x] fpvsim `main` from branch `parkland` (`d73bd93` + `8366b3f` + `946f467` + `695c843` + `794c959`; fpvsim main 244670f): the Parkland map, Estate Run, Real FPV, the new `/maps/parkland/` page and the fpvsim copy. Set the sim sitemap's lastmod (13 Oct on the changed pages, `/leaderboard/` included) to the release day.
      3. [x] website `master` from branch `nanawing-parkland` (`50eb663` + the plan commits, rebased onto `master` 6dbef0b on 14 Oct; sitemap and `STATIC_PAGE_LASTMOD` 2026-10-13, the release's UTC date): the homepage (strip "3 maps, 5 race courses", JSON-LD, learn card, race card, Parkland band, the podium's Estate Run option), `/nanawing/aircraft/` (Spectre's Estate Run record, FAQ), `content/_facts/nanawing.json`. Set the sitemap and `STATIC_PAGE_LASTMOD` dates to the release day. If this goes before step 1, the homepage board says "Standings are unavailable" for Estate Run and the aircraft page renders degraded, so it is never edge-cached.
      4. [ ] **nanawing2** (not done; the Nanawing 2 session): its landing describes Nanawing with two maps ("the Island and the Desert", M2). Add Parkland, or say "three maps", in its next release.
      5. [x] (14 Oct, with step 3: vendored from `parkland` 794c959, which is what fpvsim main 244670f holds) Re-vendor the fpvsim stats dashboard (`stats-worker/src/dashboard.js`, which names Parkland and Estate Run since fpvsim `8366b3f` on `parkland`) into `src/nanawing-dashboard.js` once that reaches fpvsim `main` (internal `/stats/nanawing`; until then it shows the raw ids).
      6. [x] Re-check: the homepage Parkland image is a 13 Oct game render (`estate-aerial`); swap it if the release ships new site art. *14 Oct: the release ships no new Parkland site art (fpvsim `public/assets/ui/maps/parkland*` last changed in `70b5496`), so the image stays.*
      7. [ ] **Owner decisions, fpvsim (found by the fpvsim session, 13 Oct; not changed):**
         - The Hangar and loader art for Parkland (`public/assets/ui/maps/parkland*.jpg/webp`) predates the estate, the lake, the forest ring and Estate Run. Hi-res candidates are rendered (`tools/out/site-art/parkland/hires/`); `tools/captureSiteArt.mjs --final` has not been run.
         - The sim's Desert map page still calls the Desert "the new map" (title, eyebrow, share creatives). Changing it is a page-title change and a creative re-render. The www homepage's Desert band no longer says "new" (this branch).
         - Where the Parkland map page lives if Parkland ships after M3 (16 Oct): see the URL map row.
- **Found 13 Oct (claims, not Parkland):** the touch face has been live since 9 Oct, but some copies still say Nanawing is for computers only:
  - www, **fixed 14 Oct (master ca50ecc):** the Wings FPV practise line (`catalog/lib/grid-next.mjs`) and both aircraft-page ledes now say "on a laptop or on your phone with two thumb sticks"; the homepage hero says so too; the JSON-LD `operatingSystem` adds Android and iOS. Nanawing 2 keeps "laptop or desktop" (no phone claim for it; the catalogue test holds both);
  - fpvsim, **fixed on `parkland` (695c843), live with the Parkland release:** every map page's phone note (`tools/buildMapPages.mjs`) and the landing's touch note no longer say "touch controls aren't here yet"; both now say a phone flies with the on-screen twin sticks, held sideways (`src/device/orientationGate.ts`: phones fly landscape), and a computer with a keyboard, gamepad or RC radio. Until that release, the live `/maps/island/`, `/maps/desert/` and landing keep the old line.
  
  Owner to decide the www wording, and may still reword the fpvsim lines before the release; Claims row.

## 8. Fact inventory

<a id="fact-inventory"></a>

Where each shared fact is defined today (the **source**), where it's copied, and where it will come from after M3. Update the row when you change a fact before 17 Nov.

| Fact | Source today | Copies today | After M3 |
|---|---|---|---|
| Header: product names, nav captions, URLs | website `scripts/brand-shell.mjs` | Pasted into fpvsim (index, 10 guides, leaderboard, 404) and nanawing2 (index, guide, 404, `build/`); a stale copy in the log viewer (`scripts/brand-shell.mjs`, `src/FamilyNav.jsx`, 10 generated pages) | `family/products.json` + `family:sync` + header test |
| Footer tagline and links | website `familyFooter()` | Pasted in all app pages; the homepage has its own footer | Same |
| Family assets (shell.css, fonts, share.js…) | website `site/assets/family/*` | Copied by hand into the three apps; already diverged | Family manifest + `family:sync` |
| Nanawing maps (count, names, beta, what's on them). *8 Oct: the Desert's army base became a civilian manufacturing plant. Since 14 Oct (the Parkland release; written 13 Oct): 3 maps, the third is **Parkland (beta)**: fly-through oaks and character trees, an estate (barns, granaries, a colonnade, a walled garden, windmills, sheep), a lake with an island and an estate bridge, forest all round* | fpvsim `src/world/maps.ts` (incl. the Hangar's `about` text) | fpvsim landing (meta, JSON-LD, hero map row, stat strip, features, FAQ, notices nav), guides index, 7 guides and every guide footer, map pages (+ `/maps/parkland/`; nav and "also in" on the other two), leaderboard page (meta and og: "three maps"), README; www homepage (strip "3 maps", Parkland band, Desert band, `<select>` optgroups, JSON-LD); nanawing2 landing (still says two maps: §7, Parkland release item 4) | `product.json` → tokens and `data-fact` |
| Race courses (ids, names, km, medals, **which aircraft may race**). *TBS Chupito release (branch, 15 Oct 2026): Estate Run is raced in the WUDFLY Spectre and the TBS Chupito; 22 boards.* *Since 14 Oct (the Parkland release; written 13 Oct): **Estate Run**, `parkland-estate-run`, Parkland, **2.8 km** (the Hangar's lapKm; not 2.9), 14 light-frame gates + the green START arch (the Hangar, the HUD's "GATE n/N" and the sim's map page count **15 gates**, the arch as gate 1; www copy says "the START arch, then 14 light frames"), medals Author 2:04, Gold 2:19, Silver 2:41, Bronze 3:12, **WUDFLY Spectre only** (the course's aircraft allow-list); no ghost rivals or race traces; 5 courses in all* | fpvsim `src/race/courses.ts` (`aircraft`, `courseAllowsAircraft`), `desertCourses.json`, `src/world/parkland/parklandCourses.json`; the leaderboard worker's `COURSES` + allow-list | fpvsim map pages (`/maps/parkland/`: 15 gates, medals, the course `blurb`), leaderboard page (course list, meta and og: "five race courses"; fpvsim `8366b3f`), landing and guides index ("five race courses"), guides (the leaderboard guide: Estate Run's row and medals; fpvsim `946f467`), Hangar (site detail with the `blurb`, board and results card); www homepage (strip "5 race courses", race card, Parkland band chips, the podium `<select>` with `data-aircraft`) + `site/assets/leaderboard.js` (disables the other aircraft); www `content/_facts/nanawing.json` (`courses[].aircraft`) → `/nanawing/aircraft/` (records rows per allowed aircraft, FAQ, Spectre section) + `src/aircraft-records.js` | Same |
| Radio (RX) range and failsafe. *Since 14 Oct (the Parkland release): Parkland 720 m from home; a failsafe below 60 m climbs first, then flies home. The Island and the Desert: `COAST_RADIUS`, 1,980 m ("about 2 km")* | fpvsim `src/world/parkland/flightArea.ts` (`PARK_RX_RADIUS`, `PARK_FAILSAFE_CLIMB_AGL`), `src/state/flightGuard.ts` (`COAST_RADIUS`), `src/world/maps.ts` (`failsafeTip`, no number) | fpvsim `/maps/parkland/` ("about 720 m from the launch here, against about 2 km on the Island and the Desert"; `tools/buildMapPages.mjs`), the loader tip (`failsafeTip`); www homepage Parkland band ("720 m from home") | `product.json` |
| Nanawing aircraft (names, count, specs, credits). *21 Oct 2026 (live: fpvsim `d62c51e`, www `5cb60e2`; fpvsim #11): Nanawing One gains the owner-selected blue/off-white/orange civilian race wrap, Nanawing/narenana/01 decals and a glossy finish. Its shape, flight specs and handling are unchanged. The Hangar, sim homepage, leaderboard picture and www aircraft images use the same textured model; canonical URLs and Spectre-led sharing are unchanged.* *6 since the Darkwing release (20 Oct 2026, live: fpvsim `1fea95f`, www `661c830`): Darkwing by Anirudh, credited "Aircraft by Anirudh" and linked to instagram.com/anirud.aero wherever shown; 1.3 kg, 270 km/h (a sim figure), 240°/s, 6S 5000 mAh; its 39 km/h is now the highest stall, so no other aircraft may claim it; every recreation disclaimer names WUDFLY, Team BlackSheep and Anirudh.* *5 since the TBS Chupito release (branch, 15 Oct 2026: 6S 1800 mAh, 360°/s, 140 km/h; Team BlackSheep credit and product link required wherever it is shown, see the Change log).* *4 since 8 Oct, with the WUDFLY Spectre; new stall figures (Change log, 8 Oct). 15 Oct (copy pass, branch): the aircraft page no longer says how specs are measured; the STALL warning speeds are in the sim guides (how-to-play, practice). www facts: `content/_facts/nanawing.json`, feeding `/nanawing/aircraft/`. Page copy and editorial order: `content/nanawing/aircraft.json`; whole-hangar/free RC-practice positioning in website `a9bc680`, with Spectre-first lineup and sharing, without changing measured specs or the facts snapshot order.* | fpvsim `src/aircraft/catalog.ts`, `src/config/aircraftSpecs.ts` | fpvsim landing (stat strip, feature list, hero top-3 names), aircraft guide (specs typed by hand), other guides, map pages (wing count, wing tiles, `public/maps/maps.js`), leaderboard page; www homepage (racing card list, podium aircraft `<select>`); www aircraft page (free practice, aircraft differences, field-confidence context, Spectre social preview and requests via existing Instagram/LinkedIn profiles; other surfaces keep their own editorial order) | Same |
| Nanawing propeller appearance (21 Oct, live: fpvsim `d62c51e`, www `5cb60e2`). One orange; Morok yellow; Spectre orange; Chupito red and Darkwing blue unchanged; Sukhoi has no prop. Player blur discs retain blade colour; airborne idle props coast into slow windmilling. Cosmetic only: no flight, power, battery or input change. | fpvsim `src/aircraft/propellerPalette.json`, `propeller.ts`, versioned aircraft GLBs | Versioned sim thumbnails and matching www 560/900/1400px pictures are live; the Spectre-led share card is v3 | Keep simulator paint and readable animation distinct from manufacturer specifications |
| Nanawing 2 aircraft (selectable count, names). *Released by 21 Nov 2026 (nanawing2 main `50c80a4`, PR #113, live): the NanaSurfer, a blue and silver pusher glider, replaces the Sky Surfer X8 as the first aircraft (its id and `?aircraft=sky-surfer` links are unchanged), and the 8 aircraft carry new liveries on a rebuilt field (clubhouse, pits, scanned plants, sprite trees). Still 8 aircraft. Live drift on nanawing2.narenana.com itself: its description, og/twitter text and JSON-LD say "10 powered aircraft" while its cards show 8 (stale since 3 Nov, `d370a4a`); fixing it is a nanawing2 change the owner has not asked for. www `/nanawing2/` (branch) now names the NanaSurfer and uses nanawing2's current share card and pilot's-view picture.* *3 Nov 2026 (owner decision; nanawing2 `f52ea4e`, copy `24ff4a1`, live): 8 original aircraft only: Sky Surfer X8 (now the NanaSurfer), NanaTrainer, NanaJet, Nana3D, NanaSoar, NanaEdge, NanaDelta, NanaRacer. The PicaSim imports (Jackdaw, AcroBat and the rest) are withheld from public play, and a `?aircraft=` link to one opens the Sky Surfer X8. Live www drift until branch `ccr-257b3a00-pltw47` ships: the homepage's Nanawing 2 cards still show the Jackdaw and the AcroBat. The branch removes them and lists all 8 on `/nanawing2/`.* | nanawing2 `lib/aircraft-availability.ts` (8) | nanawing2 landing, guide, `build/`; www homepage (branch: no names, "See all 8 aircraft"), www `/nanawing2/` (branch: all 8), Wings practise links | Same |
| Nanawing homepage artwork. *16 Oct, live in production (`5174ae5`): the TBS Chupito with its livery and a text-free WUDFLY Spectre share a Blender camera and lighting setup over the existing Desert scenery. Original project meshes, no manufacturer photographs; the in-game aircraft and specs are unchanged. Team BlackSheep and WUDFLY credits and product links remain on the page.* *16 Oct, live in production (`983bf21`, from `fix/hero-formation-followups` `2a1e24f`): the backdrop is image-generation art of the Desert (ChatGPT, 14 Oct), not the game's own scenery, and CREDITS.md now says so; the share card moves to `share-home-v4.jpg`, which prints the makers' credit at a readable size; tablets keep the whole formation on screen.* | fpvsim `art/hero-formation-v1.json`, `art/hero-formation/environment_*_prompt.txt`, `tools/blender/renderHeroFormation.py`, `tools/prepareHeroFormation.mjs`, `tools/makeShareHome.mjs` | fpvsim `/` responsive hero (`hero-formation-v1-*`) and homepage share card (`share-home-v4.jpg`; `share-home-v3.jpg` stays served for posts already shared). `/leaderboard/` retains `share-home-v2.jpg`; www artwork is unchanged until the M5 cutover. | Carry the approved homepage artwork at M5; preserve maker credits and product links |
| Controls and keys. *Overhead launch (21 Oct 2026, fpvsim `74b0378`, released in main `a9f1160`): Space starts a two-handed overhead throw for the Nanawing One, WUDFLY Spectre, TBS Chupito and Darkwing (the thrower stands, back to the runway, and lets go above and behind the head); the Sukhoi and the Morok keep the run-up throw. How-to-play says "a helper throws your wing for you, over their head or on a run-up, depending on the wing" (step 2 and its HowToStep); every other page only says "hand-launch". The TBS Chupito's sound now comes from TBS's own parts (2207 2000 KV, HQProp R37 5.1 x 3.7 x 3, AM32 ESC); no page describes the sound.* *Darkwing release (20 Oct 2026): V cycles 6 aircraft; Darkwing has no yaw. Every aircraft's engine sound now follows its hardware (fpvsim docs/AUDIO_DESIGN.md); no page describes the sound.* *TBS Chupito release (branch, 15 Oct 2026): V cycles 5 aircraft; the Chupito has no yaw.* *Since 8 Oct: the Spectre's yaw stick and an 8-step calibration (Change log, 8 Oct). Since 14 Oct (the Parkland release): three camera views, C (or the touch camera button) cycles chase → FPV → **Real FPV**, a fixed 140° goggle lens in a 4:3 frame; fisheye, motion blur near full throttle and prop-wash shake only on the high and ultra tiers (a plain 140° view on lite and Intel low-GPU). The in-game key row reads "chase / FPV / Real FPV"* *17 Oct, branch preview `controls-overhaul` (`a49af6e`): the Yaw stick row in Controls gains Reverse and a live line saying which way the nose swings; in the calibration a gamepad holds its throttle stick up instead of sweeping it, Centre asks for the throttle all the way down, and Next waits for each capture. How-to-play and the no-controller guide say so.* | fpvsim `src/hud/menuCopy.ts`, calibration steps in `src/hud/controlsUI.ts` and `src/hud/wizardProfile.ts` (`src/hud/wizardMath.ts` from the Spectre release), the Yaw stick row in `src/hud/yawCapture.ts`; cameras `src/camera/cameras.ts`, `src/render/qualityTier.ts` (`lensDistortion`); nanawing2 `lib/keymap.ts` | fpvsim landing FAQ, 4 guides (the step count: how-to-play, the guides index, the no-controller guide and its FAQPage); the cameras: fpvsim landing bullet, how-to-play (key row, cameras section), no-controller, Chromebook, FPV-wings and practice guides, README; nanawing2 guide; www homepage (learn card: "Real FPV, a 140° goggle-style view", no tier claim); www `/nanawing2/` keyboard card and FAQ (branch, 11 Nov: W/S pitch, A/D roll, Q/E rudder, Shift/Ctrl throttle, Space hand-launches or starts taxiing on the runway planes, from nanawing2 `lib/keymap.ts` and `lib/launch-mode.ts`) | Same |
| Chupito keyboard response. *19 Oct, live in production (`549cb1f`): pitch uses 0.20 s full travel and 25% keyboard expo; roll retains the first preview's 0.45 s and 65%. Both return from full travel in 0.08 s. Holding still reaches full authority; radio, gamepad, touch, the other aircraft, rates and flight physics are unchanged.* | fpvsim `src/config/flightConfig.ts` (`AIRCRAFT_FLIGHT.chupito.keyboardResponse`), `src/input/keyboardResponse.ts`, `src/input/keyboard.ts` | No visitor-facing copy or key binding changes; engineering notes in fpvsim `docs/CHUPITO.md`. | Keep keyboard advice distinct from aircraft rates; no URL or milestone change |
| Nanawing launch flow. *19 Oct, live in production (`549cb1f`): public `?play`, `?nolanding` and `?map` links open the engine-free Hangar. Map, aircraft and graphics choices do not load a world; Launch does. In-game map/graphics changes and graphics benchmarking retain intentional reload continuation. Ordinary visits never pre-load a world behind the Hangar.* | fpvsim `src/boot.ts`, `src/bootPolicy.ts`, `src/menuSession.ts` | Existing Play links keep their URLs and preselection. No new page or marketing copy. | Preserve menu-first app entry at M5; do not redirect Play links to the bare root |
| Log formats and firmware limits | log viewer `src/App.jsx` + parsers | Log viewer landing and 9 content pages, README; www homepage, `/videos/log-viewer-walkthrough/`, Wings practise links | `product.json` |
| Claims: free, no install, no login, offline, phones. *15 Oct (copy pass, branch): offline is worded "after one full session online" on the sim pages. Phones: the sim flies on a phone with on-screen twin sticks, held sideways (fpvsim `src/input/twinStickInput.ts`, `src/device/orientationGate.ts`; live since 9 Oct). Since the Parkland release (14 Oct; `695c843`), the fpvsim landing's touch note and every map page's phone note say so. Three www copies still say computers only (§7)* | Behaviour in each app | www homepage, fpvsim landing (touch note), fpvsim map pages (phone note, `tools/buildMapPages.mjs`), nanawing2 FAQ, log viewer pages ("nothing is uploaded") | `product.json` claims |
| Wings prices, stock, sellers | Database (rendered per request) | Homepage fallback text (rewritten per request) | Unchanged + `/wings/facts.json` |
| Organization, WebSite, app entities (JSON-LD). *24 Oct: www's Organization and WebSite descriptions live only in `site/index.html`; `scripts/seo-content.mjs` no longer overwrites them with its own copy* | None; four versions | www homepage, fpvsim, nanawing2, log viewer, map pages | `family/products.json` |
| Sitemaps, robots, lastmod. *Since 14 Oct (the Parkland release): the sim sitemap has `/maps/parkland/` (fpvsim `946f467`); www `/` and `/nanawing/aircraft/` carry lastmod 2026-10-14 (`site/sitemap.xml`, `STATIC_PAGE_LASTMOD`). The sim's changed pages (`/leaderboard/` included) carry the release day too (fpvsim, §7 Parkland item 2)* | Hand-kept per repo + `STATIC_PAGE_LASTMOD` | 5 places | Generated in this repo |
| Debrief finding vocabulary | log viewer `src/debrief/payload.js` | website `debrief/lib/validate.mjs` ("KEEP IN SYNC" comment) | Contract test |
| Usage event allowlist | log viewer `src/utils/analytics.js` | website `usage/lib/worker.mjs` | Contract test |
| Feedback form: what it stores and its privacy line. *Since 11 Nov 2026: a 1–10 rating (required), a comment of up to 2,000 characters (optional), the screen (landing / blackbox / edgetx-csv / sample) and the minute in UTC; never the log, IP, cookie or user agent* | website `usage/lib/feedback.mjs` + `usage/schema.sql` (`lv_feedback`) | log viewer `src/components/FeedbackDialog.jsx` (privacy line), `src/utils/feedback.js` (the body sent) | `product.json` data flows |

## 9. Evidence

Research done on 6 Oct 2026: 33 sourced claims, fact-checked (28 supported, 5 overstated and corrected).

- Google's [SEO starter guide](https://developers.google.com/search/docs/fundamentals/seo-starter-guide) (updated Dec 2025): choose subdomains or folders for business reasons; both rank.
- Google's [ranking systems guide](https://developers.google.com/search/docs/appearance/ranking-systems-guide): site-wide signals and classifiers are used. Site diversity generally treats subdomains as part of the root domain.
- Google's [site names](https://developers.google.com/search/docs/appearance/site-names) doc: site names work per host, not per folder. Pages under `/nanawing/` show the www site name ("narenana").
- John Mueller (2018, 2022): he would "keep things together as much as possible", and a subdomain suits content meant "to stand on its own".
- Danny Sullivan (2022): Google tends "to see subdomains apart from root domains", depending on the case.
- Case studies of moves in either direction are anecdotal; none had a control group. Don't promise uplift.

Feasibility of moving the apps themselves, for the record:
- 7–10 engineer-days for fpvsim and 4–6 for nanawing2, plus Worker work.
- Blockers:
  - fpvsim's service worker deletes every other cache on its host;
  - Nanawing 2's installed app would claim all of www;
  - players' saved data would need a handoff;
  - the hostname-based production checks would reclassify www as staging.
- None of these apply to this plan, because the apps stay on their hosts.

## 10. Measurement

**Baseline** (28 days, 9 Sep–5 Oct 2026; Search Console and GA4 via the `/stats` snapshot):

| | Search clicks | Notes |
|---|---|---|
| sim.narenana.com | 207 | "nanawing": 114 clicks, 180 impressions, avg position 1.9 |
| www homepage | 15 | |
| www /log-viewer/ | 20 | "edgetx log viewer" pos 6.0, "inav log viewer" pos 8.1 |
| www /wings/ | 5 | Buying queries at positions 50–64 |
| nanawing2.narenana.com | 4 | |
| **All** | **247 clicks / 1,128 impressions** | Non-brand: "fpv wing simulator" 15 impressions, pos 6.0 |

GA4 sessions:
- sim.narenana.com: 1,235 (organic search 465, direct 358, AI assistants 163, referral 119).
- www: 467 (direct 318, organic 52, AI assistants 29). 167 of the www sessions, on 17–19 Sep, look automated.

**Checkpoints:**
- **Tue 3 Nov** (before M5): Nanawing 2's moved URLs indexed? No 404 spike? Sessions steady?
- **Mon 23 Nov:** "nanawing" clicks and position by landing page; any old URL still showing in results; 404s; AI-assistant sessions to www.
- **Mon 7 Dec:** the same. Delete the old page copies if stable.
- **Mon 8 Feb 2027:** verdict. Compare against the baseline above: site-wide clicks, non-brand impressions, and whether Wings and the log viewer gained.

Log the cutover dates in GA4 and on `/stats`, so the comparison is honest.

## 11. Risks and rollback

| Risk | Mitigation |
|---|---|
| "nanawing" ranking swings after M5 | Expected for a few weeks. Watch daily and judge at 3 months; don't react in week 1. |
| A "Play" link to a bare root bounces visitors to www | Rewrite all Play links to `?play` before each redirect goes live (M4, M5 checklists). |
| Returning players lose settings or offline data | The apps don't change host, so nothing is lost. Verify radio profiles and offline after each cutover. |
| Installed apps (PWA) break | Manifests keep `start_url`; the service worker tolerates the redirected `/`; verify on a real install. |
| Redirect chains or catch-alls lose deep links | One-hop, exact-URL rules from the URL map; check with `curl -sI` on every old URL. |
| Old hosts blocked in robots.txt hide the redirects | Keep crawling allowed on old hosts. |
| Facts drift again during the six weeks | The rule at the top of this plan, then the M3 checks. |
| A Nanawing 2 release collides with another session's release (it happened on 6 Oct) | Open the PR a day early, merge only when `main` has no run in progress, and update the branch from `main` before merging. |

**Rollback:**
- **Before a cutover:** don't route the new paths. Nothing changes for visitors.
- **After a cutover:** turn off the zone redirect rule (instant, no deploy). The old pages are still deployed on their hosts until the 7 Dec checkpoint.

## Change log

- **2026-12-22** · Wings catalog, owner decisions applied to the production database (data only). havochobby's 70 new listings of 11–12 Dec (all out of stock): 10 joined existing pages (Freewing B-2, AL37, Hawk T1, F-16C, Pandora; Multiplex RaceWulf, FunJet Ultra 2, FunRacer, FunCub NG; OK Model Cavalier Classic) as out-of-stock rows, 59 went onto 53 new **draft** pages (not public until published), 1 rejected. The tujorc T1 Ranger PNP row removed (absent from its feed since 6 Dec), so the T1 Ranger page now reads out of stock. No page or URL added, removed or renamed; §6 unchanged. Affects no milestone.
- **2026-12-05** · Wings catalog, owner decisions applied to the production database (data only). **Page removed:** the duplicate `/wings/pilot-rc-laser-73-1-85m/` merges into `/wings/pilot-rc-laser-73/` by curator directive tonight; its address 301s there. havochobby's 18 new (out-of-stock) listings joined their existing pages; four price holds settled at the sellers' current prices; the fpvguru Chupito Set row removed again (absent from its feed); the Mojito GT electronics package rejected as an accessory; the Viper 30mm page rebranded Arrows Hobby. §6 URL map unchanged (`/wings/…` stays generic). Affects no milestone.
- **2026-12-04** · **Log viewer: iNAV 9 flight modes and climb/sink, and a failed 3D view no longer takes the page down.** Prompted by a pilot whose two iNAV 9.0.1 wing logs "didn't work" on production, and by Sentry. Blackbox logs now show the flight mode the pilot's OSD showed (read from iNAV's `activeFlightModeFlags`; iNAV 9 logs `navState` as 0, so the mode bar read UNKNOWN) and real max climb/sink (from iNAV's own vertical-speed estimate; they read 0.0 m/s). A log with no vertical-speed source now hides those two tiles instead of showing 0.0. Without usable WebGL a log opens in Classic view and the 3D pane says "3D globe unavailable" with a "Switch to Classic view" button; before, a WebGL failure replaced the whole viewer with "Something broke". Also fixed: a crash on very long logs (over about 120,000 rows) and durations shown as "1:60". The globe no longer requests Cesium ion's default imagery, an unused request to api.cesium.com on every load. Log viewer `f2e4c79`. New visitor-readable copy: the two "unavailable" messages. No claim, page or URL change; milestones unaffected.
- **2026-12-23** · **Branches brought up to the 22 Dec releases (branch previews only)** (owner, 22 Dec: "check how all the repos have changed since we last checked and redo all branches here to accommodate the recent changes").
  - **Upstream since 5 Dec.** fpvsim main `5d36b01` (live 22 Dec): a fourth map, **Highland valley (Beta)**, and a sixth course, **Glen Run** (57 gates plus the start arch; 8.4 km by `courses.ts`'s own gate-to-gate rule; any wing; no rival wings); the Desert and Parkland are **no longer Beta**; map-loading scenes, four site tiles, Ultra by default. nanawing2 main `c01a934`: a second flying site, **Alpine Ridge** (the sim's hint: "A hillside village and a runway between the peaks"; the first is Club Meadow), wind and slope lift, flight modes, an illustrated hangar, and the transmitter drawn **without the pilot's hands**. narenana-website master `9bfb258`: Highland on the stats dashboard.
  - **Merged** origin/master, fpvsim main and nanawing2 main into the three branches. fpvsim conflicts (landing headline, the Desert eyebrow, two tests) were resolved by keeping our wording with main's facts: "Compete with 390+ pilots on 6 courses", Desert without Beta; map pages rebuilt from the merged builder. Full fpvsim suite: 3159 of 3160 pass; the one failure is `src/world/highland/regionalLandscape.test.ts`'s 8 s bake budget on this computer (8.3–8.7 s), in code the branch does not touch.
  - **narenana-website:** facts gain Glen Run (`content/_facts/nanawing.json`); homepage counts now 4 maps · 6 courses (eyebrow, facts strip, lead, JSON-LD), Desert and Parkland lose their BETA badges and "(beta)" labels, the leaderboard lists Glen Run, and a fifth map pick, **Highland valley**, plays a new clip rendered from fpvsim main (the Spectre through the Glen Run farm shed; `site/assets/home/clip-highland.*`). `/nanawing/aircraft/` and `/chupito/` say "6 courses" (rebuilt from `content/`). `/nanawing2/` gains an **Alpine Ridge** band with a new clip (the NanaTrainer's low pass past the glider club and the village, rendered with `CLIP_SITE=ridge`), its Nanawing band names the 4 maps and 6 courses, and the pilot's-view clip is re-rendered without the hands.
  - **nanawing2 branch:** the landing gains the same Alpine Ridge feature and clip, names the 4 Nanawing maps, and its pilot's-view clip and label no longer show hands.
  - Strict brand-voice review of the homepage, `/nanawing2/` and the Nanawing 2 landing: clean. Tests: seo 40 + 1 TODO, aircraft 24/24, usage 14/14, catalog 70 + the 7 known empty-database failures. Fact inventory: Nanawing maps and courses now 4 and 6. Nothing released.
- **2026-12-05** · **Two more pilots' videos of Nanawing (branch previews only)** (owner, 5 Dec: "review and include these on narenana and nanawing1"). WUDFLY's "Flying My 3D Printed FPV Wing in a Simulator! | WUDFLY SPECTRE in Nanawing" (3 Dec, 5:18; the Spectre's maker flying it in Nanawing) and Squadding Quads' "Did I Just Find the Best FREE FPV Wing Sim?" (5 Nov, 22:32; a review). No quotes from either (permission not asked, as with Giz). narenana-website homepage: two click-to-play cards under the Giz FPV review ("WUDFLY flies its own Spectre", "Squadding Quads tries Nanawing"; youtube-nocookie on click, as the Giz card). fpvsim landing: two plain links under the Giz review ("Watch more pilots fly it: …"), no embed, keeping the page self-contained for offline. Strict review of both whole pages: clean.
- **2026-12-05** · **Copy rewrites from the 4 Dec review applied (branch previews only)** (owner, 5 Dec: "Yes, apply them").
  - **narenana-website** branch `ccr-257b3a00-pltw47`, homepage: hero chip "Made by @narenana, a wing pilot"; hero line "No Steam, no gaming PC: fly it on most laptops from the last few years, …" (the bounded laptop claim stays: `seo.mjs` guards it); a quick-links row under the hero (Fly Nanawing · Fly Nanawing 2 · Compare RC plane prices · Open the log viewer); fact 04 "Keep flying at the field, offline, once it has loaded"; maps H2 "Chase freight trains on the Island, or thread giant oaks in Parkland"; Nanawing 2 H2 "Fly line of sight from the field in Nanawing 2", lead without "with the radio", small print "Fly it on a computer or a large tablet."; Wings H2 "Find your next plane across Indian sellers"; "See all 6 wings"; the Chupito link "Fly the TBS Chupito, then find one in India →"; the "Read the…" links cut or made verb-first; meta description rewritten (151 characters). Not applied: the leaderboard still opens on the Sukhoi (owner rule in `nanawing-aircraft.test.mjs`); og:/twitter: stay the umbrella text (owner decision, 25 Sep); the Giz quote did not move into the hero (permission unconfirmed); Wings cards' prices and seller count are Worker-filled and were never lost (the static preview only shows fallbacks). Strict review of the whole page: clean. Tests: seo 40 + 1 TODO, aircraft 24/24 (the link-text check now reads "See all 6 wings").
  - **fpvsim** branch `claude/site-videos`: landing hero lead, the "press H" corner label and a duplicate "Free, no install, no login" point removed; six H2s ("Pick your wing, from a forgiving trainer to the 323 km/h Sukhoi", "Fly a tunnel through a mesa and race past the pyramids", "Land it dead-stick when the pack runs flat", "Fly with your own RC radio, or just your keyboard or phone", "Practise at your desk when the weather keeps you grounded", "Get your first flight sorted"); the hand-set pilot count 240+ → 390+ (the leaderboard's total, rounded down); the Island's Spitfire and rival-wing lines; the WebGL2 FAQ line cut. Map pages: the promise line is the H1 with the map name as its label, all headings in sentence case (the capitals were CSS), per-map section H2s, the 12 "On the map" tiles and guide headings say what the pilot does, the cross-link card names what you do on the other map, shorter titles and descriptions, and each hero plays its map clip (`maps.js` loader). The landing's wing cards keep the catalogue cutout under the clip (`landingAircraft.test.ts`), and the makers' honesty line is unchanged. Strict review: see the commit. Full fpvsim suite: 151 files, 2730 tests pass.
  - No URL changes. Milestones unchanged; releasing is the owner's call.
- **2026-12-04** · **Video wherever a flying clip can replace a still, on all three sites (branch previews only)** (owner, 4 Dec: "the websites need a lot more work… add videos wherever possible. i still see lots of static images"). Review of 16 pages published for the owner (claude.ai artifact "Three sites reviewed"): no live page plays a video; the new homepage and `/nanawing2/` are still unreleased.
  - **narenana-website** branch `ccr-257b3a00-pltw47`: the homepage's 6 wing cards play a 4 s fly-by of each wing from fpvsim `main` (`site/assets/home/wing-*`); `/nanawing2/`'s 8 aircraft cards play a 4 s fly-by from nanawing2 `main` `46433e1` (`site/assets/nanawing2/fly/`), its field picture becomes the sim's pilot's-eye view with the radio in hand (`pilot-view.*`), and its Nanawing band plays the Desert clip. On phones the `/nanawing2/` aircraft cards open "Send the NanaSurfer to your computer" instead of a sim that won't start (`share.js`: `data-phone-share`, `data-share-url`). Copy: "Every landing gets a grade, so go round again until it’s clean." (was "…you’ll know exactly how it went", an overclaim), H3 "Land into the wind", eyebrow "Before you launch", numerals. Strict brand-voice review of the whole page: clean. `origin/master` (`2873c22`) merged.
  - **fpvsim** branch `claude/site-videos` (preview `claude-site-videos.fpvsim.pages.dev`): the landing's 3 map sections play the map clips and the 6 wing cards their fly-bys (`public/clips/`, a small inline loader); `sw.js` sends `/clips/` to the network, never into the offline cache. No wording changed (the wing clips keep the stills' alt text; the map clips are decorative). Map pages not yet changed.
  - **nanawing2** branch `claude/site-videos` (preview `claude-site-videos.nanawing2.pages.dev`): hero, pilot's view, landing, Nanawing band, starter card and the 8 aircraft cards play clips (`public/clips/`, `public/landing-clips.js` because the page's CSP forbids inline script); `finalize-pwa.mjs` keeps `/clips/` out of the offline release (224 assets, 0 clips). Copy brought to the voice guide on the whole page (strict review clean): "10 powered aircraft" fixed in meta/og/JSON-LD (it has 8), the two-beat H2s replaced with the www page's headings, the stat strip cut, the controller/play/offline/model FAQ answers ported from www, the Nanawing paragraph names all 3 maps. The committed `build/` mirror is not refreshed on the branch (the release refreshes it).
  - Fact inventory: Nanawing 2 aircraft (the live "10" fixed on the branch). Milestones M4/M5: content only; no dates move. Releasing any of the three is the owner's call.
- **2026-11-21** · **Homepage: the three Nanawing map clips re-shot** (owner, 21 Nov: "Ensure we make good videos of the 3 maps in nanawing"). narenana-website branch `ccr-257b3a00-pltw47`, not live. Same lines and aircraft as 12 Nov, from fpvsim `main` `aeb7d16`, but filmed from a rear three-quarter about 3 m off the wing on a longer lens, so the wing reads two to three times larger, banking with its livery visible: the Spectre over the freight train's wagons on the Island (6 s, seamless loop), the Desert Wing past the pyramids with the river behind (7 s), the Spectre low over the Parkland lake along the stone bridge (4.5 s, was 5 s). Before, each wing was a thin edge-on sliver at the bottom of a high rear view. Files unchanged in name (`site/assets/home/clip-{island,desert,parkland}.*`); shots `*-v2` in `scripts/redesign/clips/nanawing/scripts/shots.mjs`. No wording changed. Milestone: M5, content only.
- **2026-11-21** · **`/nanawing2/` brought up to the released Nanawing 2** (owner, 21 Nov: "make sure all 3 are updated with new design, videos and latest fleet of aircraft and maps"). narenana-website branch `ccr-257b3a00-pltw47`, not live. nanawing2 `main` moved to `50c80a4` (NanaSurfer, rebuilt field, new liveries; live). On `/nanawing2/`: the first aircraft is the NanaSurfer, not the Sky Surfer X8 (fleet card, leads, alt text; the `?aircraft=sky-surfer` link is unchanged); all 8 aircraft pictures and all five clips (hero and its phone cut, take-off, landing, loops) are re-rendered on the owner's GPU from nanawing2 `main` `50c80a4`, so they show the new field and liveries; the loops clip is 6.5 s (was 7.5 s); the share card `og.jpg` and the pilot's-view picture `nanawing2-field.jpg` are nanawing2's own current files, copied unchanged. The homepage's Nanawing 2 band plays the same clips. Strict brand-voice pass on the whole page, twice, clean: the description now says "Hand-launch a glider or take off from the runway" (the NanaTrainer takes off from the runway), radio-in-hand lines dropped (no radio is needed), the "8 planes" fact and eyebrow lose the count, the control headings say what the pilot does ("Fly with your RC radio"), the fleet cards keep only the pilot sentence, the offline answer no longer explains site data. Kept by decision: the phone answer (Nanawing 2 does not fly on phones), the shared footer, and the share card's "8 aircraft · No install" (in the image; Astra only). fpvsim `main` (`aeb7d16`, 21 Oct) has not moved, so the homepage's Nanawing clips, wings and maps are current. Fact inventory: Nanawing 2 aircraft. Milestone: M4's page, content only; no date changes.
- **2026-11-14** · **`/nanawing2/` hero clip re-shot** (owner, 14 Nov: "Nanwing2 hero video needs to be better"). narenana-website branch `ccr-257b3a00-pltw47`, not live. The hero (and the Nanawing 2 band on the homepage, which plays the same file) now shows the NanaTrainer on a 2.5 m pass down the strip, filmed from 4 m to its side: the aircraft fills about a seventh of the frame and the tree line, fence, barn and hill sweep behind it. Before, it was a small aircraft on a long lens against cloud with almost nothing moving. The phone cut is a separate portrait render of the same pass. Rendered on the owner's computer's GPU from the released sim (nanawing2 `main` `1dff93b`), 10.5 s with a 0.5 s dissolve at the loop; files `site/assets/nanawing2/hero{,-portrait}.{webm,mp4}` and `hero-poster.webp`. No wording changed, so no copy pass. `scripts/redesign/clips/nanawing2/scripts/render2.mjs` takes `CLIP_GPU=1` and `FFMPEG`. Milestone: M4's page, content only.
- **2026-11-12** · **Homepage: the three Nanawing maps play as in-sim clips** (owner, 12 Nov: "isnt nanawing content coming to be videos? like nanawing2?"). narenana-website branch `ccr-257b3a00-pltw47`, not live. In the maps switcher (`#maps`), each map's picture is now a clip rendered from the released sim (fpvsim `main` `aeb7d16`, its own renderer and physics, a scripted pilot, a chase camera): the WUDFLY Spectre beside a freight train on the Island (6 s), the Desert Wing past the 3 pyramids (7 s), the Spectre over the Parkland lake and bridge (5 s). Files: `site/assets/home/clip-{island,desert,parkland}.{webm,mp4}` and `-poster.webp`; H.264 plus 10-bit AV1, no audio, loaded only near the screen and never under reduced motion or Save-Data (`night.js`, unchanged). The pictures' alt text goes with them (the clips are decorative, as on `/nanawing2/`); no other wording changed, so no copy pass was needed. The hero keeps the approved formation art. Rendered on the owner's computer (Radeon 780M); `scripts/redesign/clips/nanawing/scripts/` now runs on Windows with a GPU, has a scouting mode (`--every`), and encodes AV1 in VBR. Open decision 6 (the "In the sim" label on views the sim's own chase camera does not give exactly) now covers these clips too. Milestone: M5 (homepage as Nanawing's front door), content only; no date changes.
- **2026-11-11** · **New homepage and `/nanawing2/` page (branch preview only, not live).** narenana-website branch `ccr-257b3a00-pltw47`, built from the owner's brief (3 Nov: "completely new website pages for narenana, nanawing and nanawing 2"; design reference benglooru.com; the owner chose two pages, keeping decision 3). One dark, video-led design for both (`site/assets/night.css`, `night.js`): full-bleed hero, in-sim chips and viewfinder corners on media, a map switcher, a clip switcher, three steps and a closing band. Clips load only near the screen and never under reduced motion or Save-Data.
  - **Homepage (`/`):** same URL, title, share tags, JSON-LD, Worker slots (`#vid-grid`, `#shop-grid`, `#catalog-seller-count`), race board and contact links. New hero: the approved Chupito + Spectre formation art (fpvsim `5174ae5`, an M5 item). New sections: watch the Giz FPV review, the 3 maps with their 5 courses, the Hangar, the 6 wings as cards (the "Pick your wing:" link list becomes cards; `scripts/nanawing-aircraft.test.mjs` now checks one card per aircraft), and a Nanawing 2 band with in-sim clips linking to `/nanawing2/`. The Jackdaw and AcroBat cards are gone (3 Nov fleet). Nanawing Fly links go to `sim.narenana.com/?play` (M5 item). Dropped pictures: `shot-nanawing.jpg` and `nanawing-learn.webp`, which show the old blue-camouflage Nanawing One (fpvsim's NOTHING MILITARY rule). No page shows them now, and the Nanawing JSON-LD `screenshot` is the Hangar capture instead; the files stay in the repo (`scripts/gen-assets.mjs` still builds them). Offline is worded "after one full session online", as on the sim pages. Two strict brand-voice passes on both whole pages; among the changes, the share title (og/twitter) loses its em dash and reads "narenana · practise on free RC simulators in your browser, then compare RC plane prices in India" (the 25 Sep scope decision and its seo.mjs test unchanged), and the leaderboard heading is "Race other pilots for the fastest lap". Not changed here, flagged to the owner: the homepage share card image `site/og.jpg` still carries the banned slogans (`docs/post-release-todo.md`), and Nanawing 2's card says "8 aircraft · No install" (nanawing2 `scripts/social-card.html`).
  - **`/nanawing2/` (M4's page):** canonical www, Fly links to `nanawing2.narenana.com/?play`, the 8 original aircraft with in-sim renders, controls, FAQ with FAQPage JSON-LD, and in-sim clips of a pass, a take-off, a landing and the NanaEdge. Phones get "Send it to your computer" (the family share dialog), because Nanawing 2 flies on a computer or a large tablet. Share card: Nanawing 2's own `og.jpg`. In both www sitemaps.
  - **Clips:** rendered from Nanawing 2's real renderer and physics with a CPU pilot, frame by frame (scratch tooling, not committed). Nanawing's own clips rendered in the cloud container were not crisp enough to use (smeared ground without a GPU), so the Nanawing sections use the sim's map renders and the Hangar instead.
  - **Milestones:** M4's page is ready; M4's routing, redirect rule and noindex steps still wait on the owner. M4 (due 20 Oct), M5 (due 4 Nov) and M6 (due 10 Nov) have passed without release; the 17 Nov deadline needs the owner's decision on new dates. No dates are changed here.
  - **Fact inventory:** Nanawing 2 aircraft row (the 3 Nov fleet, the live Jackdaw/AcroBat drift on www). URL map: `/nanawing2/` and the homepage rows.
  - **Later the same day: real clips and a third copy pass** (`874a25a`). The Nanawing 2 stand-ins are replaced by renders from the sim: a 10 s pass (with a phone cut), a 3 s take-off, a 5.5 s landing (all NanaTrainer) and 7.5 s of the NanaEdge, plus the 8 aircraft pictures. Each caption was checked against its flight trace: the NanaEdge flies two full inside loops, so "Loop the NanaEdge" stays, and "knife-edge passes" is gone because no clip shows one. The strict pass on the whole `/nanawing2/` page, checked against the sim's source, fixed lines the sim contradicts. The keyboard card gains throttle (Shift/Ctrl). Space "starts taxiing" on the runway planes. A runway plane takes off again "from where it stopped". The offline FAQ names `nanawing2.narenana.com`. Fact inventory: Controls and keys.
    - **Shared share dialog** (`site/assets/family/share.js`, every www page): the toast is "Link copied." (was "Link copied. Ready to share!"), and the dialog heading follows the button that opened it (`data-share-heading`; the phone buttons on `/nanawing2/` say "Send it to your computer"). The fpvsim and nanawing2 copies still carry the old toast; they had already diverged (§8, Family assets row).
    - **Layout:** on phones the copy sits below the plane in the Nanawing 2 hero, and the floating Share button is hidden on a page whose hero has its own share button.
    - **Test:** `catalog/test/seo.mjs`'s leak check now ignores `?v=` asset fingerprints, after a new fingerprint containing "2599" tripped it.
    - **No branch preview link.** This Worker implements a Durable Object (`DebriefLimiter`), and Cloudflare creates no preview URLs for such Workers, so the guessed `ccr-257b3a00-pltw47-narenana-website.narenana.workers.dev` does not exist. The same limit applies to M3's "review on a `wrangler versions upload` preview". Review routes: local `wrangler dev`, or a separate preview Worker (owner's call, because its bindings would reach production data). This comes from Cloudflare's documented preview-URL limitation; the docs could not be re-read from the cloud session.
    - **Handover** (`docs/handover-2026-11-11-new-homepage-and-nanawing2.md`): `origin/master` `52a8bda` merged into the branch (`9aef7df`; master's `seo-content.mjs` fix keeps the new homepage intact, and its new test passes). The `/nanawing2/` builder, the real-input page checks and the clip renderers move from the cloud scratch folder into `scripts/redesign/`, so a new session can resume the work.
    - **Static preview for the owner's review** (later on 11 Nov, from the owner's computer): `https://ccr-257b3a00-pltw47.narenana-www-preview.pages.dev/` and `/nanawing2/`. It is a copy of `site/` on a new Cloudflare Pages project, `narenana-www-preview`, with `X-Robots-Tag: noindex, nofollow` on every path: no Worker, no bindings, no production data, so the price and video slots show their fallback cards. Checked headless and muted at 360, 390 and 1366 px: both pages load, the clips play, no horizontal scroll. **Mistake on the way:** wrangler 4.137 hands `pages project create`, run inside the repo, to a Workers deploy. That published the repo's Worker as `narenana-www-preview` on `workers.dev` with the production bindings and three cron schedules. It was deleted about 50 seconds later, before any schedule fired; the production Worker, the queue consumer and the data are unchanged. The handover's Previewing commands now run from an empty folder with `--force`. No milestone affected.
    - **Left for M4 (owner):** the header's "Nanawing 2" link still goes to the bare `nanawing2.narenana.com/`, and the flying-guide link to `nanawing2.narenana.com/guides/how-to-play`. Both should follow the redirect rule when it goes live.

- **2026-11-11** · **Released: `scripts/seo-content.mjs` no longer rewrites the homepage's copy** (the 24 Oct entry below; fix `a1b6943`). The owner asked to deploy it to production. `master` `892c087` (merge of PR #7) deployed through Workers Builds as Worker version `8a3bc5c0`; rollback target `7b6e5434` (`ff60036`). Checked live: the homepage's meta description, Organization/WebSite descriptions and VideoObject entries match what was live before; `/`, both video pages, `/catalog-methodology/`, `/chupito/` and the sitemap return 200; workers.dev stays noindex. No visitor-readable change, no URL change; no milestone moves.

- **2026-11-11** · **Log viewer: a Feedback dialog (new feature, new data flow).** A "Feedback" button in the viewer header (once a log is open) and a "Send feedback" pill at the end of the landing's guides row open a dialog: a 1–10 rating (required) and an optional comment of up to 2,000 characters, under the line "We store your rating, your comment and which screen you were on. Never your log, and nothing that identifies you, so please leave personal details out." Web build only; the desktop app stays offline. Server: www `POST /api/feedback` (`usage/lib/feedback.mjs`), D1 `narenana-usage` table `lv_feedback`: rating, comment, screen (landing / blackbox / edgetx-csv / sample), minute in UTC. No IP, cookie, user agent, filename or log is stored. Guards: origin allowlist, honeypot, 5 an hour per network, 300 a day. `/stats` gains a "Log Viewer rating" tile and a Feedback panel (Log Viewer tab: average, the 1–10 spread, latest comments). New usage event `feedback_opened` in the website allowlist. "Nothing uploaded" claims stay true (they are about logs). Website `ff60036`, log viewer `c7bec67`. §8: new Feedback row. Milestones unaffected; M3's log-viewer `product.json` data-flow list should include this form.
- **2026-11-11** · **Log viewer: the fallback parser runs again, and blackbox logs report their firmware.** Since 29 Sep (log viewer `51ad43d`) the second parser (iNAV's blackbox tools) threw before it started, so the iNAV page's claim that "a second parser built from iNAV's own blackbox tools tries it before giving up" was untrue for six weeks. It is true again (log viewer `41af85f`): a header-patched iNAV 10 copy of a real log, which the main parser rejects, now opens. Blackbox debriefs also show firmware family, version and board again. No copy change; the stated firmware limits stand, because no real iNAV 10 or Betaflight 2025.12 log has been tested. Milestones unaffected.
- **2026-11-11** · Wings catalog, owner decisions applied to the production database (data only). **Page added:** `/wings/fms-super-ez-v4-1220mm/` published (one seller, in stock). New draft page `xk-a310-sky-reaper` (not public until a wingspan is found). Seven price holds settled at the sellers' current prices; a new T2 Cruza VTOL listing joined its existing page. §6 URL map unchanged (`/wings/…` stays generic); sitemap follows the database. Affects no milestone.
- **2026-10-26** · Wings catalog review, 23–26 Oct: owner decisions applied to the production database (data only, no template change; §6 URL map unchanged since `/wings/…` stays generic). **Scope:** Wings lists professional UAV airframes (owner, 23 Oct); the new seller uavgarage's 29 listings were mapped, including new pages for the Skyeye SGV322, SS450, SS600, Glass Fibre 2900mm and 50cc Trainer, UAVMODEL X2400 VTOL and MFD Crosswind Nimbus Pro V2. **Merged** by curator directive (undoable), old addresses 301 to the survivor: Skyeye SKY36 (H-tail, V-tail and S360 engine kit, renamed `skyeye-uav-sky36`), Skyeye Little SRV260, Makeflyeasy Striver Mini (renamed `makeflyeasy-striver-mini`) and Fighter 2430mm, and Dynam "Laser 230z 37" into TA Horizons Laser Z2300 37in. **Rebranded** from the seller's own data: Mighty Edge 37in and Pitts Model 12 EPP 3D to TA Horizons, Nitro High Wing 1.6M to Airhawk Models. **28 addresses shortened** with 301 redirects through `slug_alias` (colour, scheme and seller words removed), e.g. `rc-factory-nemesis`, `fms-avanti-90mm-edf-jet`, `xuwing-xbird-800mm`, `skywalker-1900`. Price holds settled at the sellers' current prices. The sitemap follows the database. Affects no milestone.

- **2026-10-24** · **`scripts/seo-content.mjs` no longer rewrites the homepage's copy.** narenana-website `a1b6943`, branch `claude/hungry-chatterjee-7d6d67`. Every run stamped an older meta description and older Organization/WebSite JSON-LD descriptions over `site/index.html`. On 24 Oct a run reverted the live copy, and it was restored by hand with `git checkout`. The script also re-ran one-off patches to the homepage, `home.css` and `manifest.json`. They were all no-ops by now, and they are removed. It now writes only the video pages, `/catalog-methodology/` and the homepage's VideoObject entries, in the file's own line endings. `site/index.html` is the only source of the homepage's copy. New test in `catalog/test/seo.mjs`: two runs in a scratch copy leave `site/index.html` byte-identical, and a homepage with its videos removed gets them back exactly. No visitor-readable change: nothing under `site/` changed. Found, not fixed: the three editorial pages have not been regenerated since `page-shell.mjs` changed in `7d91b95` (8 Oct). A run adds `twitter:image:alt` and escapes `&` in their meta tags. That waits on the owner's OK and the brand-voice gate. Fact inventory: Organization, WebSite row. **M3:** `build-content.mjs` has less of `seo-content.mjs`'s patching to replace; no milestone moves.

- **2026-10-21** · **Released: the overhead launch and the TBS Chupito's new sound.** The owner approved both previews. fpvsim `main` `a9f1160` (merges of `overhead-launch` `74b0378` and `chupito-sound` `a4b7c6f`) deployed through GitHub Actions `39568022309`, Pages deployment `d934bc7c-12b3-454f-862f-f7d3aeb83e22`; both production hosts serve the build (stamp `a9f1160`), `launcher-v2.glb` and the new How to fly wording, with no-cache `sw.js`; a real-input launch on sim.narenana.com threw the Chupito overhead. Visitor-readable change: How to fly says a helper throws the wing "over their head or on a run-up, depending on the wing" (step 2 and its HowToStep; sitemap lastmod 21 Oct); the whole page passed the strict brand-voice gate apart from the shared footer line, which the owner kept. Fact inventory: Controls and keys. No URL change; no milestone moves.

- **2026-10-21** · **Released: Nanawing One race livery and bright, windmilling props.** Owner approved preview runtime `39c70d4`. fpvsim `main` `d62c51e` (merge of `codex/nanawing-one-livery`) deployed through GitHub Actions `39545123674`, Pages deployment `4236c9e6-a233-4a01-84e9-8f556885d2d8`. Both production hosts serve that build, matching model/thumbnail bytes and no-cache service-worker headers; both Hangars open without page errors. Pre-release checks passed: 2,718 unit tests, 87 real-input checks, 58 phone-layout checks and 24 offline/update checks. CI's blocking tests, build, UI and delivery-header checks passed; its longer post-deploy advisory probes were still running at verification. www `master` `5cb60e2` carries matching One/Morok/Spectre pictures, corrected Morok single-fin alt text and `spectre-share-v3.jpg`; old v2 remains served. Workers Builds stayed in progress without publishing for about ten minutes, so the exact clean, tested commit was deployed directly: Worker version `92babc82-8a3b-41ea-b8eb-859c21238e8e`. Any later automatic build of that commit has identical content. All nine live picture sizes and the share card match source bytes; 16 aircraft-page tests, the 97-file asset gate, dry-run deploy and strict whole-page brand review passed. Production website D1/KV backups were verified non-empty before release; no schema, binding or player-data-service changes. **M2/M3/M5:** carry these live visuals; canonical URLs, aircraft performance, controls and milestone dates are unchanged.

- **2026-10-21** · **Bright propellers and airborne idle windmilling (preview only).** fpvsim `39c70d4`, branch `codex/nanawing-one-livery`, adds material-only One/Morok/Spectre variants, colour-matched shutter discs on all five propeller aircraft, and cosmetic coast-down into slow windmilling at airborne zero throttle. Grounded idle and pause stop animation; Sukhoi stays a jet. No aircraft geometry, physics, specs, input, sound, services or data sinks changed. Sim thumbnails use versioned URLs; matching www image regeneration is queued in M2 above. **M2/M3/M5:** carry that art with the livery release; no page/redirect or milestone-date change. Production remains unchanged.

Add newest entries at the top: date, repo and commit, what changed, and the milestone affected.

- **2026-10-25** · **Search Console clean-up (owner approved: "yes to both").** Of 332 "not indexed" URLs, nothing needed a noindex: 238 are product pictures from the `/img/master/<id>` proxy (Google never indexes a picture as a page; a noindex would cost Google Images and product results), and the alternates, redirects and noindex entries are by design. Two fixes: three deleted product slugs now 301 to their successors through `slug_alias` (production D1, 25 Oct: `seagull-models-cessna-182-skylane-69` → `seagull-models-cessna-turbo-skylane-182-69`, `seagull-models-savage-shock-cub-35-55cc` → `seagull-shock-cub-102`, `dynam-37-laser-230z-pnp-combo-aj-scheme` → `ta-horizons-laser-z2300-37in`); and the Worker answers the moved guide `/log-viewer/how-to-read-a-blackbox-log/` with a 301 to `/log-viewer/guides/how-to-read-a-blackbox-log/`. The other 404s are unpublished no-maker models or deleted pages with no successor, kept as 404. No page copy changed. Milestone: none.
- **2026-10-24** · **Released: the TBS Chupito page at `/chupito/`, one breadcrumb rhythm across www, and the weekly prints check.** The owner approved ("lets go to production"). narenana-website `master` `ec17463` (a `--no-ff` merge of `feat/chupito-landing`, with master's stats commits merged in first) deployed by Workers Builds as Worker version `92642ae8`; rollback target `9d8706dc` (the stats release of 23 Oct). 20/20 post-deploy checks on www: the page, its canonical and index robots, the H1, the live price line and seller tables from production D1, all 13 prints, the 301 from `/nanawing/chupito-simulator/`, the share card, the sitemap entry, the links from the homepage, the hangar, the Wings product page and the walkthrough, the Wings strip gone, and the page's pictures; the play button sits 517px down on a 1366×768 laptop. The first weekly prints check runs on Sunday 25 Oct from 04:00 UTC. No facts changed. Milestone: M3.
- **2026-10-24** · narenana-website `feat/chupito-landing`: **the Chupito page moves to `/chupito/` before its first release** (owner, 24 Oct: "i am thinking this is going to be top wings. url being narenana.com/chupito. and we might have another 5-10 of these over the months. most popular wings"). A new kind of page beside the one-folder-per-product rule: a **top-wing page** at the wing's own short name, the maker added only when the bare name is ambiguous (`/chupito/`, `/mojito/`, `/t1-ranger/`, `/atomrc-dolphin/`; docs/landing-pages.md S0); no other page may take a wing's name. The Worker answers `/nanawing/chupito-simulator/` (with or without the slash) with a 301 to `/chupito/`; the homepage, the hangar page, the Wings product page, the Wings FPV landing, the log viewer walkthrough page, both sitemaps and the tests point at the new address; the breadcrumb stays Home / Nanawing aircraft / TBS Chupito simulator. URL map updated. Milestone: M3 (the content home gains its first top-wing page); the next candidates are recorded with the catalog's interest scores (HEEWING T1 Ranger, TBS Mojito, Skywalker X8, AtomRC Dolphin Pro).
- **2026-10-24** · narenana-website `feat/chupito-landing` (branch preview only): **one breadcrumb rhythm across www** (owner, 24 Oct: "the breadcrumb is not well placed in vertical space… is this a problem only on this page or site wide?"; it was site-wide). Every breadcrumb now sits 20px under the header and 20px above the content on a laptop, 14px and 14px on a phone: the editorial shell (`site/assets/editorial.css`: the Chupito page, the hangar, the video and methodology pages), the Wings product page, the Wings landings and the classic grid (`catalog/catalog.css`, `catalog/lib/grid-next.mjs`). The Wings pages lose the "Wings / Browse the catalog" strip that stacked a second breadcrumb above each page's own; the full catalog stays one click away from the footer ("Find your next wing") and from each breadcrumb. Visitor-readable: the strip's link text is gone. No URL change. Milestone: M2/M5 (carry the rhythm into the consolidated pages).
- **2026-10-24** · narenana-website `feat/chupito-landing` (branch preview only): **the Chupito page becomes a product page** (owner, 24 Oct: "think Apple product page like iPad", not another scenery backdrop with a floating plane, which the homepage already has). A sticky product nav (the wing's name, Watch · Fly it · Buy · Prints · Replay, a "Fly it free" button); a dark centred hero with the tagline H1, one line, the play button and a "Buy one in India" link, then **the real TBS Chupito** under the words; the videos; a dark band for the sim (the recreation's render, the owner's heading, the eight figures as large tiles, the small print, the play button, then the habits to learn on a real in-sim frame); the three bundles side by side with their live seller tables; the prints, the log viewer, the thanks, the questions and a dark closing band. **Pictures:** the hero (wide and square) and the share card's backdrop were made by Astra, ChatGPT's image model in the owner's Codex app, from Team BlackSheep's own product photographs. **The owner confirmed on 24 Oct that TBS's permission covers their photographs**, which supersedes the "No TBS photographs" line recorded on 15 Oct. The maker is credited and linked under the hero picture, and the card's footer says the picture is made from their photographs. Masters in `assets-src/nanawing/chupito/`; `scripts/build-landing-hero.mjs` now only resizes them, and the card script only prints the words (a narrow column that clears the wing). The composite hero tried earlier the same day (the sim's render pasted over a generated backdrop) was rejected and removed. **Owner rule, all projects:** no production image edits or composites by script or by hand; all image generation through Astra. **Also:** a video card opens one large player in a modal (`YT_LIGHTBOX`); the three practice blocks are one section with the in-sim frame; the spec card's button is the play link. **Ruleset:** `docs/landing-pages.md` and `scripts/landing-audit.mjs` (`npm run landing:audit`, with a headless-Chrome first-screen check at 1366×768 and 390×844) gate every landing page; H5 records the picture rule. This page passes 41/41; the play button ends 525 px down on a laptop and 468 px on a phone. The practice section's heading is "Learn to fly it before your first real throw" (owner, 24 Oct, replacing "Nail its habits before the first real throw"). The middle bundle card is named PNP, the way Indian shops list it (owner, 24 Oct; its anchor is `#buy-pnp`, and its body says TBS's store calls it the Set). **SEO pass and pictures (owner, 24 Oct):** every H2 names the Chupito and the pilot's action in search words (Watch the TBS Chupito fly; Learn to fly the Chupito before your first real throw; Buy a TBS Chupito in India; 3D-print Chupito parts…; Analyse your Chupito flight logs in 3D), the bundles are Chupito Kit / PNP / Crash-A-Lot with FpvGuru's photos (owner has their consent; credited), the 13 prints show their designers' pictures (fetched by `scripts/fetch-print-images.mjs`), the logs section shows our log viewer with the Chupito in it (Astra, from a real screenshot) and describes the AI flight analysis and iNAV support as the log viewer states it (9.x and earlier; iNAV 10.0 RCs are rejected); two FAQs added (bundles; manual and iNAV setup) and links to TBS's manual and iNAV settings. The description now covers fly, buy, print and logs. Linked from the log viewer walkthrough page too; sitemap lastmod 24 Oct. **Weekly prints check:** the Worker checks a slice of the prints each Sunday hour from 04:00 UTC (`src/prints-live.js`, VIDEOS_KV key `landing:prints`) and drops a print whose page or picture is definitely gone, with its ItemList entry; a bot check or timeout never retires one. **Later the same day (owner):** the videos sit in two rows on a laptop (eight videos in a four-column grid; "How to Tune a FPV Flying Wing" by kofikofikofi dropped, the channel's second video); the share card carries the full headline, "The only Chupito simulator on the internet"; the FAQ and closing headings name the Chupito ("Answers before you fly the Chupito", "Get stick time on the Chupito before yours arrives"); the page declares the share card's size and describes Nanawing as a free SoftwareApplication; `npm run landing:audit` scores a ten-point SEO checklist (docs/landing-pages.md) and the page scores 10/10. No facts changed; no URL change. Milestone: M3.
- **2026-10-22** · narenana-website `feat/chupito-landing`: **new page `/nanawing/chupito-simulator/`**, the TBS Chupito’s landing page for "chupito sim" / "chupito simulator" searches (no competing page exists; the bare word is a Spanish shot, so the title leads with "TBS Chupito simulator"). Copy in `content/nanawing/chupito-simulator.json`; the specs, the Team BlackSheep credit and link, and the play link come from `content/_facts/nanawing.json`; built by `scripts/build-nanawing-landing.mjs`, which shares `scripts/nanawing-render.mjs` with the hangar page; its own share card. A full-bleed hero on the sim’s own Chupito + Spectre formation artwork with the owner’s tagline as the H1, “The only Chupito simulator on the internet” (checked 23 Oct: no Chupito model in Velocidrone, Liftoff, RealFlight’s swap pages, Uncrashed, FPV Freerider or Wings-sim, nor on the open web; retire the line if one appears). The page runs watch → fly → buy → replay (owner, 23 Oct); the video groups carry benefit headings (“Learn to launch it”, “Admire the sunset with the Chupito”) after the owner rejected a filler heading: the owner’s three Chupito videos, Team BlackSheep’s two and three more pilots keep sharing (click-to-play, VideoObject data); the buy section is filled per request by the Worker from the catalog (`src/wings-live.js`, cached like the aircraft page’s lap records): the headline price line and, on one card per bundle (Kit, Set, Crash-A-Lot, from Team BlackSheep’s own pages and the Indian listings’ pages, owner 23 Oct), that bundle’s seller table with prices, stock and Buy links; fallback sentences when the catalog has nothing; the log viewer section (iNAV/Betaflight blackbox and EdgeTX CSV, 3D globe, charts; the log stays on the machine); and a curated list of 13 Chupito 3D prints (owner, 23 Oct, for the bare "chupito" term), each a link to the designer’s page on MakerWorld or Thingiverse, verified by reading the pages (Printables and Cults3D sit behind a bot check and are not linked yet); and the owner’s thank-you to Team BlackSheep, linking their site and the Chupito page (owner, 23 Oct). Every block passed the strict brand-voice agent except the owner’s own lines, kept on his word: the spec-card heading “Fly a powerful modern machine” and “one of the most loved FPV wings”. Linked from the homepage (the race card’s aircraft list and the Wings band), the hangar page’s Chupito section, the Wings FPV landing’s practise line and the Wings page `/wings/tbs-chupito/`; the homepage lastmod moves to the release date; listed in both sitemaps and `STATIC_PAGE_LASTMOD`. No facts changed. Milestone: M3 (the content home gains its second generated page).
- **2026-10-24** · Richer anonymous log-viewer telemetry + day-on-day `/stats` (edgetx-log-parser `085b62f`; narenana-website `feat/lv-flight-dash`).
  - **More anonymous flight-detail dims sent to `/api/usage`** (same category as craft/firmware — no coordinates, filename, content, or per-visitor id; owner chose strict privacy, no audience/visitor tracking): `log_duration`, `peak_alt` (AGL), `peak_speed`, `cells` (battery), and `detector` (which debrief findings fired at notice+ severity — the "top issues" signal). `ALLOW` + `usageSummary()` in `usage/lib/worker.mjs` extended; the client fires them from `Dashboard.jsx`.
  - **`/stats` Log Viewer tab** gains day-on-day **Activity** charts (loads/day, flights-analysed, narrations — from the existing `lv_usage` per-day rollup) plus **Flight profile** and **Top issues** panels, modelled on the Nanawing dashboard.
  - **Privacy copy unchanged and still true** (the CSV, GPS and filename never leave; no visitor pseudonym, country or device is captured). This entry records the widened anonymous dimension set per the rule above.

- **2026-10-21** · **Nanawing One civilian race livery (branch preview, not production).** fpvsim `2a5405b` and narenana-website `e3cc30b`, on branches `codex/nanawing-one-livery`, implement fpvsim issue #11 with the owner's selection of concept A. The model keeps its geometry, UVs, axes, propeller pivot and flight handling; the paint uses narenana blue `#087bc1`, orange `#ff8500`, off-white `#f4f8fc` and charcoal `#15191c`, with Nanawing/narenana/01 decals. The glossy wrap uses the existing environment reflection and aircraft-shadow paths, without changing graphics-tier budgets. Re-rendered the Hangar/homepage/leaderboard picture and www's 560/900/1400px aircraft images; the sim's 3 map pages and the FPV-wing and keyboard guides use the new picture too. A versioned GLB and thumbnail avoid stale art without clearing the whole offline cache; www image references use content hashes. The existing Chupito/Spectre homepage hero and Spectre aircraft share card do not show the One, so remain unchanged. Whole-page review also corrected Parkland's stale five-aircraft wording, the keyboard guide's all-controls claim and image alt, and the wing guide's no-fin and nothing-breaks claims. **M2/M3/M5:** carry the new art and corrections together; no actual aircraft count, specs, controls, page URL, redirect or milestone-date change. Production needs separate approval.

- **2026-10-20** · **Released: Darkwing, the sixth aircraft, with the audio overhaul.** The owner approved shipping once every test passed. fpvsim `main` `1fea95f` (merge of `codex/darkwing`) replaces `549cb1f`; GitHub Actions did not start (account billing), so it was deployed by hand with `wrangler pages deploy --branch=main` after the same gates, and CI's sw.js header checks were run by hand (no-cache on both hosts, not edge-cached). Production leaderboard worker `6ba502cf` deployed first (Darkwing's boards, lap floors and rival windows), staging `4cfd429b`; backups `20261020T112537Z` (both D1s, the preview D1, KV, time-travel bookmark, 1,261 R2 traces). www `661c830`: the aircraft page (its section, pictures, counts, FAQ), the facts, the homepage list, credit and podium picker. Pages changed on sim.narenana.com: the homepage (#aircraft), /leaderboard/, the 3 map pages, and the guides how-to-play, fpv-wings, practice-fpv-without-a-drone, fpv-simulator-chromebook, fpv-simulator-no-controller, how-its-built, leaderboard and the guides index (counts, stall and landing figures, the makers' footer). No URL added or removed. Fact rows updated: Nanawing aircraft, Controls and keys. **M5:** carry the six-aircraft content and Anirudh's credit with the homepage and guide moves; no milestone-date change.

- **2026-10-19** · **Released: menu-first play links and Chupito keyboard response.** After flying the revised preview, the owner approved merging and deploying it. fpvsim `main` `549cb1f` merges the approved runtime `246a326` and the approval note `6d8b86c` onto `983bf21`. GitHub Actions run `39217191249` could not start because of its billing/spending limit, so the tested build was deployed directly to Cloudflare Pages (production deployment `a1bfe236`). Both production hosts serve `549cb1f`; their entry and game bundles match the tested build, and the service worker is uncached. Release checks passed: 2,415 unit tests, 87 real-input checks, 58 phone-layout checks and 23 offline/update checks; the controller regression matrix passed on the same runtime. Pitch uses 0.20 s full travel / 25% keyboard expo, roll 0.45 s / 65%, both with 0.08 s release. Public Play links open the Hangar before loading the chosen world. Aircraft rates, flight physics, analog controls and the fleet are unchanged. No page, URL, worker, schema or data-sink change. **M2/M5:** carry the menu-first entry and keep keyboard response separate from aircraft specifications; no milestone-date change.

- **2026-10-19** · **Menu-first play links and revised Chupito keyboard pitch (preview only).** fpvsim `codex/chupito-keyboard-expo` commit `246a326`, with latest `main` `983bf21` merged cleanly. Public `?play`, `?nolanding` and `?map` links open the engine-free Hangar; Launch loads the selected world directly into gameplay. Map/graphics restart and benchmark continuation remain explicit and one-shot. Missing offline maps are refused before loading. The owner found the first Chupito pitch tune too slow: pitch now uses 0.20 s travel / 25% keyboard expo; roll retains 0.45 s / 65%, both with 0.08 s release. Analog input, other aircraft and flight physics unchanged. Controls/entry fact rows and the existing Play URL row updated; no new URL or page copy. Production remains unchanged pending approval. **M2/M5:** preserve the menu-first app entry and keep keyboard response distinct from aircraft flight specifications; no milestone-date change.

- **2026-10-19** · **Chupito keyboard tap response (preview only).** fpvsim `codex/chupito-keyboard-expo` commit `3749164`, based on `main` `5174ae5`. The owner reported abrupt movement from a single key tap. Adds a per-aircraft virtual keyboard stick for pitch and roll, with gentle initial travel and quick centring; holding a key still reaches full authority. Other aircraft, analog inputs, flight physics, rate limits, turn assist and key bindings stay unchanged. Controls fact inventory updated; no page, URL or marketing-copy change. Production requires separate approval. **M2/M5:** keep any future keyboard guidance separate from the aircraft's unchanged flight specifications; no milestone-date change.

- **2026-10-17** · **Controller setup fixes (branch preview only).** fpvsim `controls-overhaul` `a49af6e`, based on main `983bf21`; preview https://controls-overhaul.fpvsim.pages.dev. From a review of the controller setup and issue #8: Reverse on the Yaw stick row with a live direction line; the calibration captures the throttle direction (a gamepad holds its throttle stick up), Next waits for each capture, Save refuses unset or shared axes, putting the launch switch back no longer binds Reset, unplugging pauses the run; plainer wizard wording. Guides changed: how-to-play (Centre and Throttle steps) and fpv-simulator-no-controller (Throttle step), sitemap lastmod. Controls and keys fact row updated. No URL, worker or data change. **M5:** carry the updated calibration steps with the guides; no milestone-date change. Production stays on `983bf21` until approval.

- **2026-10-16** · **Released: homepage artwork follow-ups.** The owner approved the preview below. fpvsim `main` `983bf21` (merge of `2a1e24f`) replaces `5174ae5` through the normal CI pipeline. Live: tablets keep the two-aircraft formation on screen, the homepage share card is `share-home-v4.jpg` with the makers' credit printed at a readable size, the og/twitter alt leads with Nanawing, and CREDITS.md says the backdrop is image-generation art. No URL, worker or data change. Artwork fact row now says live. **M5:** carry `share-home-v4.jpg` and the tablet framing with the homepage move; no milestone-date change.

- **2026-10-16** · **Homepage artwork follow-ups (branch preview only).** fpvsim `fix/hero-formation-followups` commit `2a1e24f`, based on main `5174ae5`; preview https://fix-hero-formation-followups.fpvsim.pages.dev. From the owner's review of the two-aircraft hero: the portrait hero sizes its art to the copy, so tablets keep the formation on screen (768×1024 31% → 89%; 744, 820 and 834 px wide → 100%; desktop and phones unchanged) and 200% text no longer covers the aircraft. The homepage share card moves to `share-home-v4.jpg`, which prints "TBS Chupito: Team BlackSheep · WUDFLY Spectre: WUDFLY" at a readable size (owner: keep the card, bigger credit), with a new og/twitter alt that leads with Nanawing; `share-home-v3.jpg` stays served for posts already shared. CREDITS.md now says the backdrop is image-generation art of the Desert (ChatGPT, 14 Oct) and commits its prompts. Checks: 2,353 unit tests, 22 offline checks, 155 homepage, 87 real-input, 58 phone-layout and 67 board checks; strict brand-voice gate clean. No URL, page-copy, worker or data change. Artwork fact row updated. **M5:** if merged, carry `share-home-v4.jpg` and the tablet framing with the homepage move; no milestone-date change. Production stays on `5174ae5` until approval.

- **2026-10-16** · **Released: two-aircraft homepage artwork.** The owner approved merging and deploying the preview below. fpvsim `main` `5174ae5` replaces `5df7fd3` through the normal production pipeline. Chupito retains its TBS livery; Spectre has no wing lettering in the artwork only. Desktop and phone hero images and homepage sharing use the new formation. Headline, gameplay, flight physics, models and data services are unchanged. Pre-release checks passed: 2,350 unit tests, 22 offline/update checks, 87 real-input checks and 58 phone-layout checks, plus the whole-page brand review. Post-deploy verification: both production hosts report `5174ae5`, all 11 new image files match the approved sources, the game bundle answers 200 and the service worker is uncached; live desktop and phone views have no overflow or page errors. No database migration or worker deployment. **M5:** carry this approved artwork to the consolidated homepage; no URL or milestone-date change.

- **2026-10-16** · **Two-aircraft homepage artwork (branch preview only).** fpvsim `codex/two-aircraft-hero` commit `5174ae5`, based on main `5df7fd3`. The owner requested the Chupito with livery and the Spectre without wing text, rendered with matching sunlight, shadows and scenery. Replaces the single-Spectre hero with new desktop and phone compositions and a cache-busted homepage share card. Portrait layouts reserve a clear aircraft area below the CTA and above the map cards; the pack-specific 2S corner label is removed because the art now also shows the 6S Chupito. Headline, aircraft selection and flight behaviour stay unchanged. No manufacturer photographs. The homepage retains Team BlackSheep and WUDFLY credits and links. URL map and artwork fact row updated; no new URL or milestone-date change. **M5:** carry the approved art with the homepage move. Production remains unchanged until approval.

- **2026-10-15** · **Released: the TBS Chupito becomes the fifth aircraft.** fpvsim `main` 7035add (CI deploy), leaderboard worker e3948a05 (deployed first; backups 20261015T151135Z; rollback: client first, then worker ff3b5219), narenana-website master merge of `copy-full-pass`. It shipped together with the copy pass below.
  - **Permission:** Team BlackSheep's written permission, 15 Oct 2026 (ticket TBS-S261014-D3E0). The Chupito may be shown with its name and product livery if it is presented accurately and never as official or endorsed. Every surface that shows it credits Team BlackSheep and links https://www.team-blacksheep.com/products/prod:tbs_chupito_kit. No TBS photographs. *(Superseded 24 Oct 2026: the owner confirmed the permission covers TBS’s photographs; see the Change log.)*
  - **Owner decisions:** the pack is 6S 1800 mAh · 30 A (was 1500); Estate Run opens to the Chupito alongside the WUDFLY Spectre; the Chupito is last in the fleet order.
  - **Sim:** the Hangar shows 5 tiles in one row; the homepage gets a fifth aircraft card; `/leaderboard/` gets a chip and a picture; the map pages, the guides and the in-game credits all carry the Team BlackSheep link. Search snippets (title, meta, og, twitter, JSON-LD) never name it without the credit.
  - **Leaderboard worker:** `chupito` joins `AIRCRAFT`, with rival playback windows (Windmill 87–163 s, River 167–313 s) and an Estate Run lap floor of 57 s. It deploys to production BEFORE the client.
  - **www:** `/nanawing/aircraft/` gets a Chupito section, a spec row and a FAQ; the homepage aircraft list and the board picker gain it, with a credit line.
  - **Facts that change:** 5 aircraft; the Chupito has the quickest roll (360°/s), so the Spectre's line becomes "slowest, the only one with yaw"; the highest stall is the Chupito's 35 km/h, so the stall range is 24–35 km/h; 22 boards (5 each on Windmill, River, Tunnel and Pyramid Run, 2 on Estate Run).
  - **Fact inventory rows:** Nanawing aircraft, Race courses, Controls. **URL map:** no new pages.
  - **Milestones:** none moved.
- **2026-10-15** · **Released with the TBS Chupito: the whole-page copy pass** (fpvsim `main` 7035add; narenana-website master merge of `copy-full-pass`).
  The owner found "Where the numbers come from" (test bot, bench, 1 g lift limit) live on `/nanawing/aircraft/` and said it should not exist. Every Nanawing surface was reviewed as a WHOLE page against the brand voice guide, which gains a whole-page review rule and a search-phrase note.
  - **www:** `/nanawing/aircraft/` loses the method section and the measurement notes; new title "Pick your wing and fly it free", new hero and section copy, and a new share card (`spectre-share-v2.jpg`). The homepage's Nanawing copy is rewritten benefit-first; Desert and Parkland stay marked Beta. CLAUDE.md gains the copy rule.
  - **fpvsim:** homepage, `/leaderboard/`, the 3 map pages and their share images, the 9 guides, the 404 and radio bridge, and the Hangar/HUD text. A new share card, `share-home-v2.jpg` (`tools/makeShareHome.mjs`), drops the banned triad; `/og.jpg` and `share-home.jpg` serve the same civilian card. Guide titles changed (URLs unchanged): "How to fly Nanawing", "FPV simulator with no controller: fly it on your keyboard", "Leaderboards: race other pilots for the fastest lap", "Fly an FPV simulator on your Chromebook".
  - **Facts:** no number changed. The STALL warning speeds moved from the www aircraft page to the guides (One 27, Sukhoi 39 km/h). Offline is now worded "after one full session online". Fact inventory rows: Nanawing aircraft, Claims.
  - **Milestones:** none moved. M5's moved pages inherit this copy.

- **2026-10-14** · **Released: the new Nanawing homepage, benefit-first copy, and phones on www.**
  - **fpvsim `main` 7e64c0c** (merge of `copy-voice`). It is on Pages production as deployment 2e20f571, and both hosts serve build `7e64c0c`.
    - **Hero:** Astra key art of the WUDFLY Spectre over the Desert. The flyby picture and the hero review card are gone; the review band's Watch link now opens the player.
    - **`#aircraft` ("Pick your wing"):** the 4 released wings.
    - **`#racing` ("Race other pilots for the fastest lap"):** the static line "Compete with 240+ pilots on 5 courses.", the top pilots on Windmill, River and Tunnel Run with no lap times, and a big CTA to the full leaderboards. The hero's top-3 strip is gone.
    - **The detailed board** (course tabs, podium, your standing, times to beat) moves to `sim.narenana.com/leaderboard/`. The URL is unchanged, so no URL map row changes.
    - **Share card:** a new one, `/shots/landing/share-home.jpg`, replaces the camouflage `og.jpg` on the landing and `/leaderboard/` (NOTHING MILITARY).
    - **Copy:** every visitor string on the landing, the map pages, `/leaderboard/` and the guides hub is rewritten benefit-first. It is gated by the brand-voice QA agent in strict mode against the guide's new first rule.
  - **Fact inventory:** these copies changed wording but not facts: the landing title, meta, og and Twitter text, the map page titles and descriptions, the course blurbs (`courses.ts` / `desertCourses.json` / `parklandCourses.json`) and the aircraft lines.
  - **Claim corrections:** Tunnel Run goes low across the factory yard (it does not go round it), and a crash does not end a race.
  - **narenana-website master ca50ecc:** Nanawing flies on phones (see §7 touch claims, now fixed), and `.claude/brand-voice-guidelines.md` gains "The first rule: write about the pilot, not the product", with the owner's examples.
  - **Milestones:** M2 touch claims are closed. No milestone date moves.
- **2026-10-14** · **Restored: the public Nanawing stats dashboard redirects to www again.** fpvsim `main` 23232a5 (merge of `redirect-stats-dashboard` 8356d56), production stats Worker `fpvsim-stats` version `0d34451a` (rollback target `a15b740b`; backups 20261014T063312Z). `https://fpvsim-stats.narenana.workers.dev/` (and `/index.html`) answers 302 to `https://www.narenana.com/stats/nanawing`, keeping `?sim=`; every beacon and API route is unchanged. 8356d56 had been deployed by hand on 13 Oct (`6c2d5ffe`, 15:32 UTC) from an unmerged branch, and the Parkland release's stats deploy from `main` (`a15b740b`, 19:27 UTC) brought the old public page back for about 11 hours. Not an indexable page, so no URL map row. No milestone moves.
- **2026-10-14** · **Released: Parkland, Estate Run and Real FPV.** In the §7 order, each with the owner's OK: the production leaderboard worker with `parkland-estate-run` (Spectre only), then fpvsim main 244670f (branch `parkland` 794c959), then narenana-website `master` from `nanawing-parkland` (rebased onto `master` 6dbef0b; merge commit `f7d7906` on `master`, Worker version `83dc43a6`, deployed by Workers Builds 13 Oct 19:38 UTC; rollback target `78a46f3a`). Everything the 13 and 14 Oct entries below call pending is live now. Verified on production after the merge (read-only): the homepage shows "3 maps, 5 race courses", the Parkland band and the Estate Run podium option (choosing it locks the aircraft to the WUDFLY Spectre and shows the Spectre-only note; Windmill Run re-enables all four); the Desert band reads "MAP / DESERT · BETA" and "Also in Nanawing"; `/nanawing/aircraft/` returns `x-aircraft-cache: HIT` (no degraded board) with one Estate Run row; the sitemap lastmod is 2026-10-13 on `/` and `/nanawing/aircraft/`; the Parkland image is immutable-cached; `scripts/release-public-smoke.mjs` 9/9. What changed on www with this merge:
  - `site/sitemap.xml` and `STATIC_PAGE_LASTMOD` (`catalog/lib/worker.mjs`): lastmod **2026-10-13** (the UTC date of the release: it shipped just after midnight IST on 14 Oct, and the sitemap checks reject a date later than today in UTC) on `/` and `/nanawing/aircraft/`.
  - `content/_facts/nanawing.json`: the source is fpvsim main 244670f (2026-10-14, files + `parklandCourses.json`); the `pending` block is gone and Estate Run is described as released.
  - `src/nanawing-dashboard.js` (internal `/stats/nanawing`): re-vendored from fpvsim `stats-worker/src/dashboard.js` at 794c959, so the board and maps panels name Estate Run and Parkland (were raw ids); the embed mode, back link and API base are kept.
  - Plan: §7's Parkland checklist items 1, 2, 3, 5 and 6 are done; 4 (nanawing2's "two maps") and 7 (owner decisions) stay open. The URL map's `/maps/parkland/` row and the Fact inventory rows (maps, courses, RX range, controls, claims, sitemaps) now read "since 14 Oct". No milestone moves.
- **2026-10-14** · **Released 14 Oct with Parkland (fpvsim main 244670f; written pending release): the Desert page is no longer "the new map".** fpvsim `794c959` on `parkland` (local; live with the Parkland release, when Parkland becomes the newest map). `sim.narenana.com/maps/desert/`: title "Desert — fly an FPV wing through a mountain in Nanawing, the free FPV wing simulator" (was "Desert — the new map in Nanawing, …"), eyebrow "The desert map in Nanawing", share/og/twitter copy without "new", share creatives' badge "Mesas & pyramids" (og/square/story re-rendered). URL unchanged; the URL map row is unchanged; if a www copy of the Desert page is written before M5 it takes the new title. No milestone moves.

- **2026-10-13** · **Released 14 Oct with Parkland (fpvsim main 244670f; written pending release): Parkland, review fixes.** fpvsim `695c843` on `parkland` (local, not pushed or deployed; live with the Parkland release, not before). What visitors will read:
  - **Phones (Claims row):** the landing's touch note and every map page's phone note (`tools/buildMapPages.mjs`, so `/maps/island/`, `/maps/desert/` and `/maps/parkland/`) said "touch controls aren't here yet". They now say a phone flies with the on-screen twin sticks, held sideways, and a computer with a keyboard, gamepad or RC radio. The www copies in §7 are unchanged.
  - **Cameras (Controls row; the fact is unchanged, one copy was wrong):** the no-controller guide counted the presses from FPV. The sim starts in chase: the first C gives FPV, the second Real FPV, the third chase again. That is what the guide now says, the same as the Chromebook and practice guides.
  - **`/maps/parkland/` only (no other copy states these):** the lake's island is in its broad **east** lobe (it said west; the OSD compass and the page's own north-up map put it east). The launch meadow has no barn, wall, hay or flock within about 170 m; the park's bandstand stands about 115 m out (the page said no building at all).
  - Not visitor copy: the leaderboard worker's release runbook (`leaderboard-worker/README.md`, 2a) now backs up the KV values as well as the key list, and mirrors the R2 race traces with the private poller before the worker deploys (the CLAUDE.md backup rule).
  - No milestone moves.

- **2026-10-13** · **Released 14 Oct (fpvsim main 244670f; written pending release): Parkland.** fpvsim branch `parkland` at `d73bd93` (on the preview parkland.fpvsim.pages.dev only; production still runs `main` without it), plus `8366b3f` (leaderboard: Estate Run boards, Spectre only) and `946f467` (copy + `/maps/parkland/`), both local on `parkland`, not pushed or deployed; and narenana-website branch `nanawing-parkland` at `50eb663` (content) + the plan commits after it (local, not pushed). **These pages go live with the Parkland production release, not before** (order in §7, "At the Parkland release"). What visitors will see:
  - **A third map, Parkland (beta):** giant oaks and character trees with fork windows to fly through; an estate with barns, granaries, cruck frames, a colonnade, a walled garden, windmills, folly towers, sheep in the paddocks and hay; a serpentine lake with an island and an estate bridge; a stream with footbridges; dense forest all round the park.
  - **A shorter radio range on Parkland:** 720 m from home, so you fly in the designed park. Past it the failsafe brings the wing home, climbing first if it latched below 60 m (fpvsim `src/world/parkland/flightArea.ts`).
  - **Its first race, Estate Run** (`parkland-estate-run`): 14 light-frame air gates plus the green START arch on the launch meadow, **2.8 km** (the Hangar's lapKm, from the gates; earlier notes said ~2.9), through tree fork windows, cruck bays, the colonnade, the Dutch barn's drive-through and the estate bridge's arch. It finishes at the last (red) frame. The sim counts **15 gates** (the arch is gate 1: the Hangar's "2.8 km · 15 gates", the HUD's "GATE n/15", the map page). Medals: Author 2:04, Gold 2:19, Silver 2:41, Bronze 3:12. **WUDFLY Spectre only** for now: the course's aircraft allow-list. The game enforces it, and on the branches so do the leaderboard worker, the Hangar's board and the www homepage board. No ghosts or race traces.
  - **Real FPV,** new to production with this release: a third camera (C cycles chase → FPV → Real FPV), a fixed 140° goggle lens in a 4:3 frame, with fisheye, motion blur near full throttle and prop-wash shake on the high and ultra tiers (a plain 140° view on lite and on Intel/low-GPU machines). The in-game key row reads "chase / FPV / Real FPV". The touch-stick fix (fpvsim `4e3e72a`) is not part of this release: it has been live on `main` since 10 Oct, and `parkland` carries it.
  - **Counts:** 3 maps, 5 race courses.
  - **Website (`nanawing-parkland` `50eb663`):**
    - homepage: the strip, the JSON-LD description, the learn card (Real FPV), the race card;
    - a new Parkland band leads the map bands, with an image rendered from the game on 13 Oct (`site/assets/nanawing-parkland*.webp`). The Desert band is no longer "new";
    - the podium's course `<select>` gains Estate Run with `data-aircraft="spectre"`. `site/assets/leaderboard.js` disables the other aircraft for it and says "WUDFLY Spectre only";
    - `/nanawing/aircraft/`: the Estate Run record row only in the Spectre's section (generator + `src/aircraft-records.js`, which no longer reads boards an aircraft can't race), the FAQ "Can every aircraft race every course?" answered for Estate Run, and one Spectre line;
    - `content/_facts/nanawing.json`: Estate Run with `aircraft: ["spectre"]`;
    - sitemap and `STATIC_PAGE_LASTMOD` dated 13 Oct; set them to the release day when merging (done: 2026-10-13, the release's UTC date).
  - **fpvsim (the same release, other sessions' work on `parkland`):**
    - `946f467`: a new map page, `sim.narenana.com/maps/parkland/`, titled "Parkland — fly an FPV wing through the trees in Nanawing, the free FPV wing simulator" (generated by `tools/buildMapPages.mjs`; canonical and og URLs on sim.narenana.com; in the sim sitemap). It is built in fpvsim, because it was written before M3; see the URL map. Also the landing, the guides index, 7 guides and every guide footer, the Island and Desert map pages (nav, "also in", counts), README, the Hangar's Parkland `about` text, Estate Run's `blurb`, the in-game key row, and the sim sitemap (lastmod 13 Oct on every changed page);
    - `8366b3f`: the leaderboard page ("five race courses across three maps"; Estate Run opens on the Spectre board), the worker's server-side allow-list (not deployed anywhere yet), and the stats dashboard's Parkland and Estate Run names.
  - **Not changed:** the homepage title and share tags, the family header and footer, the Giz review page ("the gate courses" stays true).
  - Plan: §3 and the URL map gain `/maps/parkland/` (M5). Fact inventory: the maps, courses, controls and sitemaps rows, plus a new radio-range row (Parkland 720 m; the Island and the Desert about 2 km). M3's fpvsim `product.json` sources gain `parklandCourses.json` and the allow-list. §7 gets the release checklist, with a pending Nanawing 2 item (its landing names two maps) and the owner decisions the fpvsim session found (Parkland's Hangar art, the Desert page's "new map" title). No milestone dates move.
  - Also found, not Parkland: three www copies and fpvsim's map pages still say Nanawing is for computers only, though touch has been live since 9 Oct (§7).
- **2026-10-13** · Wings catalog review, owner decisions applied to the production database (data, no page templates changed; §6 URL map unchanged since `/wings/…` stays generic). **29 product-page addresses renamed** to the brand–model–size form, each old address 301-redirecting through `slug_alias`: 10 Volantex (`volantex-phoenix-2000-v2` and so on), 8 TA Horizons (`ta-horizons-mighty-edge-33in` pattern), 3 Vortex-RC, 2 RC Factory, 2 FMS, 2 Aeromodellingtutor, `heewing-hunter-j20`, `wltoys-f959s-sky-king`, and `hangar-9-cessna-turbo-skylane-182-69` → `seagull-models-cessna-turbo-skylane-182-69` (rebranded Seagull Models). **Brand spellings standardised:** Dancing Wings Hobby, CARF-Models, Pilot-RC, SKYWING, FlyingMachines, Aeromodellingtutor. **Unpublished** under the maker policy: Havoc Raptor F22, Havoc Trainer 60 Nitro. **Merged** by curator directive (undoable): Nieuport 28, iSport, Space Walker II, Excite-1 pairs. Eight price-jump holds accepted (sellers back at the stored price), two fpvguru TBS Chupito listings confirmed removed, a Hangar 9 Spacewalker draft page created. The sitemap follows the database. Affects no milestone.
- **2026-10-12** · narenana-website `4b1cdb0`: the price verifier now reads Shopify's ProductGroup schema, so multi-variant listings (six at aeromodellingtutor, held since 2 Sep as "page no longer shows a price") publish their price again. Fact row "Wings prices, stock, sellers": unchanged source, restored coverage.
- **2026-10-12** · Anonymous flight-attribute usage counters (edgetx-log-parser client + narenana-website `feat/usage-flight-attrs`, `usage/lib/worker.mjs`; touches the M3 log-viewer privacy-copy item in §7).
  - **What the browser now sends to `/api/usage`, on top of the existing format / gps-presence / outcome / narration counts:** firmware family (`fw_family`: betaflight · inav · emuflight — blackbox logs only), airframe type (`craft`: quad · wing · unknown — best-effort from firmware, board target and flight dynamics), and a finer flight outcome (`debrief_shown` gains `critical` = crash-grade: in-air power or link loss). Each is one low-cardinality allowlisted bucket; the `ALLOW` map and `usageSummary()` in `usage/lib/worker.mjs` were extended to match.
  - **Still never sent:** GPS coordinates, filename, or any log content. The craft classifier reads altitude only relative to the flight's own minimum and uses speed/attitude magnitudes — no position.
  - **Privacy copy:** on-page claims ("the CSV … never leaves your computer", "nothing uploaded") stay accurate and are unchanged; the §7 item above now also covers naming these dims when that copy is rewritten.
  - **Deploy:** owner approved on 2026-10-12; server shipped by fast-forwarding `master` (Workers Builds), client via the log-viewer Pages build.

- **2026-10-12** · narenana-website `d0885ef`, released as `f974d2f` (deployed): Wings product pages laid out for phones. One summary panel (image, headline price, "Buy at <seller> ↗", "Compare N sellers ↓", specs); "Where to buy", "Watch it fly" and "Similar models" are labelled sections with a one-line summary each; on phones the seller table becomes cards and the videos and similar models scroll sideways. Wording: "Buy ↗" only on in-stock listings ("View ↗" otherwise); row dates read "checked 28 Sep 2026". No facts, prices, titles, URLs or structured data changed. Milestone: none.
- **2026-10-08** · Owner approved merging and deploying the aircraft-page revision (narenana-website `a9bc680` plus plan commits, branch `codex/spectre-aircraft-copy`; M3).
  - **Release scope:** the whole-hangar/free-practice copy, Spectre-first aircraft ordering and share card, and aircraft requests through existing Instagram/LinkedIn profiles. No game, data-path, binding or schema changes; no migration is needed.
  - **Preflight:** nine aircraft regressions, 22 non-HTTP SEO regressions, the 88-file asset-version gate and the Worker deploy dry run passed. The pre-release website source, live aircraft HTML/card and active Worker version were saved in ignored local backups. Production baseline: website `c2a3f64`, Worker version `814b3eff-6747-45dc-b120-93f05c775f91`.
  - **Delivery:** owner-authorized release merge to website `master`, followed by Workers Builds and live page/card verification. Canonical URLs, aircraft facts and milestone scope are unchanged.

- **2026-10-08** · Aircraft copy revised to the owner's whole-hangar brief (narenana-website `a9bc680`, branch `codex/spectre-aircraft-copy`; M3 content polish, not deployed).
  - **Positioning:** “Fly more aircraft. Build your skills for free.” The page now introduces lifelike aircraft from a trainer to WUDFLY's 3D-printed wing, explains the enjoyment and practice value of their different handling, and connects simulator practice to confidence at the RC field. It does not promise complete training or manufacturer-validated handling.
  - **Details:** each aircraft describes what to explore and practise. A new practice section and field-readiness FAQ support that message. Spectre remains first; measured specs, model/photo credits and record slots are unchanged.
  - **Sharing:** still Spectre-specific, now “Fly the WUDFLY Spectre free in Nanawing”, with updated description and card. This supersedes the closer-flying headline/campaign in `7d91b95` below.
  - **Requests:** bottom `#request-aircraft` section invites suggestions using the same Instagram and LinkedIn profile URLs as the homepage contact section; no form, data sink or promised addition.
  - **Validation / URL map:** nine file-only aircraft tests and asset-version checks pass; desktop and 390px mobile layouts checked. Canonical page and social-image paths are unchanged, with no redirects, other-page copy propagation or milestone changes required.

- **2026-10-08** · Spectre-first aircraft-page copy (narenana-website `7d91b95`, branch `codex/spectre-aircraft-copy`; M3 content polish, not deployed).
  - **Headline:** “Fly a little closer. Meet the WUDFLY Spectre.” Experience-led descriptions for all four aircraft; hero and final actions launch the Spectre directly.
  - **Order:** Spectre, Nanawing One, Morok, Sukhoi in the lineup, comparison table, aircraft sections and structured ItemList. Shared facts, measured specifications, credits, WUDFLY photos/videos and live-record slots are unchanged.
  - **Sharing:** Spectre-specific Open Graph/Twitter title, description and alt text, plus a dedicated 1200×630 `/nanawing/aircraft/spectre-share-v1.jpg`. The existing Share menu consumes this metadata. Search copy is also Spectre-led.
  - **Validation:** seven new file-only aircraft regressions and 22 existing non-HTTP SEO tests pass; repeated generation is byte-identical; asset-version check passes. Static local preview checked at desktop, 390px and 768px widths without production data services.
  - **URL map / scope:** canonical page remains `/nanawing/aircraft/`; no page moves, redirects or milestone changes. Other products and landing pages need no copy propagation because aircraft facts did not change.

- **2026-10-08** · New page: `www.narenana.com/nanawing/aircraft/`, the first M3 content page (website `feat/nanawing-aircraft-page`).
  - **Content:** four sections with full-resolution renders from the sim's own models, measured specs, live lap records per course, and model credits (two CC BY 4.0 models).
  - **WUDFLY Spectre section:** WUDFLY, links to wudfly.com and the store, and three of WUDFLY's Spectre videos.
  - **Extras:** a visible FAQ with FAQPage markup, and a sitemap entry.
  - **Old guide:** fpvsim `feat/aircraft-page-move` makes `sim.narenana.com/guides/aircraft` forward to the new page and repoints its 19 links.
  - **Mobile:** checked at 360, 390, 768 and 1366px; the 768px header overflow is fixed site-wide.

- **2026-10-08** · fpvsim's Spectre release is live (`11a48ae`, deployed 04:33 UTC). For visitors:
  - **A fourth aircraft, the WUDFLY Spectre**, with yaw on a controller's rudder stick and an 8-step calibration.
  - **New published stall speeds** for the other three wings.
  - **A civilian Desert:** the army base is now a manufacturing plant, and nothing military remains.
  - **A new Desert hero on the sim's landing.**
  - **Website follow-up** (`fix/spectre-desert-home`): the homepage racing card and leaderboard dropdown add the WUDFLY Spectre, and the Desert line says "a manufacturing plant".
  - **Still open:** the sim's in-game name "Spectre" and its leaderboard page's "Spectre · WUDFLY" against the owner's "WUDFLY Spectre" (§7).
  - Nanawing 2 and the log viewer don't mention the aircraft or the army base, so no change is needed there.

- **2026-10-07, 22:50 IST** · Nanawing 2's M2 is live.
  - PR #64 (`release/2026-10-07`) merged at 17:10 UTC as `7195988` and promoted as build `04d4c81e`.
  - Checked on the live landing and guide.
  - M2 is now live on all three sites; the log viewer items remain with the log viewer session.

- **2026-10-07** · Owner decisions and Nanawing 2 status:
  - The new aircraft is named **"WUDFLY Spectre"** everywhere, like the Sukhoi (see §7, Names).
  - Nanawing 2: the Nanawing 2 session folded PR #60 into its consolidated release, PR #64 (`release/2026-10-07`). Nanawing 2's M2 ships when that merges.
  - The other session's `plan-spectre-release` notes (below) are merged into this plan; the conflict with the 6 Oct M2 entries was resolved by keeping both.
- **2026-10-06** · **Pending release, date not set.** fpvsim `spectre-release` a725ad8 (not on `main`), with its guide pages on `chase-camera` 831e283 and the chase framing not yet committed. What visitors will see:
  - Aircraft 3 → 4: the **WUDFLY Spectre**, a 0.60 m, 215 g twin-motor wing, in its original white skin and lettering on an improved model (smoother shading, lettering that shimmers far less, about 30% fewer triangles). The Hangar credits "Aircraft by WUDFLY ↗", linked to WUDFLY's website `https://wudfly.com/`, and a second link, "Buy the SPECTRE ↗", goes to the Spectre's store page `https://wudfly.com/store/spectre` (fpvsim 6d66ff9). The aircraft guide and CREDITS.md carry the same two links.
  - Its simulator specs: 100 km/h top, 25 km/h stall, 344°/s roll, 8.9 m/s climb. The three other wings fly as before, but their published stall speeds become 24 / 28 / 34 km/h (were 27 / 32 / 39, which are now their stall-warning speeds): stall is now the level-flight lift limit.
  - Yaw on the Spectre only, by differential thrust, on a controller's yaw (rudder) stick. A standard gamepad uses its left stick pushed sideways. No yaw key and no touch yaw.
  - The calibration wizard has 8 steps, with an optional Yaw step (was 7).
  - The chase camera frames every aircraft at the same size: the wingspan covers 30% of a 16:9 screen's width. Before, one fixed distance made the Spectre the smallest on screen.
  - fpvsim's landing, guides, map pages and leaderboard page say four aircraft; the guides also cover yaw and the 8-step calibration (on `chase-camera`; at a725ad8 they still say 7 steps and that yaw isn't modelled).

  Fact inventory: aircraft and controls rows. The www copies to change in the same release are in [§7](#7-live-inconsistencies-to-fix-m2). No milestone moves; if this ships before M3, fpvsim's `product.json` starts with four aircraft.
- **2026-10-06, 17:30 IST** · Schedule revised: M2 finished early, so the later milestones move one week earlier.
  - M3 Fri 16 Oct (was Wed 21 Oct)
  - M4 Tue 20 Oct (was Tue 27 Oct)
  - M5 Wed 4 Nov (was Wed 11 Nov)
  - M6 Tue 10 Nov (was Tue 17 Nov)
  - Checkpoints 3 Nov, 23 Nov, 7 Dec. The verdict stays Mon 8 Feb 2027.
  - 11–17 Nov is buffer; the 17 Nov deadline is unchanged.
- **2026-10-06** · M2 deployed to the website (`2f12b44`) and fpvsim (`0de8fe7`), both checked live.
  - nanawing2 PR #60 was merged with its own 5 Oct release (`ceba5ab`) and is in its release pipeline.
  - Owner decision: keep the "coming" messaging for touch controls in Nanawing 2; the in-game text is unchanged.

- **2026-10-06** · M2 branches, not deployed yet:
  - **fpvsim** `feat/m2-content-fixes` (11a4dae..6920ede):
    - current family header and footer;
    - `/guides/the-island` merged into `/maps/island/` with a 301;
    - "Sukhoi S-70 Okhotnik" in full;
    - Island facts corrected (two lakes, two rail loops), in the game too;
    - measured climb rates in the aircraft guide;
    - Desert labelled beta;
    - two service-worker fixes;
    - sitemap dates.
  - **nanawing2** `codex/m2-content-fixes` (e18adca):
    - family header and footer;
    - 8 aircraft everywhere, with the guide listing all 8;
    - Nanawing described with two maps;
    - "keyboard, gamepad or USB RC radio";
    - the private GitHub link replaced with "Get in touch";
    - footer padding;
    - sitemap dates.
  - **website** `feat/m2-content-fixes`:
    - "See all 8 aircraft";
    - the Nanawing 2 controls chip;
    - "Sukhoi S-70 Okhotnik" in the race card and leaderboard;
    - homepage lastmod;
    - stale notes fixed.
- **2026-10-06** · Owner decision: keep FAQPage structured data on every page with a visible FAQ. The log viewer's ban is retired (M2 item ticked; the generator emits it from M3).
- **2026-10-06** · narenana-website: plan written. Decisions locked: folders `/nanawing/`, `/nanawing2/`; the homepage stays Nanawing's front door. The "update this plan" rule was added to all four repos. M1 done.
