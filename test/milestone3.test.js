import test from 'node:test';
import assert from 'node:assert/strict';
import { VALID_TILE_TYPES } from '../dist/grid.js';
import { COMMODITIES } from '../dist/economy.js';
import { computeReplayHash, listScenarios, loadScenarioSimulation } from '../dist/scenarios.js';
import { createAppServer } from '../dist/server.js';

async function withServer(fn) {
  const server = createAppServer();
  await new Promise((resolve) => server.listen(0, '127.0.0.1', resolve));
  const { port } = server.address();
  const baseUrl = `http://127.0.0.1:${port}`;
  try {
    await fn(baseUrl);
  } finally {
    await new Promise((resolve) => server.close(resolve));
  }
}

test('All scenarios load cleanly with valid tile types and expected profiles', async () => {
  const scenarios = listScenarios();
  const ids = scenarios.map((s) => s.id);
  assert.ok(ids.includes('starter-valley'));
  assert.ok(ids.includes('coastal-microgrid'));
  assert.ok(ids.includes('industrial-basin'));

  const validSet = new Set(VALID_TILE_TYPES);

  await withServer(async (baseUrl) => {
    const listRes = await fetch(`${baseUrl}/api/scenarios`);
    assert.equal(listRes.status, 200);
    const listData = await listRes.json();
    assert.equal(listData.current, 'starter-valley');
    assert.ok(listData.scenarios.length >= 3);

    for (const id of ['starter-valley', 'coastal-microgrid', 'industrial-basin']) {
      const res = await fetch(`${baseUrl}/api/scenario`, {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({ name: id, seed: 4242 }),
      });
      assert.equal(res.status, 200, `Expected 200 loading scenario ${id}`);
      const state = await res.json();
      assert.equal(state.scenario, id);
      assert.equal(state.seed, 4242);
      assert.equal(state.tickCount, 0);
      assert.equal(state.economy.conservation.valid, true);
      for (const tile of state.tiles) {
        assert.ok(validSet.has(tile.type), `Invalid tile type ${tile.type} in ${id}`);
      }
    }

    // Verify coastal-microgrid is wind + battery heavy with small hydro
    const coastal = loadScenarioSimulation('coastal-microgrid').sim;
    const coastalCounts = coastal.grid.countByType();
    assert.ok(coastalCounts.wind >= 6);
    assert.ok(coastalCounts.battery >= 5);
    assert.equal(coastalCounts.hydro, 1);

    // Verify industrial-basin has large industry and tight power
    const basin = loadScenarioSimulation('industrial-basin').sim;
    const basinCounts = basin.grid.countByType();
    assert.ok(basinCounts.industrial >= 10);
  });
});

test('Same seed produces identical SHA-256 replay hash at 500 ticks', async () => {
  const runA = computeReplayHash({ scenario: 'coastal-microgrid', seed: 7777, ticks: 500 });
  const runB = computeReplayHash({ scenario: 'coastal-microgrid', seed: 7777, ticks: 500 });
  const runDiffSeed = computeReplayHash({ scenario: 'coastal-microgrid', seed: 7778, ticks: 500 });

  assert.equal(runA.hash.length, 64);
  assert.match(runA.hash, /^[0-9a-f]{64}$/);
  assert.equal(runA.hash, runB.hash);
  assert.notEqual(runA.hash, runDiffSeed.hash);

  await withServer(async (baseUrl) => {
    await fetch(`${baseUrl}/api/scenario`, {
      method: 'POST',
      headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify({ name: 'coastal-microgrid', seed: 7777 }),
    });

    const res1 = await fetch(`${baseUrl}/api/replay-hash?ticks=500`);
    assert.equal(res1.status, 200);
    const data1 = await res1.json();

    const res2 = await fetch(`${baseUrl}/api/replay-hash?ticks=500`);
    assert.equal(res2.status, 200);
    const data2 = await res2.json();

    assert.equal(data1.ticks, 500);
    assert.equal(data1.seed, 7777);
    assert.equal(data1.hash, runA.hash);
    assert.equal(data1.hash, data2.hash);
  });
});

