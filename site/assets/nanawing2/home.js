// The three cameras show the same six seconds. Seek the chosen view to the
// playhead, including when paused, without fetching the other angles up front.
(() => {
  const reduce = matchMedia('(prefers-reduced-motion: reduce)');
  const autoplay = () => !reduce.matches && !navigator.connection?.saveData;
  for (const film of document.querySelectorAll('[data-film]')) {
    const videos = [...film.querySelectorAll('video')];
    const toggle = film.querySelector('.transport');
    const buttons = [...film.querySelectorAll('.angles button')];
    const seek = film.querySelector('input[type=range]');
    const playLabel = toggle.getAttribute('aria-label');
    let current = videos[0];
    let visible = false;
    let running = autoplay();
    let position = 0;
    let started = false;

    function showState() {
      const playing = !current.paused;
      toggle.classList.toggle('playing', playing);
      toggle.setAttribute('aria-label', playing ? playLabel.replace('Play', 'Pause') : playLabel);
    }

    function load() {
      started = true;
      const source = current.querySelector('source');
      if (source.hasAttribute('src')) return;
      source.src = source.dataset.src;
      current.muted = true;
      current.preload = 'auto';
      current.load();
    }

    function update() {
      if (!running || !visible || document.hidden) {
        current.pause();
      } else {
        load();
        current.play().catch(error => {
          showState();
          // Camera switches and browser autoplay policy are normal.
          if (error?.name !== 'AbortError' && error?.name !== 'NotAllowedError') {
            window.dispatchEvent(new Event('nw2:media'));
          }
        });
      }
    }

    for (const video of videos) {
      video.addEventListener('play', showState);
      video.addEventListener('pause', showState);
      if (!seek) continue;
      video.addEventListener('loadedmetadata', () => {
        if (video !== current) return;
        seek.max = video.duration;
        video.currentTime = position;
      });
      video.addEventListener('timeupdate', () => {
        if (video !== current || video.readyState < 1 || video.seeking) return;
        position = video.currentTime;
        seek.value = position;
      });
    }
    toggle.hidden = false;
    toggle.addEventListener('click', () => {
      visible = true;
      running = current.paused;
      update();
    });
    if (seek) {
      film.querySelector('.playback').hidden = false;
      seek.addEventListener('input', () => {
        running = false;
        current.pause();
        position = seek.valueAsNumber;
        load();
        if (current.readyState >= 1) current.currentTime = position;
      });
      buttons.forEach((button, index) => button.addEventListener('click', () => {
        if (current === videos[index]) return;
        if (current.readyState >= 1) position = current.currentTime;
        current.pause();
        current.hidden = true;
        current = videos[index];
        current.hidden = false;
        buttons.forEach(b => b.setAttribute('aria-pressed', String(b === button)));
        if (started) load();
        if (current.readyState >= 1) current.currentTime = position;
        showState();
        update();
      }));
    }
    if ('IntersectionObserver' in window) {
      new IntersectionObserver(([entry]) => {
        visible = entry.isIntersecting && entry.intersectionRatio >= .15;
        update();
      }, { threshold: [0, .15] }).observe(film);
    }
    document.addEventListener('visibilitychange', update);
    reduce.addEventListener?.('change', () => {
      if (reduce.matches) {
        running = false;
        update();
      }
    });
  }

  // Open a linked answer even when the visitor follows the same hash twice.
  function openAnswer() {
    const answer = document.querySelector('.faq details:target');
    if (answer) answer.open = true;
  }
  addEventListener('hashchange', openAnswer);
  for (const link of document.querySelectorAll('main a[href^="#"]')) {
    const answer = document.getElementById(link.hash.slice(1));
    if (answer?.matches('.faq details')) link.addEventListener('click', () => { answer.open = true; });
  }
  openAnswer();
})();
