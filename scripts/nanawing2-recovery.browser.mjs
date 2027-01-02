// Run with node scripts/nanawing2-recovery.browser.mjs. PLAYWRIGHT_MODULE may point
// to another checkout's absolute node_modules/playwright path. No servers needed.
import assert from 'node:assert/strict';
import { existsSync } from 'node:fs';
import { createRequire } from 'node:module';
import { join } from 'node:path';
import { after, test } from 'node:test';

const { chromium } = createRequire(import.meta.url)(process.env.PLAYWRIGHT_MODULE || 'playwright');
const chrome = process.env.CHROME || 'C:/Program Files/Google/Chrome/Application/chrome.exe';
const browser = await chromium.launch({ headless: true, executablePath: existsSync(chrome) ? chrome : undefined });
after(() => browser.close());

const origin = 'http://127.0.0.1:8787';
const site = join(import.meta.dirname, '../site');
const gallery = '/nanawing2/gallery/';
const home = '/nanawing2/';
const tests = [
  [gallery, 'nanawing2/gallery.js'],
  [gallery, 'nanawing2/gallery.css'],
  [gallery, 'nanawing2/fleet-26/nanaedge.webp'],
  [gallery, 'family/nw2-links.js'],
  [gallery, 'family/share.css'],
  [home, 'nanawing2/home.js'],
  [home, 'nanawing2/home.css'],
  [home, 'night.js'],
  [gallery, 'nanawing2/gallery.js', 'after manual reload'],
  [gallery, 'night.js', 'by keeping the viewer visible'],
  [gallery, 'nanawing2/gallery.js', 'after reconnecting'],
];

for (const [path, file, persistent] of tests) {
  test(`${file} recovers ${persistent || 'on the first retry'}`, async t => {
    const page = await browser.newPage({ reducedMotion: 'reduce', serviceWorkers: 'block' });
    t.after(() => page.close());
    page.setDefaultTimeout(6000);
    const failed = '/assets/' + file;
    const manualReload = persistent === 'after manual reload';
    const reconnect = persistent === 'after reconnecting';
    const requests = new Map();
    const ridge = '/assets/nanawing2/field-ridge.webp';
    const ridgeConsumers = [];
    const errors = [];
    let frames = 0, visits = 0;
    page.on('pageerror', error => errors.push(error.message));
    await page.route('**/*', route => {
      const url = new URL(route.request().url());
      if (url.href === 'http://127.0.0.1:8789/watch?flightServer') {
        frames++;
        return route.fulfill({ contentType: 'text/html', body:
          `<script>parent.postMessage({type:'nanawing2:gallery',view:'list',height:450}, '${origin}')</script>` });
      }
      if (url.origin === origin && url.pathname === path) {
        visits++;
        return route.fulfill({ path: join(site, path, 'index.html') });
      }
      if (url.origin !== origin || !url.pathname.startsWith('/assets/')) {
        errors.push(url.href);
        return route.abort();
      }
      const attempts = requests.get(url.pathname) || [];
      if (url.pathname === ridge) ridgeConsumers.push(route.request().headers().referer);
      attempts.push(url.href);
      requests.set(url.pathname, attempts);
      if (url.pathname === failed && visits === 1 && ((persistent && !reconnect) || attempts.length === 1)) {
        return route.abort('connectionreset');
      }
      return route.fulfill({ path: join(site, url.pathname) });
    });

    function checkRequests() {
      assert.equal(visits, 1);
      const attempts = requests.get(failed);
      assert.ok(attempts, 'Missing request for ' + failed);
      assert.match(attempts[0], /\?v=[a-f0-9]{10}$/);
      assert.deepEqual(attempts, [attempts[0], attempts[0] + '&retry=1']);
      for (const [asset, urls] of requests) {
        if (asset === failed) continue;
        // Routing disables Chrome's cache. The preload and late CSS background
        // can each request the same ridge URL once, without any recovery retry.
        if (file === 'nanawing2/gallery.css' && asset === ridge && urls.length === 2) {
          assert.deepEqual(ridgeConsumers, [origin + path, attempts[1]]);
          assert.equal(urls[0], urls[1]);
        } else assert.equal(urls.length, 1, asset);
      }
    }

    if (reconnect) {
      await page.addInitScript(() => {
        Object.defineProperty(navigator, 'onLine', { value: false, configurable: true });
      });
    } else if (persistent) {
      await page.clock.install();
      await page.addInitScript(() => addEventListener('nw2:asset', e => {
        if (e.detail.retry === 'failed') window.retryFailed = true;
      }));
    }
    await page.goto(origin + path);
    if (reconnect) {
      await page.getByRole('button', { name: 'Try again' }).waitFor();
      assert.equal(requests.get(failed).length, 1);
      await page.evaluate(() => {
        delete navigator.onLine;
        window.dispatchEvent(new Event('online'));
      });
    } else if (persistent) {
      await page.waitForFunction(() => window.retryFailed);
      await page.clock.fastForward(30000);
    }
    if (manualReload) {
      assert.equal(await page.locator('.loading').isVisible(), false);
      assert.equal(frames, 0);
      checkRequests();
      await page.getByRole('button', { name: 'Try again' }).click();
    }
    if (path === gallery) {
      await page.locator('.viewer[data-view="list"] iframe').waitFor();
      if (file === 'family/nw2-links.js' || file === 'family/share.css') {
        assert.equal(requests.has('/assets/family/share.js'), false);
        await page.locator('dialog#nn-share-dialog').waitFor({ state: 'attached' });
        await page.waitForFunction(() => getComputedStyle(document.querySelector('#nn-share-dialog')).paddingTop === '25px');
        await page.getByRole('button', { name: 'Share the gallery' }).click();
        await page.locator('dialog#nn-share-dialog[open]').waitFor();
        await page.keyboard.press('Escape');
      }
      await page.waitForFunction(() => document.querySelector('.flight-intro img').naturalWidth > 0);
      await page.locator('.loading').waitFor({ state: 'hidden' });
      assert.equal(frames, 1);
    } else {
      await page.waitForFunction(() => getComputedStyle(document.querySelector('.playback')).display === 'flex');
      const skim = page.getByRole('button', { name: 'Skim' });
      await skim.click();
      assert.equal(await skim.getAttribute('aria-pressed'), 'true');
      await page.locator('body.is-scrolled').waitFor();
    }
    await page.waitForFunction(() => [...document.styleSheets].filter(s => s.href).length >= 5);
    const styles = await page.evaluate(() => [...document.styleSheets].filter(s => s.href)
      .map(s => new URL(s.href).pathname.split('/').pop()));
    assert.deepEqual(styles, ['fonts.css', 'shell.css', 'night.css', path === gallery ? 'gallery.css' : 'home.css', 'share.css']);
    assert.deepEqual(errors, []);
    if (manualReload) assert.equal(visits, 2);
    else checkRequests();
  });
}
