import { browserSource } from './website-browser.mjs'
import { nw2Assets } from './website-assets.mjs'

const app = 'narenana-website'
const production = 'https://www.narenana.com'
const latest = 'https://latest.narenana.com'
const stagingDSN = 'https://a4f75893c2cfa15b1ff403f85b8b1316@o4511331888005120.ingest.us.sentry.io/4512686100643840'
// Only this Pages project is entirely for review, including its root host.
const pages = /^https:\/\/(?:[a-z0-9](?:[a-z0-9-]{0,61}[a-z0-9])?\.)?narenana-www-preview\.pages\.dev$/
const worker = /^https:\/\/(?:[a-z0-9](?:[a-z0-9-]{0,43}[a-z0-9])?[.-])?narenana-website\.narenana\.workers\.dev$/
const automated = /bot|spider|crawler|headless|playwright|puppeteer|lighthouse|curl\/|wget\//i
const reply = status => new Response(null, { status, headers: { 'cache-control': 'no-store', 'x-robots-tag': 'noindex' } })
const kinds = new Set(['exception', 'rejection', 'script', 'style-or-preload', 'image', 'media'])
const assetNames = [...Object.values(nw2Assets), 'other']
const hasRecovery = page => page === 'nanawing2' || page === 'gallery'
const maxReportBytes = 128
const publicPages = new Map([
  ['/', 'home'], ['/nanawing/aircraft/', 'aircraft'], ['/chupito/', 'chupito'],
  ['/nanawing2/', 'nanawing2'], ['/nanawing2/gallery/', 'gallery'],
  ['/catalog-methodology/', 'methodology'], ['/404.html', 'not-found'],
])
const labels = new Set([...publicPages.values(), 'wings', 'video'])

function pageFor(path) {
  const normalized = path.replace(/\/index\.html$/, '/')
  if (/^\/wings(?:\/|$)/.test(normalized)) return 'wings'
  if (normalized.startsWith('/videos/')) return 'video'
  return publicPages.get(normalized) || publicPages.get(normalized + '/')
}

function instrument(response, page, origin) {
  // Only public document responses pass through this transform, after caching.
  // Avoid stale validators and byte ranges for the rewritten document.
  const args = [page, origin, worker.test(origin), hasRecovery(page) ? assetNames : null]
    .map(value => JSON.stringify(value)).join(',')
  const script = '<script data-website-errors>(' + browserSource + ')(' + args + ')</script>'
  const result = new HTMLRewriter().on('head meta[charset]', {
    element(el) { el.after(script, { html: true }) },
  }).transform(response)
  const headers = new Headers(result.headers)
  for (const name of ['etag', 'last-modified', 'content-length', 'accept-ranges']) headers.delete(name)
  return new Response(result.body, { status: result.status, statusText: result.statusText, headers })
}

// The production key exists only in the full website Worker entry point.
// A copied Pages preview cannot report from www, even with live bindings.
async function send(dsn, event) {
  const target = new URL(dsn)
  const response = await fetch(target.origin + '/api' + target.pathname + '/envelope/', {
    // workerd rejects "error". Never follow a redirect with the client key.
    method: 'POST', redirect: 'manual', signal: AbortSignal.timeout(3000),
    headers: {
      'content-type': 'application/x-sentry-envelope',
      'x-sentry-auth': 'Sentry sentry_version=7, sentry_key=' + target.username,
    },
    body: [JSON.stringify({ event_id: event.event_id }), '{"type":"event"}', JSON.stringify(event), ''].join('\n'),
  })
  await response.body?.cancel()
  if (!response.ok) console.warn('Website error delivery failed', response.status)
}

