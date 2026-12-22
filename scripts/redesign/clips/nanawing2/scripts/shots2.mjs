// Round 2 shots. Trace rows: [time, phase, leg, x, y, z, airspeed, pitch, bank, heading] at 30 Hz.
// Field: pilot at (10, 1.72, 8) facing -X; runway |x| < 9, z -69.5..85.5 (+Z = pilot's right);
// windsock (-12, 0, -10), 4.2 m pole. Only the eight selectable aircraft are filmed.
const wrap = (v) => Math.atan2(Math.sin(v), Math.cos(v));
const firstContact = (trace) => {
  let flown = false;
  for (const r of trace) {
    if (r[1] === 'flying') flown = true;
    else if (flown && (r[1] === 'rolling' || r[1] === 'landed' || r[1] === 'crashed')) return r[0];
  }
  return trace.at(-1)[0];
};
// Seamless-loop window: among starts on `leg` with z in [zMin, zMax], after `settle` s on the leg,
// choose the one whose state at start and start + duration match best (the crossfade then only
// blends the background).
export function loopPick({ leg, zMin, zMax, settle = 6 }) {
  return (trace, shot) => {
    const step = trace[1][0] - trace[0][0];
    const k = Math.round(shot.duration / step);
    const firstOnLeg = trace.find((r) => r[2] === leg)?.[0] ?? 0;
    let best = null;
    for (let i = 0; i + k < trace.length; i++) {
      const a = trace[i], b = trace[i + k];
      if (a[2] !== leg || b[2] !== leg || a[0] < firstOnLeg + settle) continue;
      if (a[5] < zMin || a[5] > zMax) continue;
      const cost =
        Math.abs(a[3] - b[3]) + Math.abs(a[4] - b[4]) +
        20 * (Math.abs(a[7] - b[7]) + Math.abs(a[8] - b[8]) + Math.abs(wrap(a[9] - b[9])));
      if (!best || cost < best.cost) best = { t: a[0], cost };
    }
    if (!best) throw Error('No loop window found');
    console.log(`  loop match cost ${best.cost.toFixed(3)} at t=${best.t}`);
    // Land on a frame boundary from launch.
    return Math.round(best.t * 30) / 30;
  };
}

// The hero flight: NanaTrainer takes off, turns back and makes a long, low pass down the strip
// (heading -Z, i.e. right-to-left for a camera facing -X) at 4.5 m.
const heroFlight = {
  aircraft: 'nanatrainer',
  land: false,
  // Turn-around stays inside the clear runway-extension corridor (|x| < 70) at 12 m; the descent
  // to 4.5 m starts only once established on the line.
  route: [
    { to: [0, 110], alt: 5 },
    { to: [28, 175], alt: 5, radius: 10 },
    { to: [-4, 0], line: Math.PI, alt: 5, align: [2, 0.08] },
    { to: [-4, -500], line: Math.PI, alt: 4.5 },
  ],
  maxSeconds: 80,
  duration: 10,
  loopFade: 1,
  // Established and level by t = 33 s (z = 22.6): over the next 10 s heading changes ~1 deg, height 1.4 cm.
  // The windsock passes ~2.4 s in.
  pick: () => 34.0,
};

