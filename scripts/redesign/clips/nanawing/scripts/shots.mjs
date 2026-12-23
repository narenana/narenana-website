// Shot definitions. `opts` go to window.__clipSetup (pageRuntime.js); `extras` is page-side code (a string, evaluated in
// the page) with optional start / target / camera hooks. Frames: 30 fps; `loopFrames` extra frames are rendered past
// the end and cross-faded into the head of the clip by encode.mjs so the loop has no seam.

// Fast-forward the world (no rendering, exact 1/30 s steps) until a named mesh is within r m of (x, z).
const waitNear = async ({ actor, near, maxFrames = 9000 }) => {
  const d = window.__dbg;
  for (let i = 0; i < maxFrames; i++) {
    const n = d.scene.getMeshByName(actor);
    if (n && Math.hypot(n.position.x - near[0], n.position.z - near[1]) < near[2]) return { frames: i, at: [n.position.x, n.position.y, n.position.z].map((v) => +v.toFixed(1)) };
    window.__clock.advance(1000 / 30);
    d.engine.beginFrame(); d.scene.onBeforeRenderObservable.notifyObservers(d.scene); d.engine.endFrame();
  }
  return "never reached";
};

// Station-keeping beside freight train 0 of the south loop (stock0 = loco, stock1..11 = wagons). The station slides
// from B0 to B1 metres behind the loco's nose over the clip (the wing slowly overtakes the wagons), S m to the screen-
// right of the rails and H m above them. The pilot aims at a point `lead` m further up the train, ON the track, so it
// follows the rails' curvature like a pilot flying the line.
const trainExtras = ({ base = 0, B0, B1, S, H, lead, T, vTrain, cam, look, follow = "train" }) => `({
  backs: [10, 30.6, 48.2, 65.8, 83.4, 101, 118.6, 136.2, 153.8, 171.4, 189, 206.6],
  along(d, B) {
    const c = []; for (let i = 0; i < 12; i++) c.push(d.scene.getMeshByName("stock" + (${base} + i)));
    const b = this.backs;
    if (B <= b[0]) { const p = c[0].position, y = c[0].rotation.y, e = b[0] - B; return [p.x + Math.sin(y) * e, p.y, p.z + Math.cos(y) * e]; }
    for (let i = 0; i < 11; i++) if (B <= b[i + 1]) {
      const k = (B - b[i]) / (b[i + 1] - b[i]), p = c[i].position, q = c[i + 1].position;
      return [p.x + (q.x - p.x) * k, p.y + (q.y - p.y) * k, p.z + (q.z - p.z) * k];
    }
    const p = c[11].position; return [p.x, p.y, p.z];
  },
  frame(d, B) {
    const a = this.along(d, B - 6), b = this.along(d, B + 6);
    let fx = a[0] - b[0], fz = a[2] - b[2]; const l = Math.hypot(fx, fz) || 1; fx /= l; fz /= l;
    return { fx, fz, rx: -fz, rz: fx };
  },
  station(d, t) {
    const B = ${B0} + (${B1} - ${B0}) * Math.min(1, t / ${T});
    const p = this.along(d, B), f = this.frame(d, B);
    return { B, f, x: p[0] + f.rx * ${S}, y: p[1] + ${H}, z: p[2] + f.rz * ${S} };
  },
  start(c) { const s = this.station(c.d, 0); return { x: s.x, y: s.y, z: s.z, hdg: Math.atan2(s.f.fx, s.f.fz) }; },
  ${follow === "path" ? "_target" : "target"}(c) {
    const s = this.station(c.d, c.t), st = c.state.position;
    const a = this.along(c.d, s.B - ${lead});
    const err = (s.x - st[0]) * s.f.fx + (s.z - st[2]) * s.f.fz; // + = the station is ahead of the wing
    return { x: a[0] + s.f.rx * ${S}, z: a[2] + s.f.rz * ${S}, y: s.y, speed: ${vTrain} + Math.max(-8, Math.min(8, err * 0.35)) };
  },
  camera(c, k) {
    const o = ${JSON.stringify(cam)}, la = ${JSON.stringify(look)}, p = k.p;
    return { pos: [p.x + k.rx * o[0] + k.fx * o[2], p.y + o[1], p.z + k.rz * o[0] + k.fz * o[2]],
             look: [p.x + k.rx * la[0] + k.fx * la[2], p.y + la[1], p.z + k.rz * la[0] + k.fz * la[2]] };
  },
})`;

