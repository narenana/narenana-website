// node --test scripts/nanawing2-sentry.test.mjs. No traffic leaves the process.
import { test } from 'node:test'
import assert from 'node:assert/strict'
import { readFileSync } from 'node:fs'
import { runInNewContext } from 'node:vm'
import worker from '../src/index.js'
import { withNanawing2Reports } from '../src/nanawing2-sentry.mjs'
import { ASSET_VERSIONS } from '../src/asset-versions.mjs'

const origin = 'https://www.narenana.com'
const endpoint = origin + '/nanawing2/errors'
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
    [post(valid, { 'user-agent': 'HeadlessChrome' }), 404],
    [post(valid, {}, 'https://latest.narenana.com/nanawing2/errors'), 404],
  ]) assert.equal((await worker.fetch(req, env, ctx)).status, status)
  assert.equal(mocked.mock.callCount(), 0)
})

test('only anonymous categories reach a hosted project, with an isolate budget and deduplication', async t => {
  const { ctx, events, flush } = transport(t)
  const handle = withNanawing2Reports(() => assert.fail('unexpected route'))
  for (const page of ['gallery', 'home']) {
    for (const kind of ['media', 'media', 'exception', 'rejection', 'image', 'script', 'style-or-preload']) {
      const res = await handle(post({ page, kind }, { referer: origin + '/', 'user-agent': 'private-data' }), env, ctx)
      assert.equal(res.status, 204)
      assert.equal(res.headers.get('cache-control'), 'no-store')
    }
  }
  await flush()
  assert.equal(events.length, 10)
  assert.equal(new Set(events.map(x => x.event.fingerprint.join('/'))).size, 10)
  const { header, item, event, url, options } = events[0]
  assert.equal(url, 'https://o123.ingest.us.sentry.io/api/456/envelope/')
  assert.equal(item.type, 'event')
  assert.equal(header.event_id, event.event_id)
  assert.equal(event.release, 'nanawing2-www@' + version)
  assert.deepEqual(event.tags, { page: 'gallery', kind: 'media', source: 'browser' })
  assert.doesNotMatch(JSON.stringify(options), /private-data|cookie|referer|www\.narenana|stacktrace|user_agent/)
  const isolated = withNanawing2Reports(() => null)
  await isolated(post({ page: 'home', kind: 'image' }), { NANAWING2_SENTRY_DSN: dsn.replace('.io/', '.io.example/') }, ctx)
  await flush()
  assert.equal(events.length, 10)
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

test('both pages install the listener early and omit credentials, errors, URLs and repeat events', () => {
  const script = read('./redesign/nanawing2-errors.js').trim()
  for (const page of ['home', 'gallery']) {
    const pathname = page === 'gallery' ? '/nanawing2/gallery/' : '/nanawing2/'
    const html = read('../site' + pathname + 'index.html')
    assert.ok(html.includes('<script>' + script + '</script>'))
    assert.ok(html.indexOf(script) < html.indexOf('googletagmanager'))
    for (const mode of ['online', 'offline', 'automation', 'preview']) {
      const calls = [], listeners = {}
      const context = {
        navigator: { onLine: mode !== 'offline', webdriver: mode === 'automation' },
        location: { origin: mode === 'preview' ? 'http://localhost:8787' : origin, pathname },
        fetch: async (url, opts) => calls.push([url, opts]),
        addEventListener: (key, fn) => { listeners[key] = fn }, window: {},
      }
      runInNewContext(script, context)
      const fail = tagName => listeners.error?.({ target: { tagName, src: origin + '/assets/clip?secret' } })
      fail('SOURCE')
      fail('VIDEO')
      fail('IMG')
      listeners.error?.({ target: context.window, error: Error('secret') })
      listeners.unhandledrejection?.({ reason: 'secret' })
      listeners['nw2:embed-timeout']?.()
      listeners['nw2:embed-retry']?.()
      const kinds = mode !== 'online' ? [] : ['media', 'image', 'exception', 'rejection']
      if (mode === 'online' && page === 'gallery') kinds.push('embed-timeout', 'embed-retry')
      assert.deepEqual(calls.map(([, opts]) => JSON.parse(opts.body).kind), kinds)
      for (const [url, opts] of calls) {
        assert.equal(url, '/nanawing2/errors')
        assert.equal(opts.credentials, 'omit')
        assert.equal(opts.referrerPolicy, 'origin')
        assert.equal(JSON.parse(opts.body).page, page)
      }
      assert.doesNotMatch(JSON.stringify(calls), /secret|\.sentry\.io/)
    }
  }
})
