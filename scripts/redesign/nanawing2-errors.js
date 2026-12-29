// Inlined only on the Nanawing 2 website pages. Never send an error object,
// message, URL, stack, flight, or visitor identifier.
(() => {
  if (location.origin !== 'https://www.narenana.com' || navigator.webdriver ||
      /bot|spider|crawler|headless|playwright|puppeteer|lighthouse/i.test(navigator.userAgent)) return;
  const page = location.pathname === '/nanawing2/gallery/' ? 'gallery' : 'home';
  const seen = new Set();
  function report(kind) {
    if (!navigator.onLine || seen.has(kind) || seen.size >= 6) return;
    seen.add(kind);
    try {
      fetch('/nanawing2/errors', {
        method: 'POST', headers: { 'content-type': 'application/json' },
        body: JSON.stringify({ page, kind }), credentials: 'omit',
        mode: 'same-origin', referrerPolicy: 'origin', redirect: 'error', keepalive: true
      }).catch(() => {});
    } catch { /* Reporting must never interrupt playback. */ }
  }
  addEventListener('error', event => {
    const target = event.target;
    if (target === window) {
      if (event.filename && !event.filename.startsWith(location.origin + '/')) return;
      if (event.error || event.filename) report('exception');
      return;
    }
    const src = target?.currentSrc || target?.src || target?.href;
    if (!src?.startsWith(location.origin + '/assets/')) return;
    if (target.tagName === 'VIDEO' || target.tagName === 'SOURCE') {
      if (target.error?.code !== 1) report('media');
    } else if (target.tagName === 'IMG') report('image');
    else if (target.tagName === 'LINK') report('style-or-preload');
    else if (target.tagName === 'SCRIPT') report('script');
  }, true);
  addEventListener('unhandledrejection', event => {
    if (event.reason?.name !== 'AbortError') report('rejection');
  });
  addEventListener('nw2:media', () => report('media'));
  if (page === 'gallery') {
    addEventListener('nw2:embed-timeout', () => report('embed-timeout'));
    addEventListener('nw2:embed-retry', () => report('embed-retry'));
  }
})();