// `over` (from the control file after a rehearsal): { opts: {...}, train: {...} } merged over these defaults.
// The south loop's waypoints (src/world/trackRoutes.ts TRACK_ROUTES[0]); the train runs them in this order on a closed
// uniform Catmull-Rom spline, which pageRuntime's path sampler reproduces.
const SOUTH_LOOP = [[-1150, -820], [-1050, -1200], [-350, -1450], [450, -1420], [1100, -1150], [1300, -750], [750, -700], [0, -760], [-700, -780]];
const islandTrain = (base, over = {}) => ({
  path: SOUTH_LOOP, pathClosed: true, pathOffset: 10, agl: 14, l1: 2.4, lookS: 2.5,
  speed: 35, maxBank: 45, hideParticles: ["trainSmoke"], hideClouds: true, thrBase: 0.5, kThr: 0.06, yTau: 0.6, kAlt: 0.03,
  fov: 0.55, camPosTau: 0.001, camLookTau: 0.001, camHeadTau: 0.7, // rigid follow, only the heading frame is smoothed
  ...(over.opts ?? {}),
  extras: trainExtras({ B0: 40, B1: 40, S: 10, H: 14, follow: "path", lead: 55, T: (60 + 198) / 30, vTrain: 35, cam: [-0.4, 0.9, -4.0], look: [-1.5, -1.5, 30], ...(over.train ?? {}), base }),
});

const V2CAM = { fov: 0.45, camOffset: [-2.3, 0.55, -2.1], camLook: [3.7, -0.45, 4.8], camPosTau: 0.001, camLookTau: 0.001, camHeadTau: 0.7 };
const wingFlyby = (aircraft, m) => {
  if (m === "desert") return { map: "desert-airfield", aircraft, frames: 120, loopFrames: 0, preroll: 75,
    opts: { path: [[420, -560], [300, -640], [165, -700], [0, -690], [-121, -683], [-410, -680]], agl: 12, speed: 30, maxBank: 45, ...V2CAM } };
  if (m === "parkland") return { map: "parkland", aircraft, frames: 120, loopFrames: 0, preroll: 108,
    opts: { path: [[10, -228], [73, -200], [205, -185], [300, -205], [368, -205], [430, -205]], waterY: -1, agl: 12, speed: 28, maxBank: 45,
      ...V2CAM, fov: 0.42, camOffset: [2.4, 1.1, -2.0], camLook: [-3.8, -0.9, 4.8] } };
  return { map: "island", aircraft, frames: 120, loopFrames: 0, preroll: 150,
    knobs: { treeMeshDist: 220, treeRadius: 1500, grassRadius: 60 },
    opts: { path: SOUTH_LOOP, pathClosed: true, pathOffset: 10, agl: 14, l1: 2.4, lookS: 2.5, speed: 32, maxBank: 45, hideClouds: true,
      thrBase: 0.5, kThr: 0.06, yTau: 0.6, kAlt: 0.03, ...V2CAM, fov: 0.5 } };
};

