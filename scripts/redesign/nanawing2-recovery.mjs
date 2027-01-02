// Inlined before the first local request. Recovery also works without the
// monitoring Worker (static reviews, offline copies and automated browsers).
export function recoverAssets(files) {
  const pending = new Map()
  const retried = new WeakSet()
  let leaving = false
  let suspended = false

  function notify({ kind, asset }, phase, retry) {
    dispatchEvent(new CustomEvent('nw2:asset', { detail: { kind, asset, phase, retry } }))
  }

  function reload() { location.reload() }

  function fallback(asset) {
    if (asset !== 'gallery-js') return
    // This script normally wires up the retry button and the iframe itself.
    const viewer = document.querySelector('.viewer[data-loading]')
    if (!viewer) return
    delete viewer.dataset.loading
    viewer.dataset.error = ''
    const error = viewer.querySelector('.unavailable')
    error.hidden = false
    error.querySelector('button').addEventListener('click', reload, { once: true })
  }

  function resume(node) {
    const item = pending.get(node)
    if (!item || leaving || suspended || item.timer || item.loading || document.hidden) return
    if (!node.isConnected) return pending.delete(node)
    if ((node.currentSrc || node.src || node.href) !== item.url.href) return pending.delete(node)
    // A dynamically created script does not honour defer. Wait for the body
    // before running any of the page controllers, even on an early failure.
    if (item.kind === 'script' && document.readyState === 'loading') return
    if (!navigator.onLine) {
      // There is no gallery controller yet to retire the loading screen.
      fallback(item.asset)
      return
    }
    pending.delete(node)
    if (!item.canRetry || retried.has(node)) {
      fallback(item.asset)
      notify(item, item.phase, retried.has(node) ? 'failed' : 'skipped')
      return
    }
    const url = item.url
    url.searchParams.set('retry', '1')
    const replacement = item.kind === 'script' ? document.createElement('script') : node
    retried.add(replacement)
    item.loading = true
    pending.set(replacement, item)
    replacement.addEventListener('load', () => pending.delete(replacement), { once: true })
    if (item.kind === 'script') {
      if (item.asset === 'gallery-js') {
        const viewer = document.querySelector('.viewer[data-error]')
        if (viewer) {
          const error = viewer.querySelector('.unavailable')
          error.querySelector('button').removeEventListener('click', reload)
          error.hidden = true
          delete viewer.dataset.error
          viewer.dataset.loading = ''
        }
      }
      replacement.type = node.type
      replacement.src = url.href
      node.replaceWith(replacement)
    } else if (item.kind === 'style') {
      // Keep the original position in the cascade and all link attributes.
      node.href = url.href
    } else {
      node.src = url.href
    }
  }

  function resumeAll() {
    for (const node of [...pending.keys()]) resume(node)
  }
  addEventListener('DOMContentLoaded', resumeAll, { once: true })
  addEventListener('online', resumeAll)
  document.addEventListener('visibilitychange', resumeAll)
  addEventListener('pageshow', () => { suspended = false; resumeAll() })
  addEventListener('pagehide', event => {
    if (event.persisted) {
      suspended = true
      return
    }
    leaving = true
    const first = pending.values().next().value
    if (first) notify(first, 'leaving', 'interrupted')
    pending.clear()
  })
  addEventListener('error', ({ target: node }) => {
    if (leaving || !node?.isConnected) return
    const kind = node.tagName === 'IMG' ? 'image' : node.tagName === 'SCRIPT' ? 'script'
      : node.tagName !== 'LINK' ? null : node.rel === 'stylesheet' ? 'style'
      : /^(preload|modulepreload)$/.test(node.rel) ? 'preload' : null
    if (!kind) return
    const source = node.currentSrc || node.src || node.href
    if (!source?.startsWith(location.origin + '/')) return
    const url = new URL(source)
    const path = url.pathname.replace(/^\/assets\//, '')
    const asset = url.pathname.startsWith('/assets/') && Object.hasOwn(files, path) ? files[path] : 'other'
    const phase = document.hidden || suspended ? 'hidden' : 'visible'
    // Preloads are only hints. The real consumer uses the original URL.
    const canRetry = asset !== 'other' && kind !== 'preload' && !node.srcset &&
      !node.integrity && /^\?v=[a-f0-9]{10}$/.test(url.search) &&
      (kind !== 'script' || path.endsWith('.js'))
    if (pending.get(node)?.timer) return
    // Navigation can abort several resources just before pagehide. Give the
    // lifecycle events a chance to arrive before retrying or reporting.
    const item = { asset, kind, phase, url, canRetry }
    pending.set(node, item)
    item.timer = setTimeout(() => { item.timer = null; resume(node) }, 180)
  }, true)
  dispatchEvent(new Event('nw2:recovery-ready'))
}
