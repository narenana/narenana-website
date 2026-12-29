// Regenerate the Nanawing 2 homepage media. See REPLAYS.md for inputs and commands.
import { execFileSync } from 'node:child_process';
import { existsSync, mkdirSync, mkdtempSync, readFileSync, rmSync, writeFileSync } from 'node:fs';
import { tmpdir } from 'node:os';
import { join, resolve, sep } from 'node:path';
import { fileURLToPath, pathToFileURL } from 'node:url';
import { parseArgs } from 'node:util';
import { deserialize } from 'node:v8';

const { values } = parseArgs({ options: {
  only: { type: 'string', default: 'all' }, tapes: { type: 'string' }, vertical: { type: 'string' },
} });
if (!['all', 'hero', 'lesson', 'vertical'].includes(values.only)) throw Error('Unknown --only selection');
if (values.only === 'vertical' && !values.vertical) throw Error('Provide --vertical=<source video>');
const selected = name => values.only === 'all' || values.only === name;
const tapes = values.tapes && resolve(values.tapes);
const vertical = values.vertical && resolve(values.vertical);
const output = fileURLToPath(new URL('../../../../../site/assets/nanawing2/replays/', import.meta.url));
const fps = 25;
mkdirSync(output, { recursive: true });

function encode(name, input, filter, preset, crf, limits = []) {
  execFileSync('ffmpeg', ['-hide_banner', '-loglevel', 'error', '-y', ...input, '-vf', filter,
    '-an', '-c:v', 'libx264', '-preset', preset, '-crf', String(crf), ...limits,
    '-pix_fmt', 'yuv420p', '-movflags', '+faststart', join(output, name + '.mp4')]);
}

function poster(name, input, filter, quality) {
  execFileSync('ffmpeg', ['-hide_banner', '-loglevel', 'error', '-y', '-i', input,
    '-vf', filter, '-frames:v', '1', '-c:v', 'libwebp', '-quality', String(quality),
    '-pix_fmt', 'yuv420p', join(output, name + '.webp')]);
}

// Use the game's ordinary closed-loop pilot and recorder when the original tapes are unavailable.
async function makeTape(aircraft, repo) {
  const load = file => import(pathToFileURL(join(repo, file)).href);
  const { flyPoweredCircuit } = await load('scripts/powered-fleet-pilot.mjs');
  const { ORIGINAL_PILOT_GAINS } = await load('scripts/original-fleet-study.mjs');
  const { PhysicsTrial } = await load('lib/physics-trial.ts');
  const { FlightEnvironment } = await load('lib/environment.ts');
  const { fieldHeight, FIELD_TERRAIN } = await load('lib/field-terrain.ts');
  const { TapeRecorder } = await load('lib/flight-tape.ts');
  const flight = flyPoweredCircuit({ aircraft, wind: [0, 0, 0], keep: true, gains: ORIGINAL_PILOT_GAINS[aircraft] });
  const trial = new PhysicsTrial();
  trial.setAircraft(aircraft);
  trial.select(flight.physics);
  const m = trial.model;
  m.reset();
  m.environment = new FlightEnvironment(fieldHeight, FIELD_TERRAIN);
  m.environment.setScenery('high');
  m.environment.wind.set(0, 0, 0);
  m.wind.set(0, 0, 0);
  m.prepareResources();
  m.launch();
  const camera = {
    position: { x: 10, y: 1.72, z: 8 }, getTarget: () => m.position,
    get fov() { return Math.max(.18, Math.min(.84, 12 / Math.hypot(m.position.x - 10, m.position.y - 1.72, m.position.z - 8))); },
  };
  const commands = flight.log.commands;
  const recorder = new TapeRecorder({ aircraft, physics: flight.physics, site: 'club', moment: 'afternoon',
    activity: 'free-flight' }, m, commands[0], camera, false);
  recorder.summary.gallery = true;
  for (const [i, command] of commands.entries()) {
    // Preserve the source tape's final dive, well after the hero excerpt.
    const c = aircraft === 'nanaedge' && i > 43 * 120
      ? { throttle: .2, elevator: -.65, aileron: .13, rudder: 0 } : command;
    m.step(1 / 120, c);
    recorder.step(m, c, camera, false);
    if (m.phase === 'landed' || m.phase === 'crashed') break;
  }
  return recorder.snapshot();
}

// Only the in-memory marketing bundle gets the wider canvas and off-centre tracking shot.
async function bundle(repo, build) {
  const lib = join(repo, 'lib');
  const size = 'exporting ? 1280 : 800';
  const aim = 'aimPilotCamera(camera, shot.target);';
  const src = readFileSync(join(lib, 'reel-stage.ts'), 'utf8');
  if (!src.includes(size) || !src.includes(aim)) throw Error('Recheck camera hooks in reel-stage.ts');
  const contents = src.replace(size, 'window.shotConfig.width').replace(aim, aim + `
    const c = window.shotConfig;
    if (c.az != null) {
      const az = Math.atan2(velocity.x, velocity.z) + c.az * Math.PI / 180;
      const from = new Vector3(Math.sin(az) * c.d, c.elev, Math.cos(az) * c.d);
      camera.position.copyFrom(model.root.position.add(from));
      camera.fov = .60;
      const right = Vector3.Cross(Vector3.Up(), from.scale(-1).normalize()).normalize();
      const shift = (2 * .709 - 1) * from.length() * Math.tan(camera.fov / 2) * surface.width / surface.height;
      aimPilotCamera(camera, model.root.position.subtract(right.scale(shift)));
    }`);
  const result = await build({ stdin: { contents, loader: 'ts', resolveDir: lib }, bundle: true,
    format: 'iife', globalName: 'NW', write: false, define: { 'process.env.NODE_ENV': '"production"' } });
  return result.outputFiles[0].text;
}