// Map-page picture clips (23 Dec). pos/look are the stills' viewpoints from fpvsim tools/captureSiteArt.mjs; `agl` is
// how high the wing flies. Two kinds:
//   "through": a chase camera behind the wing, which flies the `line` (default pos -> look) and passes the landmark
//              (look) at about 2.8 s into the 4 s clip: arches, frames, sheds, the bridge.
//   "toward":  an aerial drone shot, camera further back and aimed between the wing's line and the landmark.
// Highland lines follow Glen Run's own gates (src/world/highland/highlandCourses.json).
const GRID = [
  // The Desert
  { page: "desert", map: "desert-airfield", aircraft: "desertwing", name: "river-bridge", kind: "toward", pos: [720, 70, -820], look: [300, 0, -1080], agl: 40 },
  { page: "desert", map: "desert-airfield", aircraft: "sukhoi", name: "airfield-overview", kind: "toward", pos: [290, 220, -530], look: [-130, 0, 260], agl: 120 },
  { page: "desert", map: "desert-airfield", aircraft: "desertwing", name: "tunnel-approach", kind: "toward", pos: [-640, 45, 505], look: [-975, 22, 560], agl: 25 },
  { page: "desert", map: "desert-airfield", aircraft: "sukhoi", name: "sphinx-avenue-high", kind: "through", pos: [300, 9, 440], look: [300, 6, 640], agl: 8 },
  { page: "desert", map: "desert-airfield", aircraft: "desertwing", name: "pylon-aerial", kind: "toward", pos: [80, 170, 560], look: [300, 0, 880], agl: 90 },
  // The Island (train24-other is the train chase: see the end of this file)
  { page: "island", map: "island", aircraft: "morok", name: "lake-south", kind: "toward", pos: [300, 90, -700], look: [-100, -20, -200], agl: 60 },
  { page: "island", map: "island", aircraft: "spectre", name: "windmill", kind: "toward", pos: [-70, 45, 95], look: [0, 25, 160], agl: 22 },
  { page: "island", map: "island", aircraft: "chupito", name: "river-east", kind: "toward", pos: [900, 260, 500], look: [200, -20, 100], agl: 120 },
  // Parkland
  { page: "parkland", map: "parkland", aircraft: "spectre", name: "start-arch", kind: "through", pos: [45, 6, 30], look: [45, 9, 170], agl: 6 },
  { page: "parkland", map: "parkland", aircraft: "chupito", name: "bridge-lake", kind: "through", pos: [110, 14, -95], look: [205, 4, -185], agl: 4 },
  { page: "parkland", map: "parkland", aircraft: "spectre", name: "colonnade", kind: "through", pos: [-150, 12, 360], look: [-250, 7, 424], agl: 6 },
  { page: "parkland", map: "parkland", aircraft: "darkwing", name: "cruck-frame", kind: "through", pos: [40, 9, 305], look: [-1, 7, 369], agl: 5 },
  { page: "parkland", map: "parkland", aircraft: "chupito", name: "fork-window", kind: "through", pos: [-320, 12, 55], look: [-370, 14, 121], agl: 12 },
  // Highland valley
  { page: "highland", map: "highland", aircraft: "spectre", name: "launch", kind: "through", line: [[-23, 106], [1, 225]], look: [-23, 6, 106], agl: 6, keyFrame: 35 },
  { page: "highland", map: "highland", aircraft: "morok", name: "valley-aerial", kind: "toward", pos: [-200, 210, -340], look: [160, 15, 330], agl: 150 },
  { page: "highland", map: "highland", aircraft: "spectre", name: "stone-bridge", kind: "through", line: [[78, 408], [79, 301], [67.2, 190], [33, 92]], look: [67.2, 8, 190], agl: 4 },
  { page: "highland", map: "highland", aircraft: "chupito", name: "hill-farm", kind: "through", line: [[217.1, 1180], [305.9, 1410], [367.2, 1530], [344, 1634]], look: [367.2, 45, 1530], agl: 20 },
  { page: "highland", map: "highland", aircraft: "spectre", name: "meadow-shed", kind: "through", line: [[-23, 106], [1, 225], [45, 311], [114.4, 411]], look: [45, 10, 311], agl: 6, keyFrame: 50 },
];
const gridShot = (g) => {
  const FR = 120, R = (v) => +v.toFixed(1);
  const line = g.line ?? [[g.pos[0], g.pos[2]], [g.look[0], g.look[2]]];
  const SPEED = g.kind === "toward" && g.agl > 50 ? 34 : 26, mpf = SPEED / 30;
  const unit = (a, b) => { const dx = b[0] - a[0], dz = b[1] - a[1], l = Math.hypot(dx, dz) || 1; return [dx / l, dz / l]; };
  const u0 = unit(line[0], line[1]), uN = unit(line[line.length - 2], line[line.length - 1]);
  const head = [line[0][0] - u0[0] * 200, line[0][1] - u0[1] * 200];
  const path = [head, ...line, [line.at(-1)[0] + uN[0] * 400, line.at(-1)[1] + uN[1] * 400]].map((p) => p.map(R));
  // Arc length from the path start to the landmark (the line point nearest to it).
  const key = [g.look[0], g.look[2]];
  let ki = 1, best = Infinity; line.forEach((p, i) => { const d = Math.hypot(p[0] - key[0], p[1] - key[1]); if (d < best) { best = d; ki = i + 1; } });
  let toKey = 0; for (let i = 1; i <= ki; i++) toKey += Math.hypot(path[i][0] - path[i - 1][0], path[i][1] - path[i - 1][1]);
  // through: reach the landmark at frame 85; toward: start the clip at the still's own viewpoint.
  const atClipStart = g.kind === "through" ? toKey - (g.keyFrame ?? 85) * mpf : 200;
  const preroll = Math.max(30, Math.round(atClipStart / mpf));
  const L = g.look;
  const camera = g.kind === "through"
    ? `({ camera(c, k) { const p = k.p; return { pos: [p.x - k.fx * 3.4 + k.rx * 0.9, p.y + 1.0, p.z - k.fz * 3.4 + k.rz * 0.9], look: [p.x + k.fx * 30, p.y - 1.2, p.z + k.fz * 30] }; } })`
    : `({ camera(c, k) { const p = k.p, L = ${JSON.stringify(L)}; const ax = p.x + k.fx * 60, az = p.z + k.fz * 60, ay = p.y - 6;
        return { pos: [p.x - k.fx * 9 + k.rx * 2.2, p.y + 2.6, p.z - k.fz * 9 + k.rz * 2.2], look: [ax * 0.45 + L[0] * 0.55, ay * 0.45 + L[1] * 0.55, az * 0.45 + L[2] * 0.55] }; } })`;
  return {
    map: g.map, aircraft: g.aircraft, frames: FR, loopFrames: 0, preroll,
    ...(g.map === "island" ? { knobs: { treeMeshDist: 220, treeRadius: 1500, grassRadius: 60 } } : {}),
    opts: { path, agl: g.agl, speed: SPEED, maxBank: 40, ...(g.map === "parkland" ? { waterY: -1 } : {}), ...(g.map === "island" ? { hideClouds: true } : {}),
      fov: g.kind === "through" ? 0.7 : 0.62, camPosTau: 0.001, camLookTau: g.kind === "through" ? 0.001 : 0.25, camHeadTau: 0.6, extras: camera },
  };
};