async function collect(request, url, report) {
  if (request.method !== 'POST') return reply(405)
  const h = request.headers
  const origin = h.get('origin')
  // latest-router preserves the browser's Origin when it forwards to the
  // website Worker. It may never use this exception on www or a Pages host.
  const forwarded = worker.test(url.origin) && origin === latest
  if (url.search || (!forwarded && origin !== url.origin) || h.has('cookie') || h.has('authorization') ||
      (h.has('sec-fetch-site') && h.get('sec-fetch-site') !== 'same-origin') ||
      (h.has('referer') && h.get('referer') !== origin + '/')) return reply(403)
  if (h.get('content-type') !== 'application/json' || h.has('content-encoding')) return reply(415)
  if (!request.body) return reply(400)
  if (Number(h.get('content-length')) > maxReportBytes) return reply(413)
  const reader = request.body.getReader()
  const bytes = new Uint8Array(maxReportBytes)
  let offset = 0
  for (;;) {
    const { done, value } = await reader.read()
    if (done) break
    if (value.length > bytes.length - offset) {
      await reader.cancel()
      return reply(413)
    }
    bytes.set(value, offset)
    offset += value.length
  }
  const data = JSON.parse(new TextDecoder().decode(bytes.subarray(0, offset)))
  if (!data || Array.isArray(data)) return reply(400)
  // Older open NW2 pages may still post their original home/gallery codes.
  const legacy = url.pathname === '/nanawing2/errors'
  if (legacy && data.page !== 'home' && data.page !== 'gallery') return reply(400)
  const page = legacy && data.page === 'home' ? 'nanawing2' : data.page
  const kind = data.kind
  if (Object.keys(data).length !== 2) {
    const { asset, phase, retry } = data
    if (legacy || !hasRecovery(page) || Object.keys(data).length !== 5 ||
        !['image', 'script', 'style', 'preload'].includes(kind) || !assetNames.includes(asset) ||
        !['visible', 'hidden', 'leaving'].includes(phase) ||
        !['failed', 'skipped', 'interrupted'].includes(retry) ||
        (phase === 'leaving') !== (retry === 'interrupted')) return reply(400)
    report(page, kind, 'browser', new URL(origin).hostname, { asset, phase, retry })
    return reply(204)
  }
  const embed = page === 'gallery' && (kind === 'embed-timeout' || kind === 'embed-retry')
  const test = !legacy && url.origin !== production && page === 'home' && kind === 'delivery-check'
  if (!labels.has(page) || (!kinds.has(kind) && !embed && !test)) return reply(400)
  report(page, kind, 'browser', new URL(origin).hostname)
  return reply(204)
}

export function withWebsiteReports(serve, { productionDSN, previewRevision } = {}) {
  const budgets = { production: new Map(), staging: new Map() }
  return async (request, env, ctx) => {
    const url = new URL(request.url)
    const path = url.pathname
    const collector = path === '/_errors' || path === '/nanawing2/errors'
    const prod = url.origin === production
    const allowed = prod ? !!productionDSN : url.origin === latest || worker.test(url.origin) || pages.test(url.origin)
    if (!allowed || automated.test(request.headers.get('user-agent') || '')) {
      return collector ? reply(404) : serve(request, env, ctx, url)
    }
    const environment = prod ? 'production' : 'staging'
    const revision = previewRevision || env.CF_VERSION_METADATA?.id
    function report(page, kind, source, host = url.hostname, resource) {
      try {
        const now = Date.now()
        const sent = budgets[environment]
        for (const [key, until] of sent) if (until <= now) sent.delete(key)
        const leaving = resource?.phase === 'leaving'
        const fingerprint = leaving ? [app, page, 'navigation-interrupted'] : [app, page, kind]
        if (resource && !leaving) fingerprint.push(resource.asset)
        const key = [host, ...fingerprint].join(':')
        if (sent.has(key) || sent.size >= (prod ? 20 : 10)) return
        sent.set(key, now + 60000)
        const test = kind === 'delivery-check'
        const event = {
          event_id: crypto.randomUUID().replaceAll('-', ''), timestamp: now / 1000,
          environment, platform: 'javascript',
          release: /^(?:[a-f0-9]{12}|[0-9a-f-]{32,36})$/i.test(revision)
            ? app + (prod ? '@' : '-staging@') + revision : undefined,
          level: test || kind === 'embed-retry' || leaving || kind === 'preload' ? 'info' : 'error',
          message: test ? '[Staging check] Website preview delivery' : 'Website / ' + page + ' / ' + kind,
          tags: { app, source, page, kind, ...resource, ...(!prod && { preview: host }), ...(test && { test: kind }) },
          fingerprint,
        }
        ctx.waitUntil(send(prod ? productionDSN : stagingDSN, event).catch(() => {}))
      } catch { /* Telemetry must never affect the response. */ }
    }
    if (collector) return collect(request, url, report).catch(() => reply(400))
    if (request.method !== 'GET') return serve(request, env, ctx, url)
    // Positive list only. No admin, dashboard, APIs, viewer or unknown paths.
    const page = pageFor(path)
    const surface = page || (path.startsWith('/assets/') ? 'asset'
      : /^\/img\/(?:seller|master)\//.test(path) ? 'image' : path === '/videos.json' ? 'feed' : null)
    if (!surface) return serve(request, env, ctx, url)
    let response
    try {
      response = await serve(request, env, ctx, url)
    } catch (error) {
      report(surface, 'worker-throw', 'worker')
      throw error
    }
    if (response.status >= 500) report(surface, 'worker-5xx', 'worker')
    if (page && (response.status === 200 || response.status === 404) &&
        /^text\/html\b/i.test(response.headers.get('content-type') || '')) {
      try { return instrument(response, response.status === 404 ? 'not-found' : page, url.origin) }
      catch { report(surface, 'instrumentation', 'worker') }
    }
    return response
  }
}
