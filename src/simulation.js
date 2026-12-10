import { CityGrid, TILE_DEFS } from './grid.js';
import { DeterministicRng } from './prng.js';

/**
 * Fixed-timestep colony simulation with aggregate clean-power and goods balance.
 * Each tick represents 1 simulated hour (24 ticks = 1 day).
 */
export class ColonySimulation {
  constructor({ grid, seed = 2026, ticksPerDay = 24 } = {}) {
    if (!(grid instanceof CityGrid)) {
      throw new Error('ColonySimulation requires a CityGrid instance');
    }
    this.grid = grid;
    this.seed = seed >>> 0;
    this.rng = new DeterministicRng(this.seed);
    this.ticksPerDay = ticksPerDay;
    this.tickCount = 0;

    const initialCapacities = this.computeCapacities();
    this.batteryStoredMwh = Number((initialCapacities.batteryCapacityMwh * 0.5).toFixed(3));
    this.warehouseStoredGoods = Number((initialCapacities.goodsCapacity * 0.4).toFixed(3));
    this.population = Math.round(initialCapacities.housingCapacity * 0.75);
    this.lastSummary = this.evaluateEnvironment(0);
    this.history = [this.snapshotSummary()];
  }

  computeCapacities() {
    let batteryCapacityMwh = 0;
    let batteryMaxRateMw = 0;
    let goodsCapacity = 0;
    let housingCapacity = 0;
    let jobsCapacity = 0;

    for (const tile of this.grid.tiles) {
      const def = TILE_DEFS[tile.type];
      const scale = tile.level;
      batteryCapacityMwh += def.storageMwh * scale;
      batteryMaxRateMw += def.maxRateMw * scale;
      goodsCapacity += def.goodsCapacity * scale;
      housingCapacity += def.housing * scale;
      jobsCapacity += def.jobs * scale;
    }

    return {
      batteryCapacityMwh,
      batteryMaxRateMw,
      goodsCapacity,
      housingCapacity,
      jobsCapacity,
    };
  }

  /**
   * Computes deterministic solar irradiance [0..1] and wind factor [0.3..1.1] for the hour.
   */
  evaluateEnvironment(hourOfDay) {
    const daylightAngle = ((hourOfDay - 6) / 12) * Math.PI;
    const rawSolar = hourOfDay >= 6 && hourOfDay <= 18 ? Math.sin(daylightAngle) : 0;
    const cloudJitter = 0.88 + this.rng.next() * 0.12;
    const solarFactor = Number(Math.max(0, rawSolar * cloudJitter).toFixed(4));
    const windBase = 0.55 + 0.3 * Math.sin((this.tickCount / 18) * Math.PI);
    const windJitter = (this.rng.next() - 0.5) * 0.2;
    const windFactor = Number(Math.max(0.2, Math.min(1.15, windBase + windJitter)).toFixed(4));
    const hydroFactor = 0.92;

    return {
      hourOfDay,
      solarFactor,
      windFactor,
      hydroFactor,
      generationMw: 0,
      demandMw: 0,
      netPowerBeforeBatteryMw: 0,
      batteryDeltaMwh: 0,
      powerShortfallMw: 0,
      powerCurtailmentMw: 0,
      goodsProduced: 0,
      goodsConsumed: 0,
      goodsNetDelta: 0,
      goodsShortfall: 0,
      employmentRatio: 1,
    };
  }

  /**
   * Advances simulation by 1 fixed-timestep tick (1 hour).
   */
  step(steps = 1) {
    if (!Number.isInteger(steps) || steps < 1) {
      throw new RangeError(`steps must be a positive integer, got ${steps}`);
    }
    for (let i = 0; i < steps; i += 1) {
      this.#stepOne();
    }
    return this.snapshotSummary();
  }

  #stepOne() {
    this.tickCount += 1;
    const hourOfDay = this.tickCount % this.ticksPerDay;
    const caps = this.computeCapacities();
    const env = this.evaluateEnvironment(hourOfDay);

    let generationMw = 0;
    let demandMw = 0;
    let rawGoodsProduced = 0;
    let rawGoodsConsumed = 0;

    for (const tile of this.grid.tiles) {
      const def = TILE_DEFS[tile.type];
      const scale = tile.level;
      if (tile.type === 'solar') {
        generationMw += def.powerMw * scale * env.solarFactor;
      } else if (tile.type === 'wind') {
        generationMw += def.powerMw * scale * env.windFactor;
      } else if (tile.type === 'hydro') {
        generationMw += def.powerMw * scale * env.hydroFactor;
      } else if (def.powerMw < 0) {
        demandMw += Math.abs(def.powerMw) * scale;
      }

      if (def.goodsDelta > 0) {
        rawGoodsProduced += def.goodsDelta * scale;
      } else if (def.goodsDelta < 0) {
        rawGoodsConsumed += Math.abs(def.goodsDelta) * scale;
      }
    }