async function capture(browser, script, repo, frames, hero) {
  const aircraft = hero ? 'nanaedge' : 'nanatrainer';
  const tape = tapes ? deserialize(readFileSync(join(tapes, 'demo-' + aircraft + '.bin'))) : await makeTape(aircraft, repo);
  if (tape.aircraft !== aircraft || !(tape.duration >= (hero ? 17.55 : 84.76))) throw Error('Unexpected tape for ' + aircraft);
  tape.site = hero ? 'ridge' : 'club';
  tape.moment = hero ? 'afternoon' : 'daylight';
  tape.chunks = tape.chunks.map(chunk => Array.from(chunk));
  const page = await browser.newPage();
  const root = join(repo, 'public');
  // Stay local. Only the landing page's synthetic document and game assets exist here.
  const origin = 'http://127.0.0.1';
  await page.route('**/*', route => {
    const url = new URL(route.request().url());
    if (url.origin !== origin) return route.abort();
    if (url.pathname === '/') return route.fulfill({ contentType: 'text/html', body: '<body></body>' });
    const path = resolve(root, '.' + decodeURIComponent(url.pathname));
    return path.startsWith(root + sep) && existsSync(path) ? route.fulfill({ path }) : route.abort();
  });
  await page.goto(origin);
  await page.addScriptTag({ content: script });
  await page.evaluate(async t => {
    localStorage.setItem('nw.tier', 'high');
    t.chunks = t.chunks.map(c => new Float32Array(c));
    window.shotConfig = {};
    const stage = await window.NW.createReelStage(t, new AbortController().signal);
    const target = document.createElement('canvas');
    const radio = t.aircraft === 'nanatrainer';
    if (radio) await stage.prepareRadio();
    window.capture = shot => {
      window.shotConfig = shot;
      const edit = { start: 0, end: t.duration, angle: shot.angle || 'chase', vertical: false, telemetry: false, radio };
      for (let i = 0; i < (shot.warm ? 3 : 1); i++) stage.draw(target, shot.time, edit, true);
      return target.toDataURL('image/jpeg', .97).split(',')[1];
    };
  }, tape);
  const path = (name, i) => join(frames, name + '-' + String(i).padStart(3, '0') + '.jpg');
  const sequence = name => ['-framerate', String(fps), '-i', path(name, '%03d')];
  async function frame(name, i, shot) {
    const jpeg = await page.evaluate(c => window.capture(c), shot);
    writeFileSync(path(name, i), Buffer.from(jpeg, 'base64'));
  }
  if (hero) {
    const name = 'alpine-turn';
    for (let i = 0; i <= 200; i++) {
      const f = i / 200;
      await frame(name, i, { time: 9.6 + 7.95 * f, az: 53 - 21 * f, elev: -.41 + .1 * f,
        d: 3.92 - .18 * Math.sin(f * Math.PI), width: 1920, warm: i === 0 });
    }
    const grade = 'eq=gamma=1.12:saturation=1.08';
    encode(name, sequence(name), 'scale=1600:900:flags=lanczos,' + grade, 'medium', 25, ['-maxrate', '3600k', '-bufsize', '5400k']);
    poster(name, path(name, 63), grade, 87);
  } else {
    const grade = 'eq=gamma=1.07';
    for (const angle of ['wingman', 'skim', 'pilot']) {
      for (let i = 0; i < 160; i++) {
        await frame(angle, i, { angle, time: 78.4 + i / fps, width: 1120, warm: i === 0 });
      }
      encode(angle, sequence(angle), 'scale=960:540:flags=lanczos,' + grade, 'slow', 25,
        ['-g', '25', '-maxrate', '2450k', '-bufsize', '3100k']);
      poster(angle, path(angle, 57), grade, 83);
    }
    for (const [i, time] of [0, 2, 3.7, 4.4, 5].entries()) {
      await frame('takeoff', i, { angle: 'pilot', time, width: 1600, warm: true });
    }
    poster('takeoff', path('takeoff', 4), 'scale=1280:720:flags=lanczos,' + grade, 82);
  }
  await page.close();
}

if (selected('vertical') && vertical) {
  const size = 'scale=504:896:flags=lanczos';
  encode('vertical', ['-i', vertical], size + ',fps=25', 'slow', 23);
  poster('vertical', vertical, size, 83);
}
if (selected('hero') || selected('lesson')) {
  const { REPO, repoRequire, chromium } = await import('./fixture-server.mjs');
  const repo = resolve(REPO);
  process.chdir(repo); // The circuit pilot reads its fixtures relative to the simulator root.
  const script = await bundle(repo, repoRequire('esbuild').build);
  const frames = mkdtempSync(join(tmpdir(), 'nanawing2-replays-'));
  let browser;
  try {
    browser = await chromium.launch({ channel: 'chrome', args: ['--enable-unsafe-swiftshader'] });
    if (selected('hero')) await capture(browser, script, repo, frames, true);
    if (selected('lesson')) await capture(browser, script, repo, frames, false);
  } finally {
    await browser?.close();
    rmSync(frames, { recursive: true, force: true });
  }
}