const cands = {
  c1: { mode: 'chase', eye: [6, 3.0], dz: -14, screen: [0.4, 0.2], fov: 0.22 },
  c2: { mode: 'chase', eye: [6, 1.8], dz: -14, screen: [0.4, 0.15], fov: 0.22 },
  c3: { mode: 'chase', eye: [14, 2.0], dz: -12, screen: [0.4, 0.1], fov: 0.22 },
  c4: { mode: 'chase', eye: [3, 2.4], dz: -20, screen: [0.4, 0.2], fov: 0.17 },
  // Round 3 (owner, 14 Nov: "hero video needs to be better"): a wider lens close to the aircraft, so the strip and
  // the tree line move through the frame instead of a small aircraft hanging on a long lens against cloud.
  w1: { mode: 'chase', eye: [5, 1.3], dz: -8, screen: [0.3, 0.15], fov: 0.55, pin: true },
  w2: { mode: 'chase', eye: [7, 1.0], dz: -10, screen: [0.35, 0.2], fov: 0.45, pin: true },
  w3: { mode: 'chase', eye: [3, 2.6], dz: -7, screen: [0.25, 0.0], fov: 0.6, pin: true },
  t1: { mode: 'frame', eye: [10, 1.72, 8], widthFraction: 0.3, lead: 0.12, rate: 4, zoomRate: 1.5, minFov: 0.08, maxFov: 0.9 },
};
// The same flight with the pass at 2.5 m, for cameras close enough that the strip rushes through the frame.
const lowFlight = {
  ...heroFlight,
  route: [
    { to: [0, 110], alt: 5 },
    { to: [28, 175], alt: 5, radius: 10 },
    { to: [-4, 0], line: Math.PI, alt: 4, align: [2, 0.08] },
    { to: [-4, -500], line: Math.PI, alt: 2.5 },
  ],
  pick: () => 36.0,
};
const near = {
  n1: { flight: heroFlight, camera: { mode: 'chase', eye: [2, 5.0], dz: -5.5, screen: [0.2, 0.1], fov: 0.45, pin: true } },
  n2: { flight: lowFlight, camera: { mode: 'chase', eye: [3, 2.6], dz: -5.5, screen: [0.2, 0.15], fov: 0.45, pin: true } },
  h2: { flight: lowFlight, camera: { mode: 'chase', eye: [4, 1.9], dz: -4, screen: [0.35, 0.2], fov: 0.26, pin: true } },
  h3: { flight: lowFlight, camera: { mode: 'chase', eye: [5, 1.6], dz: -6, screen: [0.35, 0.25], fov: 0.3, pin: true } },
  n3: { flight: lowFlight, camera: { mode: 'chase', eye: [-2, 3.3], dz: 6, screen: [-0.1, -0.05], fov: 0.6, pin: true } },
};

