// npm run test:sentry. No traffic leaves the process.
import { test } from 'node:test'
import assert from 'node:assert/strict'
import { readFileSync } from 'node:fs'
import { runInNewContext } from 'node:vm'
import { Miniflare, convertV4MiniflareOptions } from 'miniflare'
import { build } from 'esbuild'
import worker from '../src/index.js'
import { withWebsiteReports } from '../src/website-reports.mjs'
import { browserSource } from '../src/website-browser.mjs'
import { nw2Assets } from '../src/website-assets.mjs'
import { recoverAssets } from './redesign/nanawing2-recovery.mjs'
import { ASSET_VERSIONS } from '../src/asset-versions.mjs'

const origin = 'https://www.narenana.com'
const endpoint = origin + '/_errors'
const version = '12345678-1234-1234-1234-1234567890ab'
const dsn = 'https://' + '0'.repeat(32) + '@o123.ingest.us.sentry.io/456'
const env = { NANAWING2_SENTRY_DSN: dsn, CF_VERSION_METADATA: { id: version } }
const read = path => readFileSync(new URL(path, import.meta.url), 'utf8').replaceAll('\r\n', '\n')
function post(body, headers = {}, target = endpoint) {
  return new Request(target, { method: 'POST', headers: { origin, 'content-type': 'application/json', ...headers },
    body: typeof body === 'string' ? body : JSON.stringify(body) })
}
function transport(t) {
  const events = [], pending = []
  const mocked = t.mock.method(globalThis, 'fetch', async (url, options) => {
    const [header, item, event] = options.body.split('\n').map(x => x && JSON.parse(x))
    events.push({ url, options, header, item, event })
    return new Response(null, { status: 200 })
  })
  const ctx = { waitUntil: task => pending.push(task) }
  return { ctx, events, mocked, flush: () => Promise.all(pending) }
}

test('collector rejects other origins, unexpected fields, non-browser categories and oversized bodies', async t => {
  const { ctx, mocked } = transport(t)
  const valid = { page: 'gallery', kind: 'embed-timeout' }
  for (const [req, status] of [
    [new Request(endpoint), 405],
    [post(valid, { origin: 'null' }), 403],
    [post(valid, { origin: 'https://another.example' }), 403],
    [post(valid, { 'sec-fetch-site': 'cross-site' }), 403],
    [post(valid, { cookie: 'test=secret' }), 403],
    [post(valid, { referer: origin + '/?pilot=secret' }), 403],
    [post(valid, {}, endpoint + '?flight=secret'), 403],
    [post(valid, { 'content-type': 'text/plain' }), 415],
    [post(valid, { 'content-length': '1024' }), 413],
    [post(' '.repeat(100) + JSON.stringify(valid)), 413],
    [post('{'), 400],
    [post({ ...valid, message: 'secret' }), 400],
    [post({ ...valid, page: 'home' }), 400],
    [post({ ...valid, kind: 'worker-throw' }), 400],
    [post({ page: 'home', kind: 'delivery-check' }), 400],
    [post({ page: 'private-user', kind: 'script' }), 400],
    [post(valid, { 'user-agent': 'HeadlessChrome' }), 404],
    [post(valid, {}, 'https://latest.narenana.com/nanawing2/errors'), 403],
  ]) assert.equal((await worker.fetch(req, env, ctx)).status, status)
  assert.equal(mocked.mock.callCount(), 0)
})

test('5xx and throws stay intact, unrelated pages and stale/immutable asset rules are unchanged', async t => {
  const { ctx, events, mocked, flush } = transport(t)
  const fetch = (path, handler) => worker.fetch(new Request(origin + path), { ...env, ASSETS: { fetch: handler } }, ctx)
  const unavailable = () => new Response('secret', { status: 503 })
  assert.equal((await fetch('/nanawing2/?pilot=secret', unavailable)).status, 503)
  assert.equal((await fetch('/unrelated', unavailable)).status, 503)
  const failure = Error('private message')
  await assert.rejects(fetch('/nanawing2/gallery/', () => { throw failure }), e => e === failure)
  const path = '/assets/nanawing2/home.js'
  for (const hash of ['old', ASSET_VERSIONS[path]]) {
    const res = await fetch(path + '?v=' + hash, () => new Response('ok'))
    assert.equal(res.headers.get('cache-control').includes('immutable'), hash !== 'old')
  }
  await flush()
  assert.deepEqual(events.map(x => x.event.tags.kind), ['worker-5xx', 'worker-throw'])
  assert.doesNotMatch(JSON.stringify(events), /private message|secret|pilot=/)
  mocked.mock.mockImplementation(async () => { throw Error('offline') })
  assert.equal((await fetch(path, unavailable)).status, 503)
  await flush()
})


