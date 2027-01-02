// This function is inlined after the charset. Keep it self-contained. The
// Worker chooses a fixed page label and never sends a project key to browsers.
// Keep this as browser source. Stringifying a bundled Worker function would
// also copy Wrangler's private __name helper calls and server user agent.
export const browserSource = String.raw`function watchPage(page, origin, behindRouter, assetNames) {
  if (location.origin !== origin && !(behindRouter && location.origin === 'https://latest.narenana.com')) return
  if (navigator.webdriver || /bot|spider|crawler|headless|playwright|puppeteer|lighthouse/i.test(navigator.userAgent)) return

  const seen = new Set()
  function report(kind, resource) {
    const key = resource ? kind + ':' + resource.asset : kind
    if (!navigator.onLine || seen.has(key) || seen.size >= 6) return
    seen.add(key)
    try {
      fetch('/_errors', {
        method: 'POST', headers: { 'content-type': 'application/json' },
        body: JSON.stringify({ page, kind, ...resource }), credentials: 'omit',
        mode: 'same-origin', referrerPolicy: 'origin', redirect: 'error', keepalive: true,
      }).catch(() => {})
    } catch { /* Reporting must never interrupt the page. */ }
  }
  // Older HTML and other public pages retain the original listener. The two
  // Nanawing 2 pages report only the outcome of their own recovery attempt.
  let recovering = false
  if (assetNames) {
    addEventListener('nw2:recovery-ready', () => { recovering = true })
    addEventListener('nw2:asset', event => {
      const { kind, asset, phase, retry } = event.detail || {}
      if (!recovering || !assetNames.includes(asset) ||
          !['image', 'script', 'style', 'preload'].includes(kind) ||
          !['hidden', 'visible', 'leaving'].includes(phase) ||
          !['failed', 'skipped', 'interrupted'].includes(retry)) return
      report(kind, { asset, phase, retry })
    })
  }
  addEventListener('error', event => {
    const target = event.target
    if (target === window) {
      if (event.filename && !event.filename.startsWith(location.origin + '/')) return
      if (event.error || event.filename) report('exception')
      return
    }
    const src = target?.currentSrc || target?.src || target?.href
    if (!src?.startsWith(location.origin + '/')) return
    // A failed <source> may be a normal codec fallback. Wait for the
    // video element to fail or the player to report failed playback.
    if (target.tagName === 'VIDEO') {
      if (target.error?.code !== 1) report('media')
    } else if (recovering) return
    else if (target.tagName === 'IMG') report('image')
    else if (target.tagName === 'LINK' && /^(stylesheet|preload|modulepreload)$/.test(target.rel)) report('style-or-preload')
    else if (target.tagName === 'SCRIPT') report('script')
  }, true)
  addEventListener('unhandledrejection', event => {
    if (event.reason?.name !== 'AbortError') report('rejection')
  })
  if (page === 'nanawing2' || page === 'gallery') addEventListener('nw2:media', () => report('media'))
  if (page === 'gallery') {
    addEventListener('nw2:embed-timeout', () => report('embed-timeout'))
    addEventListener('nw2:embed-retry', () => report('embed-retry'))
  }
}`