test('POST /api/build validates tile types and preserves exact ledger conservation', async () => {
  await withServer(async (baseUrl) => {
    // Reject invalid tile type
    const badTypeRes = await fetch(`${baseUrl}/api/build`, {
      method: 'POST',
      headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify({ x: 0, y: 0, type: 'coal_plant' }),
    });
    assert.equal(badTypeRes.status, 400);
    const badTypeErr = await badTypeRes.json();
    assert.ok(badTypeErr.error);

    // Reject out-of-bounds coordinates
    const badCoordRes = await fetch(`${baseUrl}/api/build`, {
      method: 'POST',
      headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify({ x: 99, y: 99, type: 'solar' }),
    });
    assert.equal(badCoordRes.status, 400);

    // Fetch initial credits
    const beforeState = await (await fetch(`${baseUrl}/api/state`)).json();
    const initialCredits = beforeState.municipalCredits;

    // Valid build of solar array on an empty tile
    const buildRes = await fetch(`${baseUrl}/api/build`, {
      method: 'POST',
      headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify({ x: 0, y: 0, type: 'solar', level: 2 }),
    });
    assert.equal(buildRes.status, 200);
    const afterBuild = await buildRes.json();

    assert.equal(afterBuild.tile.type, 'solar');
    assert.equal(afterBuild.tile.level, 2);
    assert.ok(afterBuild.buildCost > 0);
    assert.equal(afterBuild.municipalCredits, initialCredits - afterBuild.buildCost);
    assert.equal(afterBuild.economy.conservation.valid, true);
    assert.ok(afterBuild.economy.conservation.maxDiscrepancy < 1e-9);
    for (const commodity of COMMODITIES) {
      assert.equal(afterBuild.economy.conservation.byCommodity[commodity].valid, true);
    }

    // Step 48 ticks after building and confirm conservation remains exact
    const stepRes = await fetch(`${baseUrl}/api/step`, {
      method: 'POST',
      headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify({ ticks: 48 }),
    });
    assert.equal(stepRes.status, 200);
    const afterStep = await stepRes.json();
    assert.equal(afterStep.tickCount, 48);
    assert.equal(afterStep.economy.conservation.valid, true);
    assert.ok(afterStep.economy.conservation.maxDiscrepancy < 1e-9);
  });
});

test('Rolling 240-tick telemetry and event log track brownouts, deficits, and zone growth', async () => {
  await withServer(async (baseUrl) => {
    // Load industrial-basin (tight power triggers overnight brownouts)
    const loadRes = await fetch(`${baseUrl}/api/scenario`, {
      method: 'POST',
      headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify({ name: 'industrial-basin', seed: 5088 }),
    });
    assert.equal(loadRes.status, 200);

    // Build a residential zone to trigger a zone growth event
    const buildRes = await fetch(`${baseUrl}/api/build`, {
      method: 'POST',
      headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify({ x: 1, y: 4, type: 'residential', level: 1 }),
    });
    assert.equal(buildRes.status, 200);

    // Step 260 ticks to exceed the 240-tick rolling telemetry window
    const stepRes = await fetch(`${baseUrl}/api/step`, {
      method: 'POST',
      headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify({ ticks: 260 }),
    });
    assert.equal(stepRes.status, 200);
    const state = await stepRes.json();

    assert.equal(state.telemetry.length, 240);
    assert.equal(state.telemetry[0].tick, 21);
    assert.equal(state.telemetry[239].tick, 260);

    const lastPt = state.telemetry[239];
    assert.equal(typeof lastPt.supplyMw, 'number');
    assert.equal(typeof lastPt.demandMw, 'number');
    assert.equal(typeof lastPt.batterySocPct, 'number');
    assert.equal(typeof lastPt.treasury, 'number');
    assert.equal(typeof lastPt.population, 'number');
    assert.equal(typeof lastPt.happinessPct, 'number');

    const categories = new Set(state.events.map((e) => e.category));
    assert.ok(categories.has('brownout'), 'Expected brownout events in industrial-basin');
    assert.ok(categories.has('growth'), 'Expected zone growth events');
  });
});