const review = 'https://codex-test.narenana-www-preview.pages.dev'
const mirror = 'https://narenana-website.narenana.workers.dev'
const latest = 'https://latest.narenana.com'
const staging = '4512686100643840'
const website = '4512686238203904'
const sample = { page: 'gallery', kind: 'image' }
function submit(handler, ctx, site, body = sample, from = site, path = '/_errors') {
  return handler(post(body, { origin: from, referer: from + '/', 'user-agent': 'private-data' }, site + path), env, ctx)
}

test('production and preview destinations are pinned even with stale bindings and proxied traffic', async t => {
  const { ctx, events, flush } = transport(t)
  const request = worker.fetch
  const cases = [
    [origin, website], [review, staging], [latest, staging], [mirror, staging],
    ['https://f2136bfa.narenana-www-preview.pages.dev', staging],
    ['https://narenana-www-preview.pages.dev', staging],
    ['https://rev-narenana-website.narenana.workers.dev', staging],
    ['https://qa.narenana-website.narenana.workers.dev', staging],
  ]
  for (const [site] of cases) {
    for (let i = 0; i < 2; i++) assert.equal((await submit(request, ctx, site)).status, 204)
  }
  await flush()
  assert.equal(events.length, cases.length)
  for (const [i, [site, project]] of cases.entries()) {
    const { event, url, options, header, item } = events[i]
    assert.equal(url, 'https://o4511331888005120.ingest.us.sentry.io/api/' + project + '/envelope/')
    assert.equal(item.type, 'event')
    assert.equal(header.event_id, event.event_id)
    assert.equal(event.environment, site === origin ? 'production' : 'staging')
    assert.equal(event.release, (site === origin ? 'narenana-website@' : 'narenana-website-staging@') + version)
    assert.equal(event.tags.preview, site === origin ? undefined : new URL(site).hostname)
    assert.equal(event.tags.app, 'narenana-website')
    assert.deepEqual(event.fingerprint, ['narenana-website', 'gallery', 'image'])
    assert.equal(options.redirect, 'manual')
    assert.doesNotMatch(options.body, /private-data|secret|cookie|referer|https:|stacktrace|user_agent|request|user_id/)
  }
  const old = { page: 'home', kind: 'media' }
  assert.equal((await submit(request, ctx, origin, old, origin, '/nanawing2/errors')).status, 204)
  assert.equal((await submit(request, ctx, mirror, old, latest)).status, 204)
  await flush()
  assert.equal(events.at(-2).event.tags.page, 'nanawing2')
  assert.equal(events.at(-1).event.tags.preview, 'latest.narenana.com')
  for (const [site, from] of [[origin, latest], [mirror, origin], [review, latest], [latest, review]]) {
    assert.equal((await submit(request, ctx, site, old, from)).status, 403)
  }
  for (const site of ['http://localhost:8787', 'https://127.0.0.1', 'https://narenana.com', origin + ':444',
    'http://www.narenana.com', review + ':444', review + '.example.org', 'https://nested.x.narenana-www-preview.pages.dev',
    'https://other.narenana.workers.dev', 'https://qa.nanawing2.pages.dev', 'https://other.pages.dev']) {
    assert.equal((await submit(request, ctx, site)).status, 404)
  }
  assert.equal(events.length, cases.length + 2)
})

