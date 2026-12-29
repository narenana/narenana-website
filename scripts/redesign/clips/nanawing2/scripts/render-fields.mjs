// Run node scripts/redesign/clips/nanawing2/scripts/render-fields.mjs from the website.
// Set NW2_REPO if the simulator checkout is not a sibling named nanawing2.
// Capture the game canvas directly in Chrome, then downsample for the two site cards.
import { fileURLToPath } from 'node:url';
import { buildFixture, chromium, repoRequire, serveFixture } from './fixture-server.mjs';

const sharp = repoRequire('sharp');
const shots = [
  { site: 'club', light: 'afternoon', eye: [-18, 5.6, -16], target: [19, 2, 1], fov: 0.62, wind: [0, 0, -5], time: 4 },
  { site: 'ridge', light: 'daylight', eye: [11, 5, -12], target: [88, 49, 610], fov: 0.45, wind: [1, 0, -6], time: 4 },
];

await buildFixture({ force: true });
const { server, base, url } = await serveFixture();
let browser;
try {
  browser = await chromium.launch({ channel: 'chrome', args: ['--mute-audio'] });
  const page = await browser.newPage({ viewport: { width: 2560, height: 1440 } });
  await page.route('**/*', route => route.request().url().startsWith(base) ? route.continue() : route.abort());

  for (const shot of shots) {
    await page.goto(`${url}?tier=ultra&site=${shot.site}&light=${shot.light}`, { timeout: 120000 });
    await page.waitForFunction(() => window.ready, null, { timeout: 120000 });
    const png = await page.evaluate(async ({ eye, target, fov, wind, time }) => {
      const s = window.sim;
      s.engine.setHardwareScalingLevel(1);
      s.aircraft.root.setEnabled(false);
      s.scene.getTransformNodeByName('RadioMaster-style transmitter')?.setEnabled(false);
      s.sceneryTime = time;
      s.updateFieldMotion();
      s.environment.wind.set(...wind);
      s.updateWindsock(time, time);
      s.camera.position.set(...eye);
      s.camera.setTarget(new window.geometry.Vector3(...target));
      s.camera.fov = fov;
      // Let shadows and temporal filtering settle before reading the canvas.
      for (let i = 0; i < 6; i++) {
        s.scene.render();
        await new Promise(requestAnimationFrame);
      }
      s.scene.render();
      return s.engine.getRenderingCanvas().toDataURL('image/png').split(',')[1];
    }, shot);
    const output = new URL(`../../../../../site/assets/nanawing2/field-${shot.site}.webp`, import.meta.url);
    await sharp(Buffer.from(png, 'base64')).resize(1920, 1080).webp({ quality: 85, effort: 6 }).toFile(fileURLToPath(output));
  }
} finally {
  await browser?.close();
  await server.close();
}