// 4 Dec (owner: "add videos wherever possible, i still see lots of static images"): a fly-by per aircraft for the
// aircraft cards, and the sim's own pilot's-eye view with the radio in hand for the field pictures.
const SPAN = { 'sky-surfer': 1.5, nanatrainer: 1.6, nanajet: 1.1, nana3d: 0.94, nanasoar: 3, nanaedge: 2, nanadelta: 1.5, nanaracer: 1.0 };
const flyby = (id) => {
  const k = Math.max(1, SPAN[id] / 1.3);
  const alt = SPAN[id] >= 2 ? 4 : 3;
  return {
    ...lowFlight, aircraft: id,
    route: FAST.includes(id)
      ? [{ to: [0, 1600], line: 0, alt: 3.5 }]
      : [...lowFlight.route.slice(0, 3), { to: [-4, -600], line: Math.PI, alt }],
    maxSeconds: 100, duration: 4, loopFade: 0.5,
    pick: FAST.includes(id) ? loopPick({ leg: 0, zMin: 120, zMax: 700, settle: 4 }) : loopPick({ leg: 3, zMin: -500, zMax: 60, settle: 4 }),
    viewport: [1280, 720], out: [960, 540],
    camera: FAST.includes(id)
      ? { mode: 'chase', eye: [3.4, 1.8], dz: 2.6, screen: [-0.05, 0.05], fov: 0.36, pin: true }
      : { mode: 'chase', eye: [3.2 * k, 1.4 * k], dz: -2.6 * k, screen: [0.05, 0.05], fov: 0.34, pin: true },
  };
};
const FAST = ['nanajet', 'nanaracer'];
const IDS = ['sky-surfer', 'nanatrainer', 'nanajet', 'nana3d', 'nanasoar', 'nanaedge', 'nanadelta', 'nanaracer'];
export const SHOTS = {
  ...Object.fromEntries(IDS.map((id) => [`fly-${id}`, flyby(id)])),
  // The sim's own pilot camera with the transmitter in view: the NanaSurfer passes the pilot at 8 m.
  'pilot-view': {
    ...heroFlight, aircraft: 'sky-surfer', radio: true,
    route: [{ to: [0, 150], alt: 10 }, { to: [-20, 240], alt: 10, radius: 14 }, { to: [-5, 120], line: Math.PI, alt: 4.5, align: [3, 0.08] }, { to: [-5, -600], line: Math.PI, alt: 4.5 }],
    maxSeconds: 100, duration: 4, loopFade: 0,
    pick: (trace) => { const r = trace.find((x) => x[2] === 3 && x[5] < 30); if (!r) throw Error('no crossing'); return Math.round(r[0] * 30) / 30; },
    // The pilot turning his head to follow the model: eye at the pilot's spot, a fixed lens, smoothed aim.
    camera: { mode: 'frame', eye: [10, 1.72, 8], widthFraction: 0.15, lead: 0.17, rate: 7, minFov: 0.42, maxFov: 0.42 }, viewport: [1920, 1200], out: [1280, 800],
  },
  ...Object.fromEntries(Object.entries(near).map(([k, v]) => [`hero-${k}`, { ...v.flight, viewport: [1920, 1080], camera: v.camera }])),
  ...Object.fromEntries(Object.entries(cands).map(([k, camera]) => [`hero-${k}`, { ...heroFlight, viewport: [1920, 1080], camera }])),
  // 1. Round 3 hero (14 Nov): the NanaTrainer on a 2.5 m pass down the strip, filmed from a camera car 4 m to its
  //    side and 4 m ahead at head height, on a long lens: the aircraft fills about a seventh of the frame and the
  //    tree line, fence and hill sweep behind it. (Round 2 was a 4.5 m pass on a longer lens against cloud: a small
  //    aircraft and almost no movement.)
  hero: {
    ...lowFlight,
    pick: () => 34.5,
    viewport: [1920, 1080],
    camera: { mode: 'chase', eye: [4, 1.9], dz: -4, screen: [0.35, 0.1], fov: 0.26, pin: true },
  },
  // 2. The same pass, native portrait: aircraft centred in the upper part of the frame, above the page's copy.
  'hero-portrait': {
    ...lowFlight,
    pick: () => 34.5,
    viewport: [720, 1280],
    camera: { mode: 'chase', eye: [4, 1.9], dz: -4, screen: [0.0, 0.42], fov: 0.42, pin: true },
  },
  // 3. Take-off, the game's own pilot camera, rendered 1080p and downscaled to 720p.
  'takeoff-short': {
    aircraft: 'nanatrainer',
    land: false,
    maxSeconds: 12,
    duration: 3,
    loopFade: 0.5,
    pick: () => 0.4,
    camera: { mode: 'game' },
    viewport: [1920, 1080],
    out: [1280, 720],
  },
  // 4. Landing heading -Z (the background toward +Z is open field and sky; the usual +Z landing is
  //    framed against a hazy ridge). Same low turn-around as the hero, then the repo pilot's
  //    ordinary final/flare/rollout logic mirrored (finalDir -1). Pilot-station camera with a zoom
  //    that holds the aircraft at ~20% of frame width.
  landing: {
    aircraft: 'nanatrainer',
    route: [
      { to: [0, 110], alt: 5 },
      { to: [28, 175], alt: 5, radius: 10 },
      { to: [-1, 0], line: Math.PI, alt: 6, align: [2, 0.08] },
      { to: [0, -100] },
    ],
    gains: { finalDir: -1, touchdownZ: 20 },
    maxSeconds: 90,
    duration: 5.5,
    pick: (trace) => Math.round((firstContact(trace) - 3.9) * 30) / 30,
    camera: { mode: 'frame', eye: [10, 1.72, 8], widthFraction: 0.2, lead: 0.12, rate: 4, zoomRate: 1.5, minFov: 0.08, maxFov: 0.75 },
    viewport: [1920, 1080],
    out: [1280, 720],
  },
  // 5. NanaEdge (2 m aerobat) inside loop, side-on from the pilot station 30 m away, zoom holding
  //    the aircraft at ~22% of frame width. Turn-around at 30 m (its turns are wider than the clear
  //    corridor), then down to 15 m on a line 30 m out, loop abeam the pilot, level off.
  aerobatic: {
    aircraft: 'nanaedge',
    land: false,
    route: [
      { to: [0, 160], alt: 30 },
      { to: [60, 260], alt: 30, radius: 20 },
      { to: [-20, 0], line: Math.PI, alt: 30, align: [3, 0.1] },
      { to: [-20, 0], line: Math.PI, alt: 15, passZ: 22 },
      { loop: true, elevator: 0.6 },
      { loop: true, elevator: 0.6 },
      { to: [-20, -800], line: Math.PI, alt: 15 },
    ],
    maxSeconds: 110,
    duration: 8,
    loopFade: 0.5,
    pick: (trace) => {
      const a = trace.find((r) => r[2] === 4)?.[0];
      const b = trace.find((r) => r[2] === 6)?.[0];
      if (a === undefined || b === undefined) throw Error('no loop in trace');
      // Two loops back to back: from just before the first pull-up to just after the second
      // recovery, so the end (level, heading -Z, centred against sky) dissolves into the start.
      // Start at the pull-up and end ~1.1 s after the second loop, once level again, so the
      // end-to-start dissolve blends two level attitudes.
      const start = Math.round(a * 30) / 30;
      return { start, duration: Math.min(8 - 0.5, Math.round((b + 0.6 - start) * 30) / 30) };
    },
    // lead = 1 / rate cancels the aim smoothing's lag, so the aircraft stays centred on a long lens.
    camera: { mode: 'frame', eye: [10, 1.72, 8], widthFraction: 0.22, lead: 0.2, rate: 5, zoomRate: 2, minFov: 0.08, maxFov: 0.9 },
    viewport: [1920, 1080],
    out: [1280, 720],
  },
  // 6. NanaSoar (3 m powered sailplane) on a slow pass down the strip at 7 m, camera car well
  //    ahead and low so the long wing reads against the sky.
  soar: {
    aircraft: 'nanasoar',
    land: false,
    route: [
      { to: [0, 110], alt: 8 },
      { to: [24, 170], alt: 8, radius: 10 },
      { to: [-4, 0], line: Math.PI, alt: 8, align: [2, 0.08] },
      { to: [-4, -500], line: Math.PI, alt: 7 },
    ],
    gains: {},
    maxSeconds: 80,
    duration: 6,
    loopFade: 0.75,
    pick: loopPick({ leg: 3, zMin: -40, zMax: 60, settle: 5 }),
    camera: { mode: 'chase', eye: [5, 1.4], dz: -24, screen: [0.25, 0.15], fov: 0.24, pin: true },
    viewport: [1920, 1080],
    out: [1280, 720],
  },
  // 6b. NanaSoar slow pass seen from the pilot station: a line 60 m out at 12 m, the camera tracks
  //     smoothly and zooms to hold the 3 m wing at ~18% of frame width, so the sky pans behind it.
  soar2: {
    aircraft: 'nanasoar',
    land: false,
    route: [
      { to: [0, 110], alt: 10 },
      { to: [10, 175], alt: 12, radius: 12 },
      { to: [-50, 0], line: Math.PI, alt: 12, align: [2, 0.08] },
      { to: [-50, -500], line: Math.PI, alt: 12 },
    ],
    maxSeconds: 90,
    duration: 6,
    // Centre the window on the moment the glider is abeam the pilot (z = 8).
    pick: (trace) => {
      const r = trace.find((x) => x[2] === 3 && x[5] < 8);
      if (!r) throw Error('never abeam');
      return Math.round((r[0] - 3) * 30) / 30;
    },
    camera: { mode: 'frame', eye: [10, 1.72, 8], widthFraction: 0.18, lead: 0.25, rate: 4, zoomRate: 1.5, minFov: 0.08, maxFov: 0.75 },
    viewport: [1920, 1080],
    out: [1280, 720],
  },
  // 6c. NanaSoar, camera car raised to 4 m so a tree line drifts along the bottom of frame (the
  //     all-sky version reads as a still image).
  soar3: {
    aircraft: 'nanasoar',
    land: false,
    route: [
      { to: [0, 110], alt: 8 },
      { to: [24, 170], alt: 8, radius: 10 },
      { to: [-4, 0], line: Math.PI, alt: 8, align: [2, 0.08] },
      { to: [-4, -500], line: Math.PI, alt: 7 },
    ],
    maxSeconds: 80,
    duration: 6,
    loopFade: 0.75,
    pick: loopPick({ leg: 3, zMin: -40, zMax: 60, settle: 5 }),
    camera: { mode: 'chase', eye: [6, 4.0], dz: -20, screen: [0.3, 0.2], fov: 0.26, pin: true },
    viewport: [1920, 1080],
    out: [1280, 720],
  },
};





// 22 Dec: the same low pass at Alpine Ridge (run with CLIP_SITE=ridge): the glider club, the village and the pines.
SHOTS["ridge-pass"] = { ...SHOTS.hero, out: [1280, 720] };
