import test from 'node:test';
import assert from 'node:assert/strict';
import { CityGrid } from '../dist/grid.js';
import { ColonySimulation } from '../dist/simulation.js';
import { loadStarterSimulation } from '../dist/server.js';

test('ColonySimulation is byte-identical across independent runs with the same seed', () => {
  const simA = loadStarterSimulation();
  const simB = loadStarterSimulation();

  simA.step(48);
  simB.step(48);

  assert.equal(JSON.stringify(simA.exportState()), JSON.stringify(simB.exportState()));
});

test('Solar generation drops to zero overnight and battery buffers demand', () => {
  const grid = new CityGrid({ width: 4, height: 4, name: 'Solar Battery Test' });
  grid.setTile(0, 0, 'solar', 3); // 18 MW peak
  grid.setTile(1, 0, 'battery', 2); // 40 MWh, 16 MW max
  grid.setTile(2, 0, 'residential', 2); // 3 MW demand, -4 goods

  const sim = new ColonySimulation({ grid, seed: 77 });
  const initialBattery = sim.batteryStoredMwh;

  // Step 12 ticks (daytime peaks around hour 12)
  sim.step(12);
  const noon = sim.snapshotSummary();
  assert.ok(noon.metrics.solarFactor > 0);
  assert.ok(noon.batteryStoredMwh >= initialBattery);

  // Step 12 more ticks into midnight (hour 0)
  sim.step(12);
  const midnight = sim.snapshotSummary();
  assert.equal(midnight.metrics.solarFactor, 0);
  assert.ok(midnight.metrics.batteryDeltaMwh < 0);
  assert.equal(midnight.metrics.powerShortfallMw, 0);
});

test('Industrial zones supply goods to warehouse and residential demand', () => {
  const grid = new CityGrid({ width: 4, height: 4, name: 'Freight Test' });
  grid.setTile(0, 0, 'hydro', 2);
  grid.setTile(1, 0, 'industrial', 1); // +8 goods/tick
  grid.setTile(2, 0, 'warehouse', 1); // 120 cap
  grid.setTile(3, 0, 'residential', 1); // -2 goods/tick

  const sim = new ColonySimulation({ grid, seed: 123 });
  const beforeGoods = sim.warehouseStoredGoods;
  sim.step(5);
  const after = sim.snapshotSummary();

  assert.ok(after.warehouseStoredGoods > beforeGoods);
  assert.equal(after.metrics.goodsShortfall, 0);
});
