// node --test scripts/nanawing-dashboard.test.mjs
// Exercise the protected dashboard's inline script with local fixtures only.
import assert from 'node:assert/strict';
import { test } from 'node:test';
import { runInNewContext } from 'node:vm';
import { handleStats } from '../src/stats.js';

async function page(signedIn) {
  const url = new URL('http://127.0.0.1/stats/nanawing?embed=1');
  const headers = signedIn ? { authorization: 'Basic ' + btoa('admin:fixture') } : {};
  return handleStats(new Request(url, { headers }), { STATS_BASIC_PASS: 'fixture' }, {}, url);
}

test('Nanawing stats remain private and uncached', async () => {
  assert.equal((await page(false)).status, 401);
  const response = await page(true);
  assert.equal(response.status, 200);
  assert.equal(response.headers.get('cache-control'), 'no-store');
  assert.equal(response.headers.get('x-robots-tag'), 'noindex');
  assert.match(response.headers.get('content-security-policy'), /frame-ancestors 'self'/);
});

async function dashboard() {
  const html = await (await page(true)).text();
  // Skip automatic polling and call the two real loaders ourselves.
  const script = html.slice(html.lastIndexOf('<script>') + 8, html.indexOf('// ---- boot'));
  const nodes = new Map();
  function el(id) {
    if (!nodes.has(id)) {
      const title = {
        querySelector() { return this.pill; },
        appendChild(pill) { this.pill = pill; pill.remove = () => { delete this.pill; }; },
      };
      nodes.set(id, { title, parentNode: { querySelector: () => title }, querySelectorAll: () => [], remove() {} });
    }
    return nodes.get(id);
  }
  const ctx = {
    location: new URL('http://127.0.0.1/stats/nanawing?sim=nanawing1'), URLSearchParams,
    window: { addEventListener() {} },
    document: { getElementById: el, createElement: () => ({}), querySelectorAll: () => [], querySelector: el },
  };
  runInNewContext(script, ctx);
  return {
    el,
    async refresh(maps, summary) {
      ctx.fetch = async url => Response.json(new URL(url).pathname === '/maps' ? maps : summary);
      await ctx.loadMaps();
      await ctx.loadSummary();
    },
  };
}

const day = '2026-12-22';
const glen = 'highland-glen-run';
const maps = { from: day, to: day, days: 30, map_column: true, flights: 0, by_map: [], by_day: [] };
const summary = {
  courses: ['windmill-run', glen], boards: [], totals: { pilots: 0 }, by_course: [],
  laps_by_day: { from: day, to: day, rows: [] },
};

test('show pre-launch sites and courses only for valid responses', async () => {
  const { el, refresh } = await dashboard();
  await refresh({ days: 30 }, {});
  assert.match(el('chMaps').innerHTML, /Could not load/);
  assert.match(el('chBoards').innerHTML, /Could not load/);
  await refresh({ ...maps, flights: 1 }, summary);
  assert.match(el('chMaps').innerHTML, /Could not load/);
  await refresh({ ...maps, map_column: false }, summary);
  assert.doesNotMatch(el('chMaps').innerHTML, /Highland/);
  await refresh(maps, summary);
  assert.match(el('chMaps').innerHTML, /Highland valley<\/td><td class="n">0<\/td>/);
  assert.match(el('chBoards').innerHTML, /Glen Run<\/b> · No ranked laps yet/);
  assert.deepEqual(maps.by_map, []);
});

test('show Highland flights and Glen Run laps without reporting zero replays, retaining stale data', async () => {
  const { el, refresh } = await dashboard();
  const board = { course: glen, aircraft: 'morok', pilots: 2, laps_submitted: 7, best_ms: 253000, laps_30d: 0 };
  const site = { map: 'highland', flights: 9, share: 1, pilots: 2, air_s: 1900, laps: 7 };
  await refresh({ ...maps, flights: 9, by_map: [site], by_day: [{ day, ...site }] },
    { ...summary, boards: [board], by_course: [board], totals: { pilots: 2, multi_board: 0, multi_course: 0 } });
  const row = id => el(id).innerHTML.match(/<tr><td class="hd">.*?<\/tr>/)[0].replace(/<[^>]+>/g, ' ').trim().split(/\s+/);
  assert.deepEqual(row('chMaps').slice(0, 4), ['Highland', 'valley', '9', '100.0%']);
  assert.deepEqual(row('chBoards').slice(0, 6), ['Glen', 'Run', 'morok', '2', '7', '4:13.00']);
  assert.equal(row('chBoards').at(-1), '—');
  assert.match(el('lapLegend').innerHTML, /Windmill Run/);
  assert.doesNotMatch(el('lapLegend').innerHTML, /Glen Run/);
  const panels = ['chMaps', 'chMapDays', 'chBoards', 'chLaps'];
  const lastGood = panels.map(id => el(id).innerHTML);
  await refresh({ days: 30 }, {});
  assert.deepEqual(panels.map(id => el(id).innerHTML), lastGood);
  for (const id of panels) assert.equal(el(id).title.pill.textContent, 'stale');
});