test('a review copy cannot report on www or consume the live quota', async t => {
  const { ctx, events, flush } = transport(t)
  const handle = withWebsiteReports(() => assert.fail('unexpected route'), { previewRevision: 'abcdef012345' })
  assert.equal((await submit(handle, ctx, origin)).status, 404)
  const testEvent = { page: 'home', kind: 'delivery-check' }
  for (const page of ['home', 'gallery', 'wings']) {
    for (const kind of ['media', 'exception', 'rejection', 'image', 'script', 'style-or-preload']) {
      assert.equal((await submit(handle, ctx, review, { page, kind })).status, 204)
    }
  }
  await flush()
  assert.equal(events.length, 10)
  assert.ok(events.every(e => e.event.release === 'narenana-website-staging@abcdef012345'))
  const clean = withWebsiteReports(() => null)
  assert.equal((await submit(clean, ctx, review, testEvent)).status, 204)
  await flush()
  assert.equal(events.at(-1).event.tags.test, 'delivery-check')
  assert.ok(events.every(e => e.url.includes('/' + staging + '/')))
})

test('all public page types get a single early listener, with private and proxy routes excluded', async t => {
  const { ctx, events } = transport(t)
  const scripts = []
  const original = globalThis.HTMLRewriter
  t.after(() => { if (original) globalThis.HTMLRewriter = original; else delete globalThis.HTMLRewriter })
  globalThis.HTMLRewriter = class {
    on(selector, handler) {
      assert.equal(selector, 'head meta[charset]')
      handler.element({ after(script) { scripts.push(script) } })
      return this
    }
    transform(response) { return response }
  }
  const handle = withWebsiteReports(() => new Response('<html/>', { headers: { 'content-type': 'text/html', etag: 'old' } }))
  const paths = ['/', '/nanawing/aircraft/', '/chupito/', '/nanawing2/', '/nanawing2/gallery/', '/wings/', '/wings/browse/',
    '/wings/example/', '/catalog-methodology/', '/videos/example/', '/404.html']
  for (const path of paths) {
    const res = await handle(new Request(review + path + '?private=secret'), env, ctx)
    assert.equal(res.headers.get('etag'), null)
    assert.ok(scripts.at(-1).includes(browserSource))
    assert.doesNotMatch(scripts.at(-1), /secret|sentry\.io|preview-staging/)
  }
  for (const path of ['/stats', '/stats.html', '/stats/nanawing', '/log-viewer/', '/api/feedback', '/admin',
    '/api/usage', '/%73tats/', '/img/mfr/123', '/assets/home.js', '/unknown']) {
    const res = await handle(new Request(review + path), env, ctx)
    assert.equal(res.headers.get('etag'), 'old')
  }
  assert.equal(scripts.length, paths.length)
  assert.equal(events.length, 0)
  for (const path of ['/', '/nanawing2/', '/nanawing2/gallery/', '/nanawing/aircraft/', '/chupito/',
    '/catalog-methodology/', '/videos/log-viewer-walkthrough/', '/videos/nanawing-giz-fpv-review/']) {
    const html = read('../site' + path + 'index.html')
    assert.ok(html.indexOf('<meta charset') >= 0 && html.indexOf('<meta charset') < html.indexOf('<script'))
    assert.doesNotMatch(html, /\/nanawing2\/errors|data-website-errors|\.sentry\.io/)
  }
})

test('browser reports only fixed values, never raw failures, credentials or duplicate events', () => {
  for (const page of ['home', 'nanawing2', 'gallery', 'wings']) {
    for (const mode of ['online', 'offline', 'automation', 'staging', 'copy', 'bot']) {
      const calls = [], listeners = {}
      const context = {
        navigator: { onLine: mode !== 'offline', webdriver: mode === 'automation', userAgent: mode === 'bot' ? 'SomeBot' : 'Browser' },
        location: { origin: mode === 'copy' || mode === 'staging' ? review : origin },
        fetch: async (url, opts) => calls.push([url, opts]),
        addEventListener: (key, fn) => { listeners[key] = fn }, window: {},
      }
      runInNewContext('(' + browserSource + ')("' + page + '","' + (mode === 'staging' ? review : origin) + '",false)', context)
      for (const tagName of ['SOURCE', 'VIDEO', 'IMG']) {
        listeners.error?.({ target: { tagName, src: context.location.origin + '/assets/clip?secret' } })
        if (tagName === 'SOURCE') assert.equal(calls.length, 0)
      }
      listeners.error?.({ target: context.window, error: Error('secret') })
      listeners.unhandledrejection?.({ reason: 'secret' })
      listeners['nw2:embed-timeout']?.()
      listeners['nw2:embed-retry']?.()
      const expected = ['online', 'staging'].includes(mode) ? ['media', 'image', 'exception', 'rejection'] : []
      if (expected.length && page === 'gallery') expected.push('embed-timeout', 'embed-retry')
      assert.deepEqual(calls.map(([, opts]) => JSON.parse(opts.body).kind), expected)
      for (const [url, opts] of calls) {
        assert.equal(url, '/_errors')
        assert.equal(opts.credentials, 'omit')
        assert.equal(opts.referrerPolicy, 'origin')
        assert.equal(JSON.parse(opts.body).page, page)
      }
      assert.doesNotMatch(JSON.stringify(calls), /secret|\.sentry\.io/)
    }
  }
})

