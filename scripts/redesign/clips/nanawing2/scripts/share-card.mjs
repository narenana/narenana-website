// Run after render-replays.mjs to keep the share image in step with the hero.
import { readFileSync } from 'node:fs';
import { fileURLToPath } from 'node:url';
import { chromium } from './fixture-server.mjs';

const assets = new URL('../../../../../site/assets/', import.meta.url);
const data = (path, type) => 'data:' + type + ';base64,' + readFileSync(new URL(path, assets)).toString('base64');
const browser = await chromium.launch({ channel: 'chrome' });
try {
  const page = await browser.newPage({ viewport: { width: 1200, height: 630 } });
  await page.setContent(`<style>
    @font-face{font-family:Barlow;src:url(${data('family/BarlowCondensed-800.woff2', 'font/woff2')})}
    @font-face{font-family:DM;src:url(${data('family/DMSans-700.woff2', 'font/woff2')})}
    body{margin:0;color:white;background:linear-gradient(90deg,#07111bea,#07111ba3 31%,transparent 60%),
      linear-gradient(0deg,#07111be6,transparent 31%),url(${data('nanawing2/replays/alpine-turn.webp','image/webp')}) center/cover}
    main{padding-left:60px;display:flex;flex-direction:column;height:100vh;justify-content:center;align-items:start}
    div{font:30px DM;display:flex;align-items:center;gap:16px}
    img{border-radius:50%;width:56px}
    h1{font:normal 90px/.94 Barlow;text-transform:uppercase;margin:30px 0}
    span{display:block;font-size:.645em;color:#ff8500;margin-top:9px}
    p{margin:0;font:26px DM}
  </style><main><div><img src="${data('family/avatar.jpg','image/jpeg')}">Nanawing 2</div>
  <h1>Fly RC planes <span>free in your browser</span></h1>
  <p>No install, no login</p></main>`);
  await page.evaluate(() => document.fonts.ready);
  await page.screenshot({ path: fileURLToPath(new URL('nanawing2/alpine-share.jpg', assets)), quality: 92 });
} finally {
  await browser.close();
}