    const netBeforeBattery = generationMw - demandMw;
    let batteryDeltaMwh = 0;
    let powerShortfallMw = 0;
    let powerCurtailmentMw = 0;

    if (netBeforeBattery >= 0) {
      const room = Math.max(0, caps.batteryCapacityMwh - this.batteryStoredMwh);
      const charge = Math.min(netBeforeBattery, caps.batteryMaxRateMw, room);
      this.batteryStoredMwh = Number((this.batteryStoredMwh + charge).toFixed(4));
      batteryDeltaMwh = Number(charge.toFixed(4));
      powerCurtailmentMw = Number((netBeforeBattery - charge).toFixed(4));
    } else {
      const deficit = Math.abs(netBeforeBattery);
      const discharge = Math.min(deficit, caps.batteryMaxRateMw, this.batteryStoredMwh);
      this.batteryStoredMwh = Number((this.batteryStoredMwh - discharge).toFixed(4));
      batteryDeltaMwh = Number((-discharge).toFixed(4));
      powerShortfallMw = Number((deficit - discharge).toFixed(4));
    }

    const powerAvailability = demandMw > 0 ? Math.max(0, Math.min(1, (demandMw - powerShortfallMw) / demandMw)) : 1;
    const goodsProduced = Number((rawGoodsProduced * powerAvailability).toFixed(4));
    const totalAvailableGoods = this.warehouseStoredGoods + goodsProduced;
    const goodsDelivered = Math.min(totalAvailableGoods, rawGoodsConsumed);
    const goodsShortfall = Number(Math.max(0, rawGoodsConsumed - goodsDelivered).toFixed(4));
    const nextGoods = Math.min(caps.goodsCapacity, Math.max(0, totalAvailableGoods - goodsDelivered));
    this.warehouseStoredGoods = Number(nextGoods.toFixed(4));

    const suppliedRatio = rawGoodsConsumed > 0 ? goodsDelivered / rawGoodsConsumed : 1;
    for (const tile of this.grid.tiles) {
      const def = TILE_DEFS[tile.type];
      tile.powered = def.powerMw >= 0 || powerAvailability >= 0.85;
      tile.supplied = def.goodsDelta >= 0 || suppliedRatio >= 0.85;
    }

    // Gentle deterministic population adjustment toward sustainable housing/supply target
    const targetPop = Math.round(
      caps.housingCapacity * (0.55 + 0.25 * powerAvailability + 0.2 * suppliedRatio)
    );
    if (this.population < targetPop) {
      this.population += Math.min(2, targetPop - this.population);
    } else if (this.population > targetPop) {
      this.population -= Math.min(2, this.population - targetPop);
    }

    const employmentRatio =
      this.population > 0 ? Number(Math.min(1, caps.jobsCapacity / this.population).toFixed(3)) : 1;

    this.lastSummary = {
      ...env,
      generationMw: Number(generationMw.toFixed(3)),
      demandMw: Number(demandMw.toFixed(3)),
      netPowerBeforeBatteryMw: Number(netBeforeBattery.toFixed(3)),
      batteryDeltaMwh,
      powerShortfallMw,
      powerCurtailmentMw,
      goodsProduced,
      goodsConsumed: Number(rawGoodsConsumed.toFixed(3)),
      goodsNetDelta: Number((goodsProduced - goodsDelivered).toFixed(3)),
      goodsShortfall,
      employmentRatio,
    };

    this.history.push(this.snapshotSummary());
    if (this.history.length > 72) {
      this.history.shift();
    }
  }

  snapshotSummary() {
    const caps = this.computeCapacities();
    return {
      tick: this.tickCount,
      day: Math.floor(this.tickCount / this.ticksPerDay) + 1,
      hour: this.tickCount % this.ticksPerDay,
      population: this.population,
      housingCapacity: caps.housingCapacity,
      jobsCapacity: caps.jobsCapacity,
      batteryStoredMwh: Number(this.batteryStoredMwh.toFixed(3)),
      batteryCapacityMwh: caps.batteryCapacityMwh,
      warehouseStoredGoods: Number(this.warehouseStoredGoods.toFixed(3)),
      goodsCapacity: caps.goodsCapacity,
      rngState: this.rng.getState(),
      metrics: { ...this.lastSummary },
      tileCounts: this.grid.countByType(),
    };
  }

  exportState() {
    return {
      seed: this.seed,
      ticksPerDay: this.ticksPerDay,
      tickCount: this.tickCount,
      rngState: this.rng.getState(),
      batteryStoredMwh: this.batteryStoredMwh,
      warehouseStoredGoods: this.warehouseStoredGoods,
      population: this.population,
      grid: this.grid.toJSON(),
      summary: this.snapshotSummary(),
      history: this.history,
    };
  }
}
