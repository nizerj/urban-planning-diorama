import test from 'node:test';
import assert from 'node:assert/strict';
import { CityGrid } from '../dist/grid.js';
import { DeterministicRng } from '../dist/prng.js';
import {
  BATTERY_ROUNDTRIP_EFFICIENCY,
  WeatherVariabilityModel,
  computeDiurnalSolarIrradiance,
  dispatchMeritOrderPower,
} from '../dist/power.js';
import { COMMODITIES, CommodityLedger } from '../dist/economy.js';
import { ColonySimulation, computeRoadAccessibility } from '../dist/simulation.js';
import { createAppServer, loadStarterSimulation } from '../dist/server.js';

test('Diurnal solar irradiance and AR(1) weather variability are deterministic', () => {
  assert.equal(computeDiurnalSolarIrradiance(0, 24), 0);
  assert.equal(computeDiurnalSolarIrradiance(6, 24), 0);
  assert.ok(Math.abs(computeDiurnalSolarIrradiance(12, 24) - 1) < 1e-12);
  assert.ok(Math.abs(computeDiurnalSolarIrradiance(18, 24)) < 1e-12);
  assert.equal(computeDiurnalSolarIrradiance(23, 24), 0);

  const weatherA = new WeatherVariabilityModel();
  const weatherB = new WeatherVariabilityModel();
  const rngA = new DeterministicRng(9001);
  const rngB = new DeterministicRng(9001);

  for (let tick = 0; tick < 24; tick += 1) {
    const a = weatherA.step(rngA, tick % 24, 24);
    const b = weatherB.step(rngB, tick % 24, 24);
    assert.deepEqual(a, b);
    assert.ok(a.cloudCover >= 0 && a.cloudCover <= 0.85);
    assert.ok(a.windFactor >= 0.2 && a.windFactor <= 1.15);
  }
});

test('Merit-order dispatch serves Hydro -> Solar/Wind -> Battery and sheds Commercial/Industrial first', () => {
  // Case A: Hydro alone exceeds load; Solar/Wind go to surplus/battery/curtailment
  const surplusDispatch = dispatchMeritOrderPower({
    hydroAvailableMw: 10,
    solarAvailableMw: 6,
    windAvailableMw: 4,
    demandByTierMw: { essential: 2, residential: 6, commercial: 0, industrial: 0 },
    batteryStoredMwh: 0,
    batteryCapacityMwh: 20,
    batteryMaxRateMw: 8,
  });

  assert.equal(surplusDispatch.dispatchedToLoadMw.hydro, 8);
  assert.equal(surplusDispatch.dispatchedToLoadMw.solar, 0);
  assert.equal(surplusDispatch.dispatchedToLoadMw.wind, 0);
  assert.equal(surplusDispatch.battery.chargeInputMw, 8);
  assert.equal(surplusDispatch.curtailedMw, 4);

  // Case B: Deficit triggers prioritized load shedding (Essential -> Residential -> Commercial -> Industrial)
  const shedDispatch = dispatchMeritOrderPower({
    hydroAvailableMw: 3,
    solarAvailableMw: 1,
    windAvailableMw: 1,
    demandByTierMw: { essential: 1.5, residential: 3.0, commercial: 3.0, industrial: 4.5 },
    batteryStoredMwh: 0,
    batteryCapacityMwh: 20,
    batteryMaxRateMw: 8,
  });

  assert.equal(shedDispatch.servedMw, 5);
  assert.equal(shedDispatch.shortfallMw, 7);
  assert.equal(shedDispatch.loadSheddingActive, true);
  assert.equal(shedDispatch.tiers.essential.servedMw, 1.5);
  assert.equal(shedDispatch.tiers.essential.shedMw, 0);
  assert.equal(shedDispatch.tiers.residential.servedMw, 3.0);
  assert.equal(shedDispatch.tiers.residential.shedMw, 0);
  assert.equal(shedDispatch.tiers.commercial.servedMw, 0.5);
  assert.equal(shedDispatch.tiers.commercial.shedMw, 2.5);
  assert.equal(shedDispatch.tiers.industrial.servedMw, 0);
  assert.equal(shedDispatch.tiers.industrial.shedMw, 4.5);

  // Verify tile-level powered status under prioritized load shedding in ColonySimulation
  const grid = new CityGrid({ width: 5, height: 1, name: 'Load Shedding Grid' });
  grid.setTile(0, 0, 'hydro', 1); // 7.36 MW
  grid.setTile(1, 0, 'road', 1); // 0.05 MW essential
  grid.setTile(2, 0, 'residential', 2); // 3.0 MW residential
  grid.setTile(3, 0, 'commercial', 1); // 2.0 MW commercial
  grid.setTile(4, 0, 'industrial', 2); // 9.0 MW industrial

  const sim = new ColonySimulation({ grid, seed: 42 });
  sim.step(1);

  assert.equal(grid.getTile(1, 0).powered, true);
  assert.equal(grid.getTile(2, 0).powered, true);
  assert.equal(grid.getTile(3, 0).powered, true);
  assert.equal(grid.getTile(4, 0).powered, false);
});

