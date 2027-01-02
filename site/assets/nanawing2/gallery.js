// Keep all flight requests, viewer credentials and likes on the simulator origin.
// Only accept layout changes from the one public viewer we embed.
(() => {
  const frame = document.querySelector('iframe[data-viewer]');
  const viewer = frame.parentElement;
  const error = viewer.querySelector('.unavailable');
  const local = ['localhost', '127.0.0.1', '127.0.0.2'].includes(location.hostname);
  const url = new URL(local ? 'http://127.0.0.1:8789/watch?flightServer' : frame.dataset.viewer);
  // Preview embeds use the isolated Nanawing 2 gallery. Its /watch route
  // checks the parent before allowing the frame or posting layout messages.
  if (!local && location.origin !== 'https://www.narenana.com') {
    const build = frame.dataset.viewerPreview;
    url.hostname = /^[a-f0-9]{8}$/.test(build)
      ? build + '.nanawing2.pages.dev'
      : 'codex-staging-sentry-nw2.nanawing2.pages.dev';
    url.searchParams.set('embedOrigin', location.origin);
  }
  let previous, returnY = 0, timer;

  window.addEventListener('message', ({ source, origin, data }) => {
    if (source !== frame.contentWindow || origin !== url.origin ||
        data?.type !== 'nanawing2:gallery' || !['list', 'player'].includes(data.view) ||
        !Number.isInteger(data.height) || data.height <= 0 || data.height > 24000) return;
    clearTimeout(timer);
    error.hidden = true;
    delete viewer.dataset.loading;
    delete viewer.dataset.error;
    if (previous === 'list' && data.view === 'player') returnY = window.scrollY;
    viewer.dataset.view = data.view;
    frame.style.height = data.height + 'px';
    if (previous && previous !== data.view) {
      if (data.view === 'player') frame.scrollIntoView({ block: 'start' });
      else window.scrollTo(0, returnY);
    }
    previous = data.view;
  });

  // A background tab can suspend the viewer before it posts its first layout.
  function stopWaiting() { clearTimeout(timer); }
  function watchFrame() {
    stopWaiting();
    if (document.hidden || !('loading' in viewer.dataset)) return;
    timer = setTimeout(() => {
      delete viewer.dataset.loading;
      viewer.dataset.error = '';
      error.hidden = false;
      if (navigator.onLine) window.dispatchEvent(new Event('nw2:embed-timeout'));
    }, 15000);
  }
  document.addEventListener('visibilitychange', watchFrame);
  window.addEventListener('pagehide', stopWaiting);
  window.addEventListener('pageshow', event => { if (event.persisted) watchFrame(); });
  function load() {
    error.hidden = true;
    viewer.dataset.loading = '';
    delete viewer.dataset.error;
    previous = undefined;
    watchFrame();
    frame.src = url.href;
  }
  error.querySelector('button').addEventListener('click', () => {
    window.dispatchEvent(new Event('nw2:embed-retry'));
    load();
  });
  load();
})();
