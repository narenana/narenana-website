# Website monitoring and preview checks

## Release status on 29 December 2026

The website now has its own production Sentry project. This branch prepares the switch for a future release. Creating a project and saving its allowed origins do not change the live Worker. Until rollout, the previous website release only attempts to report the Nanawing 2 landing page and gallery to the simulator project. Its server transport uses an unsupported redirect mode. An empty feed is not proof of a healthy site.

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

## Verify a change

1. Run `npm ci`, `npm run test:sentry`, `npm run assets:check` and `npx wrangler deploy --dry-run`. The workerd test intercepts outbound traffic and deliberately returns a 302. The warning is expected. Never send synthetic errors to the production project.
2. Commit reviewed inputs on a feature branch. Run `npm run preview:build -- --snapshot-public`. This copies public product images and a video feed snapshot so the review does not fetch them from www at runtime. Omit the flag for offline packaging only.
3. Use only the printed directory for an authorized branch preview on the existing `narenana-www-preview` Pages project. Run the pinned Wrangler binary from a separate empty directory outside the repository with an explicit non-production branch. Never use the live Wrangler configuration for a review. Never upload the repository, dashboard or a D1 snapshot.
4. Confirm noindex, `GET /_errors` returning 405 and rejection of unknown codes. For an intentional staging receipt only, POST `{"page":"home","kind":"delivery-check"}` on the same preview origin without credentials. Verify the labelled issue, host, app and revision in Sentry. A 204 only confirms local acceptance. This check is rejected in production.
5. Test the gallery on the Pages preview or latest router. The iframe targets the Nanawing 2 staging branch and passes its exact parent origin. Keep that branch alias available throughout review. Live framing remains restricted to www. Static reviews have no live D1 catalog, private tools, cron or Log Viewer proxy. Use the viewer's own preview for that app.

Earlier immutable review URLs retain their original files. Rebuild active reviews with the new packaging command. A production release requires separate approval. Check the first genuine website events against the dedicated project and review delivery warnings in Worker logs. No email alerts were enabled at project creation.