test('Grid battery enforces exact 92% roundtrip efficiency across charge and discharge', () => {
  const chargeStep = dispatchMeritOrderPower({
    hydroAvailableMw: 10,
    solarAvailableMw: 0,
    windAvailableMw: 0,
    demandByTierMw: {},
    batteryStoredMwh: 0,
    batteryCapacityMwh: 100,
    batteryMaxRateMw: 50,
  });

  assert.equal(chargeStep.battery.chargeInputMw, 10);
  assert.ok(chargeStep.battery.nextStoredMwh > 9 && chargeStep.battery.nextStoredMwh < 10);

  const dischargeStep = dispatchMeritOrderPower({
    hydroAvailableMw: 0,
    solarAvailableMw: 0,
    windAvailableMw: 0,
    demandByTierMw: { essential: 20 },
    batteryStoredMwh: chargeStep.battery.nextStoredMwh,
    batteryCapacityMwh: 100,
    batteryMaxRateMw: 50,
  });

  assert.equal(dischargeStep.battery.nextStoredMwh, 0);
  const deliveredMwh = dischargeStep.battery.dischargeOutputMw;
  const inputMwh = chargeStep.battery.chargeInputMw;
  const roundtrip = deliveredMwh / inputMwh;

  assert.ok(Math.abs(roundtrip - BATTERY_ROUNDTRIP_EFFICIENCY) < 1e-9);
  assert.ok(Math.abs(deliveredMwh - 9.2) < 1e-9);
  const totalLoss = chargeStep.battery.lossMwh + dischargeStep.battery.lossMwh;
  assert.ok(Math.abs(totalLoss - 0.8) < 1e-9);
});

test('Multi-commodity ledger maintains exact conservation across simulation ticks', () => {
  const ledger = new CommodityLedger({
    powerMwh: 10,
    cleanWaterM3: 100,
    rawMaterials: 50,
    finishedGoods: 40,
    municipalCredits: 500,
  });

  ledger.recordTick('powerMwh', { produced: 12, consumed: 8, losses: 1.5 });
  ledger.recordTick('cleanWaterM3', { produced: 30, consumed: 25, losses: 5 });
  ledger.recordTick('rawMaterials', { produced: 20, consumed: 15, losses: 0 });
  ledger.recordTick('finishedGoods', { produced: 15, consumed: 10, losses: 2 });
  ledger.recordTick('municipalCredits', { produced: 90, consumed: 45, losses: 0 });

  const directCheck = ledger.verifyConservation();
  assert.equal(directCheck.valid, true);
  assert.ok(directCheck.maxDiscrepancy < 1e-12);

  // Full 72-tick starter simulation conservation + budget verification
  const sim = loadStarterSimulation();
  sim.step(72);
  const state = sim.exportState();

  assert.equal(state.economy.conservation.valid, true);
  assert.ok(state.economy.conservation.maxDiscrepancy < 1e-9);
  for (const commodity of COMMODITIES) {
    assert.equal(state.economy.conservation.byCommodity[commodity].valid, true);
  }
  assert.ok(state.economy.budget.taxRevenue.total > 0);
  assert.ok(state.economy.budget.upkeepCost.total > 0);
  assert.ok(
    Math.abs(
      state.economy.budget.netBudget -
        (state.economy.budget.taxRevenue.total - state.economy.budget.upkeepCost.total)
    ) < 1e-12
  );
});