test('the recovery script runs before local requests and covers every public page dependency', () => {
  for (const page of ['nanawing2', 'nanawing2/gallery']) {
    const html = read('../site/' + page + '/index.html')
    const inline = html.match(/<script data-nw2-recovery>([\s\S]*?)<\/script>/)[1]
    assert.equal(inline, '(' + recoverAssets.toString().replaceAll('\r\n', '\n') + ')(' + JSON.stringify(nw2Assets) + ')')
    assert.ok(html.indexOf(inline) < html.indexOf('/assets/'))
    for (const match of html.matchAll(/<(?:img |script [^>]*?src=|link rel="(?:stylesheet|preload)" )[^>]*?\/assets\/([^\s"?]+)\?v=/g)) {
      assert.ok(Object.hasOwn(nw2Assets, match[1]), match[1])
    }
  }
  for (const file of Object.keys(nw2Assets)) assert.ok(ASSET_VERSIONS['/assets/' + file], file)
})

// Exercise both real listeners together with deterministic timer and page events.
function instrumentedPage() {
  const calls = [], listeners = {}, timers = []
  function fire(type, properties) {
    for (const fn of listeners[type] || []) fn(properties)
  }
  const context = {
    window: {}, location: new URL(review), navigator: { userAgent: 'Browser', onLine: true }, URL, Event, CustomEvent,
    addEventListener: (name, fn) => (listeners[name] ||= []).push(fn),
    dispatchEvent: event => fire(event.type, event),
    setTimeout: fn => timers.push(fn),
    fetch: async (path, options) => calls.push({ path, ...options, data: JSON.parse(options.body) }),
  }
  context.document = { readyState: 'complete', hidden: false, addEventListener: context.addEventListener }
  const assets = JSON.stringify([...Object.values(nw2Assets), 'other'])
  runInNewContext('(' + browserSource + ')("gallery","' + review + '",false,' + assets + ')', context)
  const html = read('../site/nanawing2/gallery/index.html')
  runInNewContext(html.match(/<script data-nw2-recovery>([\s\S]*?)<\/script>/)[1], context)
  const image = () => ({ tagName: 'IMG', src: review + '/assets/family/avatar.jpg?v=49424a6497',
    isConnected: true, addEventListener: (key, fn) => { listeners['resource-' + key] = [fn] } })
  return { ...context, fire, image, calls, tick: () => timers.splice(0).forEach(fn => fn()) }
}

test('interrupted navigation is coalesced, hidden tabs wait, back/forward restores and successful retries stay quiet', () => {
  const p = instrumentedPage()
  const img = p.image()
  p.fire('error', { target: img })
  p.fire('error', { target: { tagName: 'LINK', rel: 'stylesheet', href: review + '/assets/night.css?v=da34a60adf', isConnected: true } })
  p.fire('pagehide', { persisted: false })
  p.tick()
  assert.doesNotMatch(img.src, /retry/)
  assert.deepEqual(p.calls.map(call => call.data), [
    { page: 'gallery', kind: 'image', asset: 'avatar', phase: 'leaving', retry: 'interrupted' },
  ])
  const q = instrumentedPage()
  const poster = q.image()
  q.document.hidden = true
  q.fire('error', { target: poster })
  q.tick()
  q.fire('pagehide', { persisted: true })
  q.navigator.onLine = false
  q.document.hidden = false
  q.fire('pageshow')
  assert.doesNotMatch(poster.src, /retry/)
  q.navigator.onLine = true
  q.fire('online')
  assert.match(poster.src, /&retry=1$/)
  q.fire('resource-load')
  q.fire('pagehide', { persisted: false })
  assert.equal(q.calls.length, 0)
})

test('a gallery tab waits for a visible page before timing out and accepts only its own frame', () => {
  const p = instrumentedPage()
  const viewerOrigin = 'https://1234abcd.nanawing2.pages.dev'
  const error = { querySelector: () => ({ addEventListener() {} }) }
  const viewer = { dataset: {}, querySelector: () => error }
  const frame = { contentWindow: {}, style: {}, parentElement: viewer,
    dataset: { viewer: 'https://nanawing2.narenana.com/watch', viewerPreview: '1234abcd' } }
  const timers = new Set()
  p.setTimeout = fn => { timers.add(fn); return fn }
  p.clearTimeout = fn => timers.delete(fn)
  p.window = p
  p.document.querySelector = () => frame
  runInNewContext(read('../site/assets/nanawing2/gallery.js'), p)
  assert.equal(new URL(frame.src).origin, viewerOrigin)
  assert.equal(new URL(frame.src).searchParams.get('embedOrigin'), review)
  assert.equal(timers.size, 1)
  p.document.hidden = true
  p.fire('visibilitychange')
  assert.equal(timers.size, 0)
  p.document.hidden = false
  p.fire('visibilitychange')
  const message = { source: frame.contentWindow, origin: viewerOrigin,
    data: { type: 'nanawing2:gallery', view: 'list', height: 500 } }
  p.fire('message', { ...message, origin: 'https://other.invalid' })
  p.fire('message', { ...message, source: {} })
  assert.equal(timers.size, 1)
  p.fire('message', message)
  assert.equal(viewer.dataset.view, 'list')
  p.fire('pageshow', { persisted: true })
  assert.equal(timers.size, 0)
  assert.equal(p.calls.length, 0)
})

test('only terminal failures carry an allowlisted asset name, even for unknown URLs and forged events', () => {
  const p = instrumentedPage()
  const img = p.image()
  p.fire('error', { target: img })
  p.tick()
  assert.equal(p.calls.length, 0)
  p.fire('error', { target: img })
  p.tick()
  p.fire('error', { target: img })
  p.fire('error', { target: { ...img, src: 'https://private.invalid/pilot' } })
  p.fire('error', { target: { ...img, src: review + '/assets/secret?token=private' } })
  p.fire('error', { target: { tagName: 'LINK', rel: 'preload', href: review + '/assets/nanawing2/field-ridge.webp?v=bb44258566', isConnected: true } })
  p.fire('nw2:asset', { detail: { kind: 'style', asset: 'private', phase: 'hidden', retry: 'failed' } })
  p.tick()
  assert.deepEqual(p.calls.map(call => call.data), [
    { page: 'gallery', kind: 'image', asset: 'avatar', phase: 'visible', retry: 'failed' },
    { page: 'gallery', kind: 'image', asset: 'other', phase: 'visible', retry: 'skipped' },
    { page: 'gallery', kind: 'preload', asset: 'ridge', phase: 'visible', retry: 'skipped' },
  ])
  assert.doesNotMatch(JSON.stringify(p.calls), /private|secret|\.jpg|\.webp|token|pilot/)
})

test('asset reports are scoped to the two pages, scrubbed, grouped by file and separated from navigation', async t => {
  const { ctx, events, flush } = transport(t)
  const handle = withWebsiteReports(() => assert.fail('unexpected route'), { productionDSN: dsn })
  const report = { page: 'gallery', kind: 'script', phase: 'visible', asset: 'gallery-js', retry: 'failed' }
  for (const change of [{ asset: '/private' }, { phase: 'leaving' }, { retry: 'interrupted' }, { page: 'wings' },
    { asset: ['gallery-js'] }, { retry: 'anything' }, { kind: 'media' }, { url: 'x' }, { phase: 'x' }]) {
    assert.equal((await submit(handle, ctx, origin, { ...report, ...change })).status, 400)
  }
  assert.equal((await submit(handle, ctx, origin, report, origin, '/nanawing2/errors')).status, 400)
  const leaving = { ...report, phase: 'leaving', retry: 'interrupted' }
  for (const data of [report, report, { ...report, asset: 'night-js' }, leaving, { ...leaving, asset: 'night-js' }]) {
    assert.equal((await submit(handle, ctx, origin, data)).status, 204)
  }
  assert.equal((await submit(handle, ctx, review, { ...report, page: 'nanawing2', asset: 'home-js' })).status, 204)
  await flush()
  assert.deepEqual(events.map(({ event }) => [event.level, event.fingerprint.at(-1)]),
    [['error', 'gallery-js'], ['error', 'night-js'], ['info', 'navigation-interrupted'], ['error', 'home-js']])
  assert.equal(events[2].event.tags.phase, 'leaving')
  assert.equal(events[3].event.tags.retry, 'failed')
  assert.ok(events[3].url.includes('/' + staging + '/'))
  assert.doesNotMatch(JSON.stringify(events.map(e => e.event)), /private|secret|cookie|\.js\b|https:/)
})

test('packaged review works on workerd and never follows an ingestion redirect', async t => {
  const bundle = await build({ entryPoints: ['src/preview-worker.mjs'], platform: 'browser', target: 'es2022',
    bundle: true, write: false, format: 'esm', define: { __WEBSITE_PREVIEW_REVISION__: '"001122334455"' } })
  const script = bundle.outputFiles[0].text
  assert.ok(!script.includes(website) && !script.includes('4512685920944128') && script.includes(staging))
  const captured = []
  const mf = new Miniflare(convertV4MiniflareOptions({
    modules: true, compatibilityDate: '2024-12-01',
    script: script.replaceAll('o4511331888005120.ingest.us.sentry.io', 'ingest.invalid'),
    serviceBindings: { ASSETS: async () => new Response(read('../site/index.html'), {
      headers: { 'Content-Type': 'text/html', etag: 'stale' },
    }) },
    outboundService: async req => {
      captured.push({ url: req.url, body: await req.text() })
      return new Response(null, { status: 302, headers: { location: 'https://other.invalid/never' } })
    },
  }))
  t.after(() => mf.dispose())
  const res = await mf.dispatchFetch(review + '/', { headers: { 'user-agent': 'Browser' } })
  const html = await res.text()
  assert.equal(res.headers.get('etag'), null)
  assert.match(res.headers.get('x-robots-tag'), /noindex/)
  const matches = [...html.matchAll(/<script data-website-errors>([\s\S]*?)<\/script>/g)]
  assert.equal(matches.length, 1)
  assert.ok(html.indexOf('data-website-errors') < html.indexOf('googletagmanager'))
  const listeners = {}, window = {}
  let sent
  runInNewContext(matches[0][1], {
    window, location: new URL(review), navigator: { userAgent: 'Browser', onLine: true },
    addEventListener: (key, fn) => { listeners[key] = fn },
    fetch: async (path, opts) => { sent = { path, opts } },
  })
  listeners.error({ target: window, error: Error('PRIVATE_MARKER') })
  const reply = await mf.dispatchFetch(review + sent.path, {
    method: 'POST', body: sent.opts.body, headers: { ...sent.opts.headers, origin: review, 'user-agent': 'Browser' },
  })
  assert.equal(reply.status, 204)
  for (let n = 0; !captured.length && n < 100; n++) await new Promise(r => setTimeout(r, 20))
  await new Promise(r => setTimeout(r, 50))
  assert.equal(captured.length, 1)
  assert.equal(captured[0].url, 'https://ingest.invalid/api/' + staging + '/envelope/')
  assert.doesNotMatch(captured[0].body, /PRIVATE_MARKER|\/never/)
  assert.equal(JSON.parse(captured[0].body.split('\n')[2]).release, 'narenana-website-staging@001122334455')
})
