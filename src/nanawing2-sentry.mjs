// Worker only. Browser reports and Worker failures use the same small vocabulary.
// Do not forward a Request, URL, headers, user, exception, stack, or telemetry.
const PUBLIC_DSN = 'https://c863fef5fd25b035079b9df524fbed9d@o4511331888005120.ingest.us.sentry.io/4512685920944128'
const SITE = 'https://www.narenana.com'
const browserKinds = new Set(['exception', 'rejection', 'script', 'style-or-preload', 'image', 'media'])
const automated = /bot|spider|crawler|headless|playwright|puppeteer|lighthouse|curl\/|wget\//i
const noStore = { 'cache-control': 'no-store', 'x-robots-tag': 'noindex' }
const reply = status => new Response(null, { status, headers: noStore })

// Allow hosted Sentry projects only. No operator-supplied destinations, paths
// or parameters are copied from an incoming request.
async function send(dsn, version, page, kind, source, now) {
  const match = /^https:\/\/([a-f0-9]{32})@(o\d+\.ingest(?:\.[a-z0-9-]+)?\.sentry\.io)\/(\d+)\/?$/i.exec(dsn)
  if (!match) return
  const [, key, host, project] = match
  const event_id = crypto.randomUUID().replaceAll('-', '')
  const event = {
    event_id, timestamp: now / 1000, environment: 'production', platform: 'javascript',
    release: /^[0-9a-f-]{32,36}$/i.test(version) ? 'nanawing2-www@' + version : undefined,
    level: kind === 'embed-retry' ? 'info' : 'error',
    message: 'Nanawing 2 website / ' + page + ' / ' + kind,
    tags: { source, page, kind }, fingerprint: ['nanawing2-www', page, kind],
  }
  const response = await fetch('https://' + host + '/api/' + project + '/envelope/', {
    method: 'POST', redirect: 'error', signal: AbortSignal.timeout(3000),
    headers: {
      'content-type': 'application/x-sentry-envelope',
      'x-sentry-auth': 'Sentry sentry_version=7, sentry_key=' + key,
    },
    body: [JSON.stringify({ event_id }), '{"type":"event"}', JSON.stringify(event), ''].join('\n'),
  })
  await response.body?.cancel()
}

async function collect(request, url, report) {
  if (request.method !== 'POST') return reply(405)
  const h = request.headers
  if (url.search || h.get('origin') !== SITE || h.has('cookie') || h.has('authorization') ||
      (h.has('sec-fetch-site') && h.get('sec-fetch-site') !== 'same-origin') ||
      (h.has('referer') && h.get('referer') !== SITE + '/')) return reply(403)
  if (h.get('content-type') !== 'application/json' || h.has('content-encoding')) return reply(415)
  if (!request.body) return reply(400)
  if (Number(h.get('content-length')) > 96) return reply(413)
  // A chunked request has no Content-Length. Bound bytes before decoding.
  const reader = request.body.getReader()
  const bytes = new Uint8Array(96)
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
  if (!data || Object.keys(data).length !== 2) return reply(400)
  const { page, kind } = data
  if ((page !== 'home' && page !== 'gallery') ||
      (!browserKinds.has(kind) && !(page === 'gallery' && (kind === 'embed-timeout' || kind === 'embed-retry')))) return reply(400)
  report(page, kind, 'browser')
  return reply(204)
}

export function withNanawing2Reports(serve) {
  // Best effort per isolate. Keys are finite categories, never IPs or cookies.
  const sent = new Map()
  return async (request, env, ctx) => {
    const url = new URL(request.url)
    const path = url.pathname
    const collector = path === '/nanawing2/errors'
    const page = /^\/nanawing2\/?$/.test(path) ? 'home'
      : /^\/nanawing2\/gallery\/?$/.test(path) ? 'gallery'
        : path.startsWith('/assets/nanawing2/') ? 'asset' : null
    if (!page && !collector) return serve(request, env, ctx, url)
    if (url.origin !== SITE || automated.test(request.headers.get('user-agent') || '')) {
      return collector ? reply(404) : serve(request, env, ctx, url)
    }
    function report(surface, kind, source) {
      try {
        const now = Date.now()
        for (const [key, until] of sent) if (until <= now) sent.delete(key)
        const key = surface + ':' + kind
        if (sent.has(key) || sent.size >= 10) return
        sent.set(key, now + 60000)
        ctx.waitUntil(send(env.NANAWING2_SENTRY_DSN ?? PUBLIC_DSN, env.CF_VERSION_METADATA?.id,
          surface, kind, source, now).catch(() => {}))
      } catch { /* Observability must never change the original response or error. */ }
    }
    if (collector) return collect(request, url, report).catch(() => reply(400))
    try {
      const response = await serve(request, env, ctx, url)
      if (response.status >= 500) report(page, 'worker-5xx', 'worker')
      return response
    } catch (error) {
      report(page, 'worker-throw', 'worker')
      throw error
    }
  }
}
