# Website monitoring and preview checks

## Release status on 2 January 2027

The website has its own production Sentry project. It received reports from the Nanawing 2 homepage and gallery before [the homepage button shipped](https://github.com/narenana/narenana-website/pull/12). An empty feed alone cannot establish availability.

| Surface | Destination | When |
| --- | --- | --- |
| Canonical website | [narenana-website](https://narenanacom.sentry.io/issues/?project=4512686238203904&environment=production) | Full Worker on `https://www.narenana.com` after release |
| Website review | [preview-staging](https://narenanacom.sentry.io/issues/?project=4512686100643840&environment=staging&query=app%3Anarenana-website) | Dedicated Pages reviews and verified website staging hosts |
| Nanawing 2 simulator and embedded player | Nanawing 2 in production, shared staging in previews | Owned by the simulator repo. This repo owns the outer gallery page. |
| Log Viewer | RC Log Viewer in production, shared staging in previews | Owned by the viewer repo, including the proxied app at `/log-viewer/` |
| Local, unknown or automated requests | Off | No fallback to production |

The apex redirects to www. The dedicated `narenana-www-preview.pages.dev` project is exclusively for review, including its root and one deployment or branch label. Also accepted over standard HTTPS are `latest.narenana.com`, `narenana-website.narenana.workers.dev`, and its single-label or hyphenated Worker preview aliases. The latest router may pass through the original latest browser origin to a verified website Worker. No equivalent exception exists on www.

Sentry's Allowed Domains settings mirror these hosts. The Worker also validates the origin itself because it relays reports server-side. Never select a project from a form, header, query parameter, browser setting or inherited simulator binding. Do not add arbitrary Pages or Workers wildcards.

## Investigating errors

Filter staging with `app:narenana-website`, then `preview:<hostname>`, `page:gallery` or `source:worker`. Other apps use `nanawing1`, `nanawing2`, `last-call`, `konkan-knuckles` and `rc-log-viewer`. Releases use `narenana-website-staging@<revision>` or `narenana-website@<version>`. Production uses Cloudflare version metadata. The Pages package stamps a clean 12-character Git revision.

- The listener covers the homepage, aircraft directory, Chupito, Nanawing 2, gallery, video pages, Wings catalog, methodology and the 404 document. Add new public routes in [the Worker](../src/website-reports.mjs) and test that the page contains a charset before its first script.
- Browser failures use same-origin `POST /_errors`. Cached Nanawing 2 pages can still use `/nanawing2/errors`. Only fixed page and error codes are accepted. Worker reports cover throws and 5xx responses on monitored routes, assets, public images and the video feed.
- No dashboard, admin, private API or proxied viewer instrumentation. No raw exceptions, URLs, cookies, form contents, pilot identifiers, replays or tracing. One document sends at most six distinct codes. Each Worker isolate suppresses duplicates for a minute with separate limits of ten staging and twenty production signatures.
- The browser can use `redirect: 'error'`. Cloudflare server fetch requires `redirect: 'manual'`. Treat redirects as failed deliveries and never forward a project key.

## Nanawing 2 asset recovery

The January 2 review found three gallery failures within 2 ms and three homepage failures within 17 ms on December 30 UTC. The original reports lack filenames and navigation data. They could reflect interrupted navigation. They do not identify a broken file or a particular visitor.

Both pages install [the recovery script](../scripts/redesign/nanawing2-recovery.mjs) before local assets load. It works independently of monitoring. It waits 180 ms for navigation and retries known versioned local scripts, stylesheets and images once with the same version and `retry=1`. Styles retain their ordering. If the gallery controller cannot load, **Try again** reloads the page. Pending retries resume on reconnect. A hidden tab pauses retries and the iframe deadline.

Filter for `page:nanawing2` or `page:gallery`. The Worker accepts up to 128 bytes and validates [asset labels](../src/website-assets.mjs) and fixed codes. No URL, query string or arbitrary filename is sent.

| Signal | Meaning |
| --- | --- |
| `retry:failed` | The named asset still failed after one retry. Successful retries send no browser error. Worker 5xx reports remain independent. |
| `retry:skipped` | A preload hint, unknown file or request outside the retry rules failed. Preloads are informational as the browser can still fetch the actual resource. |
| `phase:visible` or `phase:hidden` | The page state at the observed error. Switching tabs alone never counts as leaving. |
| `phase:leaving` and `retry:interrupted` | Page exit coincided with pending failures. One informational event records the first file. Delivery during exit is best effort. Back/forward cache restores resume pending recovery. |

After editing the retry code, labels or shared modules, run `node scripts/redesign/build-nanawing2-page.mjs` then `npm run assets:version`. The generator bundles the two shared modules so the browser can retry without reusing a failed dependency.

Run `node scripts/nanawing2-recovery.browser.mjs` with Chrome and Playwright. You can set `PLAYWRIGHT_MODULE` to the absolute `node_modules/playwright` directory in the simulator checkout. Tests simulate interrupted requests with a local frame fixture. Verify the real player separately.

## Verify a change

1. Run `npm ci`, `npm run test:sentry`, `npm run assets:check` and `npx wrangler deploy --dry-run`. The workerd test intercepts outbound traffic and deliberately returns a 302. The warning is expected. Never send synthetic errors to the production project.
2. Commit reviewed inputs on a feature branch. Run `npm run preview:build -- --snapshot-public`. This copies public product images and a video feed snapshot so the review does not fetch them from www at runtime. Omit the flag for offline packaging only.
3. Use only the printed directory for an authorized branch preview on the existing `narenana-www-preview` Pages project. Run the pinned Wrangler binary from a separate empty directory outside the repository with an explicit non-production branch. Never use the live Wrangler configuration for a review. Never upload the repository, dashboard or a D1 snapshot.
4. Confirm noindex, `GET /_errors` returning 405 and rejection of unknown codes. For an intentional staging receipt only, POST `{"page":"home","kind":"delivery-check"}` on the same preview origin without credentials. Verify the labelled issue, host, app and revision in Sentry. A 204 only confirms local acceptance. This check is rejected in production.
5. Test the gallery on the Pages preview or latest router. The default iframe targets the Nanawing 2 staging branch. For a paired review with [simulator PR #146](https://github.com/narenana/nanawing2/pull/146), add `--viewer-preview=<eight-character deployment hash>` after `--snapshot-public` in step 2. Verify the iframe's `/watch` origin and its exact `embedOrigin` parent. Production always uses the live simulator. Static reviews have no live D1 catalog, private tools, cron or Log Viewer proxy.

Earlier immutable review URLs retain their original files. Rebuild active reviews with the new packaging command. A production release requires separate approval. Check the first genuine website events against the dedicated project and review delivery warnings in Worker logs. No email alerts were enabled at project creation.
