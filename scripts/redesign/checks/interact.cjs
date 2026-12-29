// BASE: the local Worker (`npx wrangler dev --local --ip 127.0.0.1 --port 8787`); override with BASE=...
const BASE = process.env.BASE || 'http://127.0.0.1:8787';
const { chromium, devices } = require('playwright');
const local = (r) => { const h = new URL(r.request().url()).hostname; return h === '127.0.0.1' ? r.continue() : r.abort(); };
async function realClick(p, sel) {
  const loc = p.locator(sel).first(); await loc.scrollIntoViewIfNeeded(); await p.waitForTimeout(400);
  const b = await loc.boundingBox(); const x = b.x + b.width / 2, y = b.y + b.height / 2;
  const ok = await p.evaluate(([x, y, sel]) => { const el = document.elementFromPoint(x, y); return !!el && !!el.closest(sel); }, [x, y, sel]);
  if (!ok) throw new Error('not hit-testable: ' + sel);
  await p.mouse.click(x, y);
}
(async () => {
  const b = await chromium.launch({ args: ['--mute-audio', '--autoplay-policy=no-user-gesture-required'] });
  const out = {};
  { // desktop homepage: map switcher
    const ctx = await b.newContext({ viewport: { width: 1440, height: 900 } }); await ctx.route('**/*', local);
    const p = await ctx.newPage(); await p.goto(BASE + '/', { waitUntil: 'domcontentloaded' });
    await realClick(p, '.pick[data-pick="desert"] h3 button'); await p.waitForTimeout(700);
    out.mapSwitch = await p.evaluate(() => ({ slide: document.querySelector('#maps .slide.on')?.dataset.slide, pressed: document.querySelector('.pick[data-pick="desert"] h3 button').getAttribute('aria-pressed'), moreVisible: getComputedStyle(document.querySelector('.pick[data-pick="desert"] .more')).display }));
    await realClick(p, '.pick[data-pick="parkland"] p'); await p.waitForTimeout(500);
    out.mapSwitchByCard = await p.evaluate(() => document.querySelector('#maps .slide.on')?.dataset.slide);
    await ctx.close();
  }
  { // The same landing, including a paused position, follows camera selection.
    const ctx = await b.newContext({ viewport: { width: 1440, height: 900 } }); await ctx.route('**/*', local);
    const p = await ctx.newPage(); await p.goto(BASE + '/nanawing2/', { waitUntil: 'domcontentloaded' });
    await realClick(p, '.hero a[href="#fly"]');
    const active = '#fly video:not([hidden])';
    await p.waitForFunction(s => document.querySelector(s)?.currentTime > .25, active);
    await realClick(p, '#fly .transport');
    const scrub = p.locator('#fly input[type=range]');
    await scrub.focus();
    await scrub.press('Home');
    await scrub.press('ArrowRight');
    await scrub.press('PageUp');
    const position = Number(await scrub.inputValue());
    await realClick(p, '#fly .angles button:nth-child(2)');
    await p.waitForFunction(s => document.querySelector(s)?.readyState >= 2, active);
    const paused = await p.locator(active).evaluate(v => ({ time: v.currentTime, paused: v.paused }));
    if (!paused.paused || !position || Math.abs(position - paused.time) > .05) throw Error('Camera lost paused playhead');
    await realClick(p, '#fly .transport');
    await realClick(p, '#fly .angles button:nth-child(3)');
    await p.waitForFunction(s => document.querySelector(s)?.readyState >= 2, active);
    out.clipSwitch = await p.locator('#fly video').evaluateAll(videos => videos.map(v => ({
      visible: !v.hidden, playing: !v.paused, src: v.currentSrc.split('/').pop(),
    })));
    if (out.clipSwitch.some((v, i) => v.visible !== (i === 2) || v.playing !== v.visible)) throw Error('Unexpected camera playback');
    await realClick(p, '#gallery .notice a');
    if (!await p.locator('details#sharing').evaluate(el => el.open)) throw Error('Sharing guidance did not open');
    await realClick(p, '.jump a[href="#landing"]');
    await realClick(p, '#landing a[href="#grades"]');
    if (!await p.locator('details#grades').evaluate(el => el.open)) throw Error('Landing grade targets did not open');
    await ctx.close();
  }
  { // phone /nanawing2/: phone CTA opens the share dialog
    const ctx = await b.newContext({ ...devices['iPhone 13'] }); await ctx.route('**/*', local);
    const p = await ctx.newPage(); await p.goto(BASE + '/nanawing2/', { waitUntil: 'domcontentloaded' }); await p.waitForTimeout(1500);
    out.phoneButtons = await p.evaluate(() => ({ send: getComputedStyle(document.querySelector('.hero button.only-phone')).display, fly: getComputedStyle(document.querySelector('.hero a.only-wide')).display }));
    await p.evaluate(() => scrollTo(0, 0));
    const btn = p.locator('.hero button.only-phone'); const bb = await btn.boundingBox();
    await p.touchscreen.tap(bb.x + bb.width / 2, bb.y + bb.height / 2); await p.waitForTimeout(600);
    out.shareDialogOpen = await p.evaluate(() => !!document.getElementById('nn-share-dialog')?.open);
    out.shareUrl = await p.evaluate(() => document.getElementById('nn-share-url')?.value);
    out.ctaInFirstScreen = bb.y + bb.height <= 664;
    await p.keyboard.press('Escape');
    await p.locator('#landing [data-phone-share]').tap();
    if (await p.locator('#nn-share-url').inputValue() !== 'https://nanawing2.narenana.com/?play&challenge=landing&aircraft=nanatrainer') throw Error('Missing challenge in phone share link');
    await ctx.close();
  }
  { // reduced motion: no clip downloads at all
    const ctx = await b.newContext({ viewport: { width: 1440, height: 900 }, reducedMotion: 'reduce' }); await ctx.route('**/*', local);
    const p = await ctx.newPage(); const media = [];
    p.on('request', (r) => { if (/\.(mp4|webm)/.test(r.url())) media.push(r.url().split('/').pop()); });
    await p.goto(BASE + '/nanawing2/', { waitUntil: 'domcontentloaded' });
    for (let y = 0; y < 8000; y += 500) { await p.evaluate((y) => scrollTo(0, y), y); await p.waitForTimeout(150); }
    out.reducedMotionVideoRequests = media.length;
    if (media.length) throw Error('Reduced motion should show posters only');
    await ctx.close();
  }
  { // homepage first screen on a 1366x768 laptop and a phone: primary CTA fully visible
    for (const [name, opts] of [['laptop', { viewport: { width: 1366, height: 768 } }], ['phone', devices['iPhone 13']]]) {
      const ctx = await b.newContext(opts); await ctx.route('**/*', local);
      const p = await ctx.newPage(); await p.goto(BASE + '/', { waitUntil: 'domcontentloaded' }); await p.waitForTimeout(1200);
      out['homeCta_' + name] = await p.evaluate(() => { const r = document.querySelector('.hero .btn-primary').getBoundingClientRect(); return { bottom: Math.round(r.bottom), vh: innerHeight, visible: r.bottom <= innerHeight && r.top >= 0 }; });
      await ctx.close();
    }
  }
  console.log(JSON.stringify(out, null, 1));
  await b.close();
})();