export const SHOTS = {
  // 1. The Island: the WUDFLY Spectre low beside a freight train on the south loop, heading west with the river to the north.
  //    Rehearsed on train 1 (stock12..23: same loop, same speed, half a loop away), rendered on train 0 (stock0..11).
  "island-train": {
    map: "island", aircraft: "spectre", frames: 180, loopFrames: 18, preroll: 60, ss: 1,
    knobs: { treeMeshDist: 220, treeRadius: 1500, grassRadius: 60 },
    rehearse: { prepareArgs: { actor: "stock12", near: [1295, -868, 30] }, opts: (o) => islandTrain(12, o), stills: [99] },
    prepare: waitNear, prepareArgs: { actor: "stock0", near: [1295, -868, 30] },
    opts: (o) => islandTrain(0, o),
  },
  // 2-3. One chase-camera pass on each of the other two maps, beside that map's own race line. The camera rides
  //      rigidly 3.6 m behind the wing (these are 1 m wings: any further and they are a speck).
  //      Scout a line first:  node render.mjs <shot> --every 15   (stills + ../out/<shot>-scout.jpg)
  // The Desert: the Desert Wing along the Pyramid Run straight, heading west with the pyramids to the south (screen right).
  "desert-pyramids": {
    map: "desert-airfield", aircraft: "desertwing", frames: 210, loopFrames: 0, preroll: 60,
    opts: { path: [[420, -560], [300, -640], [165, -700], [0, -690], [-121, -683], [-410, -680]],
      agl: 16, speed: 30, maxBank: 45, fov: 0.6, camOffset: [-1.2, 0.8, -3.6], camLook: [5, 0, 30], camPosTau: 0.001, camLookTau: 0.001, camHeadTau: 0.7 },
  },
  // Parkland: the WUDFLY Spectre along the lake and over the estate bridge (at 205, -185), heading towards +x.
  "parkland-lake": {
    map: "parkland", aircraft: "spectre", frames: 150, loopFrames: 0, preroll: 90,
    opts: { path: [[10, -228], [73, -200], [205, -185], [300, -205], [368, -205], [430, -205]], waterY: -1,
      agl: 12, speed: 28, maxBank: 45, fov: 0.6, camOffset: [0.7, 0.8, -3.6], camLook: [0, 0, 30], camPosTau: 0.001, camLookTau: 0.001, camHeadTau: 0.7 },
  },
  // v2 (21 Nov, owner: "make good videos of the 3 maps"): the same lines, filmed from a rear three-quarter about 3 m
  // off the wing on a long lens, so the wing reads large and banking against each map's landmark.
  "island-train-v2": {
    map: "island", aircraft: "spectre", frames: 180, loopFrames: 18, preroll: 60, ss: 1,
    knobs: { treeMeshDist: 220, treeRadius: 1500, grassRadius: 60 },
    rehearse: { prepareArgs: { actor: "stock12", near: [1295, -868, 30] }, opts: (o) => islandTrain(12, { ...o, opts: { fov: 0.62, ...(o?.opts ?? {}) } }), stills: [99] },
    prepare: waitNear, prepareArgs: { actor: "stock0", near: [1295, -868, 30] },
    opts: (o) => islandTrain(0, { ...o, opts: { fov: 0.5, ...(o?.opts ?? {}) }, train: { cam: [1.5, 0.9, -2.5], look: [-2.2, -2.4, 9], ...(o?.train ?? {}) } }),
  },
  "desert-pyramids-v2": {
    map: "desert-airfield", aircraft: "desertwing", frames: 210, loopFrames: 0, preroll: 60,
    opts: { path: [[420, -560], [300, -640], [165, -700], [0, -690], [-121, -683], [-410, -680]],
      agl: 12, speed: 30, maxBank: 45, fov: 0.45, camOffset: [-2.3, 0.55, -2.1], camLook: [3.7, -0.45, 4.8], camPosTau: 0.001, camLookTau: 0.001, camHeadTau: 0.7 },
  },
  "parkland-lake-v2": {
    map: "parkland", aircraft: "spectre", frames: 135, loopFrames: 0, preroll: 108,
    opts: { path: [[10, -228], [73, -200], [205, -185], [300, -205], [368, -205], [430, -205]], waterY: -1,
      agl: 12, speed: 28, maxBank: 45, fov: 0.42, camOffset: [2.4, 1.1, -2.0], camLook: [-3.8, -0.9, 4.8], camPosTau: 0.001, camLookTau: 0.001, camHeadTau: 0.7 },
  },
  // 4 Dec (owner: "add videos wherever possible"): a 4 s fly-by of each wing for the aircraft cards, on the v2 rig.
  ...Object.fromEntries([["desertwing", "desert"], ["sukhoi", "desert"], ["spectre", "parkland"], ["darkwing", "parkland"], ["morok", "island"], ["chupito", "island"]]
    .map(([id, m]) => [`wing-${id}`, wingFlyby(id, m)])),
  // 22 Dec: Highland valley (released 22 Dec, Beta): the Spectre along the start of Glen Run (src/world/highland/
  // highlandCourses.json: the start, then the bridge crest, the meadow shed and the river arches), v2 camera.
  "highland-v2": {
    map: "highland", aircraft: "spectre", frames: 125, loopFrames: 0, preroll: 172,
    opts: { path: [[-23, 106], [1, 225], [45, 311], [114, 411], [123, 565], [76, 705], [73, 866], [176, 1100], [217, 1180]],
      agl: 12, speed: 28, maxBank: 45, ...V2CAM },
  },
  // 23 Dec (owner: "this section on this page and all map pages could have been videos"): one 4 s clip per map-page
  // picture. The wing flies toward the picture's landmark (fpvsim tools/captureSiteArt.mjs views) and the camera rides
  // just behind it, aimed at the landmark, so the clip shows what the caption promises.
  ...Object.fromEntries(GRID.map((g) => [`grid-${g.page}-${g.name}`, gridShot(g)])),
  // Overhead reference stills for choosing a line (not for the site).
  "parkland-top": { map: "parkland", aircraft: "spectre", frames: 1, loopFrames: 0, preroll: 2,
    opts: { path: [[45, 110], [7, 375]], agl: 40, fov: 1.1, extras: `({ camera() { return { pos: [-60, 900, -40], look: [-60, 0, 20] }; } })` } },
  "desert-top": { map: "desert-airfield", aircraft: "desertwing", frames: 1, loopFrames: 0, preroll: 2,
    opts: { path: [[45, 165], [291, 405]], agl: 40, fov: 1.1, extras: `({ camera() { return { pos: [300, 1700, 100], look: [300, 0, 160] }; } })` } },
};
// The Island's train picture: the original train chase (island-train), cut to 4 s, so it differs from the map hero (v2).
SHOTS["grid-island-train24-other"] = { ...SHOTS["island-train"], frames: 120, loopFrames: 0 };