test('BFS road connectivity scores freight/commute accessibility and boosts output & happiness', () => {
  function buildGrid(withRoads) {
    const g = new CityGrid({ width: 4, height: 3, name: withRoads ? 'Connected' : 'Isolated' });
    g.setTile(0, 2, 'hydro', 3); // 24 MW * 0.92 = 22.08 MW
    g.setTile(0, 0, 'residential', 1);
    g.setTile(3, 0, 'commercial', 1);
    g.setTile(0, 1, 'industrial', 1);
    g.setTile(3, 1, 'warehouse', 1);
    if (withRoads) {
      g.setTile(1, 0, 'road', 1);
      g.setTile(2, 0, 'road', 1);
      g.setTile(1, 1, 'road', 1);
      g.setTile(2, 1, 'road', 1);
    }
    return g;
  }

  const connectedGrid = buildGrid(true);
  const isolatedGrid = buildGrid(false);

  const simConnected = new ColonySimulation({ grid: connectedGrid, seed: 55 });
  const simIsolated = new ColonySimulation({ grid: isolatedGrid, seed: 55 });

  const connSummary = simConnected.step(4);
  const isoSummary = simIsolated.step(4);

  assert.equal(connectedGrid.getTile(0, 0).roadConnected, true);
  assert.equal(connectedGrid.getTile(0, 1).roadConnected, true);
  assert.equal(isolatedGrid.getTile(0, 0).roadConnected, false);
  assert.equal(isolatedGrid.getTile(0, 1).roadConnected, false);

  assert.ok(connSummary.metrics.accessibility.commuteScore > 0);
  assert.ok(connSummary.metrics.accessibility.freightScore > 0);
  assert.equal(isoSummary.metrics.accessibility.commuteScore, 0);
  assert.equal(isoSummary.metrics.accessibility.freightScore, 0);

  assert.ok(connSummary.metrics.goodsProduced > isoSummary.metrics.goodsProduced);
  assert.ok(connSummary.happiness > isoSummary.happiness);

  // Shorter road path scores strictly higher than a longer detour
  const shortGrid = new CityGrid({ width: 7, height: 1, name: 'Short Road' });
  shortGrid.setTile(0, 0, 'residential', 1);
  shortGrid.setTile(1, 0, 'road', 1);
  shortGrid.setTile(2, 0, 'commercial', 1);

  const longGrid = new CityGrid({ width: 7, height: 1, name: 'Long Road' });
  longGrid.setTile(0, 0, 'residential', 1);
  longGrid.setTile(1, 0, 'road', 1);
  longGrid.setTile(2, 0, 'road', 1);
  longGrid.setTile(3, 0, 'road', 1);
  longGrid.setTile(4, 0, 'road', 1);
  longGrid.setTile(5, 0, 'road', 1);
  longGrid.setTile(6, 0, 'commercial', 1);

  const shortAccess = computeRoadAccessibility(shortGrid);
  const longAccess = computeRoadAccessibility(longGrid);
  assert.ok(shortAccess.commuteScore > longAccess.commuteScore);
});

test('/api/state exposes enriched power, economy, and accessibility telemetry', async () => {
  const server = createAppServer();
  await new Promise((resolve) => server.listen(0, '127.0.0.1', resolve));

  try {
    const address = server.address();
    const res = await fetch(`http://127.0.0.1:${address.port}/api/state`);
    assert.equal(res.status, 200);
    const data = await res.json();

    assert.ok(data.power && data.power.tiers);
    assert.ok(data.economy && data.economy.ledger && data.economy.budget);
    assert.equal(data.economy.conservation.valid, true);
    assert.ok(typeof data.accessibility.commuteScore === 'number');
    assert.ok(typeof data.accessibility.freightScore === 'number');
    assert.ok(typeof data.summary.happiness === 'number');
    assert.ok(typeof data.summary.metrics.taxRevenue === 'number');
    assert.ok(typeof data.summary.metrics.upkeepCost === 'number');
    assert.ok(data.tiles.some((t) => t.roadConnected === true && t.accessibility > 0));
  } finally {
    await new Promise((resolve) => server.close(resolve));
  }
});
