import { CityGrid, TILE_DEFS, isValidTileType, type GridTile, type SerializedCityGrid, type TileType } from './grid.js';
import { DeterministicRng } from './prng.js';
import {
  BATTERY_ROUNDTRIP_EFFICIENCY,
  WeatherVariabilityModel,
  classifyTileLoadTier,
  dispatchMeritOrderPower,
  type LoadPriorityTier,
  type PowerDispatchResult,
  type WeatherPeek,
  type WeatherState,
} from './power.js';
import {
  CommodityLedger,
  TILE_BUILD_COSTS,
  computeMaterialsAndGoodsStep,
  computeMunicipalBudgetStep,
  computeWaterStep,
  type Commodity,
  type ConservationReport,
  type LedgerAccount,
  type MunicipalBudgetResult,
} from './economy.js';

const ZONE_TYPES = new Set<TileType>(['residential', 'commercial', 'industrial', 'warehouse']);
const TELEMETRY_WINDOW = 240;
const EVENT_LOG_LIMIT = 200;
const ORTHOGONAL_OFFSETS: ReadonlyArray<readonly [number, number]> = [
  [1, 0],
  [-1, 0],
  [0, 1],
  [0, -1],
];

export interface AccessibilitySummary {
  commuteScore: number;
  freightScore: number;
  roadConnectivityRatio: number;
  overallScore: number;
  connectedZoneCount: number;
  totalZoneCount: number;
}

export interface RoadAccessibilityResult extends AccessibilitySummary {
  tileScores: Float64Array;
}

export interface ColonySimulationOptions {
  grid: CityGrid;
  seed?: number;
  ticksPerDay?: number;
  initialCredits?: number;
  scenarioId?: string;
}

export interface TelemetryPoint {
  tick: number;
  supplyMw: number;
  demandMw: number;
  batterySocPct: number;
  treasury: number;
  population: number;
  happinessPct: number;
}

export type EventCategory = 'growth' | 'brownout' | 'deficit';
export type EventSeverity = 'ok' | 'warn' | 'bad';

export interface SimulationEvent {
  tick: number;
  day: number;
  hour: number;
  category: EventCategory;
  severity: EventSeverity;
  message: string;
}

export interface SimulationMetrics extends WeatherPeek {
  generationMw: number;
  demandMw: number;
  netPowerBeforeBatteryMw: number;
  batteryDeltaMwh: number;
  batteryLossMwh: number;
  batteryRoundtripEfficiency: number;
  powerShortfallMw: number;
  powerCurtailmentMw: number;
  goodsProduced: number;
  goodsConsumed: number;
  goodsNetDelta: number;
  goodsShortfall: number;
  waterProducedM3: number;
  waterConsumedM3: number;
  waterShortfallM3: number;
  waterAvailability: number;
  rawMaterialsProduced: number;
  rawMaterialsConsumed: number;
  rawMaterialsShortfall: number;
  taxRevenue: number;
  upkeepCost: number;
  netBudget: number;
  budget: MunicipalBudgetResult;
  employmentRatio: number;
  happiness: number;
  accessibility: AccessibilitySummary;
  powerDispatch: PowerDispatchResult;
  ledgerConservation: ConservationReport;
}

export interface SimulationSummary {
  tick: number;
  day: number;
  hour: number;
  population: number;
  happiness: number;
  housingCapacity: number;
  jobsCapacity: number;
  batteryStoredMwh: number;
  batteryCapacityMwh: number;
  warehouseStoredGoods: number;
  goodsCapacity: number;
  cleanWaterStoredM3: number;
  cleanWaterCapacityM3: number;
  rawMaterialsStored: number;
  rawMaterialsCapacity: number;
  municipalCredits: number;
  rngState: number;
  metrics: SimulationMetrics;
  tileCounts: Record<TileType, number>;
}

export interface ColonyCapacities {
  batteryCapacityMwh: number;
  batteryMaxRateMw: number;
  goodsCapacity: number;
  housingCapacity: number;
  jobsCapacity: number;
  cleanWaterCapacityM3: number;
  rawMaterialsCapacity: number;
}

export interface ExportedSimulationState {
  scenarioId: string;
  seed: number;
  ticksPerDay: number;
  tickCount: number;
  rngState: number;
  batteryStoredMwh: number;
  warehouseStoredGoods: number;
  cleanWaterStoredM3: number;
  rawMaterialsStored: number;
  municipalCredits: number;
  population: number;
  happiness: number;
  weather: WeatherState;
  power: PowerDispatchResult;
  economy: {
    balances: Record<Commodity, number>;
    budget: MunicipalBudgetResult;
    ledger: Record<Commodity, LedgerAccount>;
    conservation: ConservationReport;
  };
  accessibility: AccessibilitySummary;
  grid: SerializedCityGrid;
  summary: SimulationSummary;
  history: SimulationSummary[];
  telemetry: TelemetryPoint[];
  events: SimulationEvent[];
}

function distanceToAccessibilityScore(distance: number | null): number {
  if (distance === null || !Number.isFinite(distance)) {
    return 0;
  }
  return 1 / (1 + Math.max(0, distance - 2) / 10);
}

/**
 * Computes BFS road-connectivity and freight/commute accessibility scores
 * from residential/industrial tiles to warehouses/commercial zones (and vice versa).
 */
export function computeRoadAccessibility(grid: CityGrid): RoadAccessibilityResult {
  const { width, tiles } = grid;
  const totalTiles = tiles.length;

  function bfsFromTargets(targetTypeSet: Set<TileType>): Int32Array {
    const dist = new Int32Array(totalTiles).fill(-1);
    const queue: number[] = [];
    let head = 0;

    for (let i = 0; i < totalTiles; i += 1) {
      const tile = tiles[i];
      if (!targetTypeSet.has(tile.type)) continue;
      for (const [dx, dy] of ORTHOGONAL_OFFSETS) {
        const nx = tile.x + dx;
        const ny = tile.y + dy;
        if (!grid.inBounds(nx, ny)) continue;
        const nIdx = ny * width + nx;
        if (tiles[nIdx].type === 'road' && dist[nIdx] === -1) {
          dist[nIdx] = 1;
          queue.push(nIdx);
        }
      }
    }

    while (head < queue.length) {
      const curIdx = queue[head++];
      const curTile = tiles[curIdx];
      const nextDist = dist[curIdx] + 1;
      for (const [dx, dy] of ORTHOGONAL_OFFSETS) {
        const nx = curTile.x + dx;
        const ny = curTile.y + dy;
        if (!grid.inBounds(nx, ny)) continue;
        const nIdx = ny * width + nx;
        if (tiles[nIdx].type === 'road' && dist[nIdx] === -1) {
          dist[nIdx] = nextDist;
          queue.push(nIdx);
        }
      }
    }

    return dist;
  }

  function minRoadHopDistance(tile: GridTile, roadDist: Int32Array): number | null {
    let best: number | null = null;
    for (const [dx, dy] of ORTHOGONAL_OFFSETS) {
      const nx = tile.x + dx;
      const ny = tile.y + dy;
      if (!grid.inBounds(nx, ny)) continue;
      const nIdx = ny * width + nx;
      if (tiles[nIdx].type === 'road' && roadDist[nIdx] !== -1) {
        const totalDist = roadDist[nIdx] + 1;
        if (best === null || totalDist < best) {
          best = totalDist;
        }
      }
    }
    return best;
  }

  let hasCommercial = false;
  let hasWarehouse = false;
  let hasResidential = false;
  let hasIndustrial = false;
  for (const tile of tiles) {
    if (tile.type === 'commercial') hasCommercial = true;
    else if (tile.type === 'warehouse') hasWarehouse = true;
    else if (tile.type === 'residential') hasResidential = true;
    else if (tile.type === 'industrial') hasIndustrial = true;
  }

  const distToCommercial = bfsFromTargets(new Set(['commercial']));
  const distToWarehouse = bfsFromTargets(new Set(['warehouse']));
  const distToResidential = bfsFromTargets(new Set(['residential']));
  const distToIndustrial = bfsFromTargets(new Set(['industrial']));

  const tileScores = new Float64Array(totalTiles);
  let commuteWeightSum = 0;
  let commuteWeightedScore = 0;
  let freightWeightSum = 0;
  let freightWeightedScore = 0;
  let overallWeightSum = 0;
  let overallWeightedScore = 0;
  let connectedZoneCount = 0;
  let totalZoneCount = 0;

  for (let i = 0; i < totalTiles; i += 1) {
    const tile = tiles[i];
    if (!ZONE_TYPES.has(tile.type)) {
      tile.roadConnected = false;
      tile.accessibility = 0;
      tileScores[i] = 0;
      continue;
    }

    totalZoneCount += 1;
    let score = 0;

    if (tile.type === 'residential') {
      const dComm = minRoadHopDistance(tile, distToCommercial);
      const dWare = minRoadHopDistance(tile, distToWarehouse);
      const commScore = distanceToAccessibilityScore(dComm);
      const wareScore = distanceToAccessibilityScore(dWare);

      if (hasCommercial && hasWarehouse) {
        score = 0.75 * commScore + 0.25 * wareScore;
      } else if (hasCommercial) {
        score = commScore;
      } else if (hasWarehouse) {
        score = wareScore;
      }

      const commuteMetric = hasCommercial ? commScore : wareScore;
      commuteWeightSum += tile.level;
      commuteWeightedScore += commuteMetric * tile.level;
    } else if (tile.type === 'industrial') {
      const dWare = minRoadHopDistance(tile, distToWarehouse);
      const dComm = minRoadHopDistance(tile, distToCommercial);
      let bestFreightDist: number | null = null;
      if (dWare !== null && dComm !== null) {
        bestFreightDist = Math.min(dWare, dComm);
      } else {
        bestFreightDist = dWare ?? dComm;
      }
      score = distanceToAccessibilityScore(bestFreightDist);

      freightWeightSum += tile.level;
      freightWeightedScore += score * tile.level;
    } else if (tile.type === 'commercial') {
      const dRes = minRoadHopDistance(tile, distToResidential);
      const dInd = minRoadHopDistance(tile, distToIndustrial);
      const resScore = distanceToAccessibilityScore(dRes);
      const indScore = distanceToAccessibilityScore(dInd);
      if (hasResidential && hasIndustrial) {
        score = 0.65 * resScore + 0.35 * indScore;
      } else if (hasResidential) {
        score = resScore;
      } else if (hasIndustrial) {
        score = indScore;
      }
    } else if (tile.type === 'warehouse') {
      const dInd = minRoadHopDistance(tile, distToIndustrial);
      const dRes = minRoadHopDistance(tile, distToResidential);
      const indScore = distanceToAccessibilityScore(dInd);
      const resScore = distanceToAccessibilityScore(dRes);
      if (hasIndustrial && hasResidential) {
        score = 0.65 * indScore + 0.35 * resScore;
      } else if (hasIndustrial) {
        score = indScore;
      } else if (hasResidential) {
        score = resScore;
      }
    }

    const roundedScore = Number(score.toFixed(4));
    tileScores[i] = score;
    tile.accessibility = roundedScore;
    tile.roadConnected = score > 0;
    if (tile.roadConnected) {
      connectedZoneCount += 1;
    }

    overallWeightSum += tile.level;
    overallWeightedScore += score * tile.level;
  }

  const commuteScore =
    commuteWeightSum > 0 ? Number((commuteWeightedScore / commuteWeightSum).toFixed(4)) : 0;
  const freightScore =
    freightWeightSum > 0 ? Number((freightWeightedScore / freightWeightSum).toFixed(4)) : 0;
  const overallScore =
    overallWeightSum > 0 ? Number((overallWeightedScore / overallWeightSum).toFixed(4)) : 0;
  const roadConnectivityRatio =
    totalZoneCount > 0 ? Number((connectedZoneCount / totalZoneCount).toFixed(4)) : 0;

  return {
    tileScores,
    commuteScore,
    freightScore,
    overallScore,
    roadConnectivityRatio,
    connectedZoneCount,
    totalZoneCount,
  };
}

/**
 * Fixed-timestep colony simulation with clean-grid merit-order power dispatch,
 * multi-commodity conservation ledger, and BFS road-connectivity accessibility.
 * Each tick represents 1 simulated hour (24 ticks = 1 day).
 */
export class ColonySimulation {
  readonly grid: CityGrid;
  readonly seed: number;
  readonly rng: DeterministicRng;
  readonly ticksPerDay: number;
  tickCount: number;
  readonly scenarioId: string;

  batteryStoredMwh: number;
  warehouseStoredGoods: number;
  cleanWaterStoredM3: number;
  rawMaterialsStored: number;
  municipalCredits: number;
  population: number;
  happiness: number;

  readonly weather: WeatherVariabilityModel;
  readonly ledger: CommodityLedger;

  lastAccessibility: RoadAccessibilityResult;
  lastPowerDispatch: PowerDispatchResult;
  lastBudget: MunicipalBudgetResult;
  lastSummary: SimulationMetrics;
  history: SimulationSummary[];
  telemetry: TelemetryPoint[];
  events: SimulationEvent[];

  private readonly eventState: {
    inBrownout: boolean;
    lastBrownoutLogTick: number;
    inDeficit: boolean;
    lastDeficitLogTick: number;
    lastGrowthPop: number;
    lastGrowthLogTick: number;
  };

  constructor({
    grid,
    seed = 2026,
    ticksPerDay = 24,
    initialCredits = 1000,
    scenarioId = 'custom',
  }: ColonySimulationOptions) {
    if (!(grid instanceof CityGrid)) {
      throw new Error('ColonySimulation requires a CityGrid instance');
    }
    this.grid = grid;
    this.seed = seed >>> 0;
    this.rng = new DeterministicRng(this.seed);
    this.ticksPerDay = ticksPerDay;
    this.tickCount = 0;
    this.scenarioId = scenarioId;

    const initialCapacities = this.computeCapacities();
    this.batteryStoredMwh = Number((initialCapacities.batteryCapacityMwh * 0.5).toFixed(3));
    this.warehouseStoredGoods = Number((initialCapacities.goodsCapacity * 0.4).toFixed(3));
    this.cleanWaterStoredM3 = Number((initialCapacities.cleanWaterCapacityM3 * 0.5).toFixed(3));
    this.rawMaterialsStored = Number((initialCapacities.rawMaterialsCapacity * 0.4).toFixed(3));
    this.municipalCredits = Number(initialCredits);
    this.population = Math.round(initialCapacities.housingCapacity * 0.75);

    this.weather = new WeatherVariabilityModel();
    this.ledger = new CommodityLedger({
      powerMwh: this.batteryStoredMwh,
      cleanWaterM3: this.cleanWaterStoredM3,
      rawMaterials: this.rawMaterialsStored,
      finishedGoods: this.warehouseStoredGoods,
      municipalCredits: this.municipalCredits,
    });

    this.lastAccessibility = this.refreshAccessibility();
    this.happiness = this.#computeInitialHappiness(initialCapacities);
    this.lastPowerDispatch = dispatchMeritOrderPower({
      batteryStoredMwh: this.batteryStoredMwh,
      batteryCapacityMwh: initialCapacities.batteryCapacityMwh,
      batteryMaxRateMw: initialCapacities.batteryMaxRateMw,
    });
    this.lastBudget = computeMunicipalBudgetStep({
      gridTiles: this.grid.tiles,
      population: this.population,
      happiness: this.happiness,
      employmentRatio:
        this.population > 0 ? Math.min(1, initialCapacities.jobsCapacity / this.population) : 1,
      goodsProduced: 0,
      suppliedRatio: 1,
      tileAccessibility: this.lastAccessibility.tileScores,
    });

    this.lastSummary = this.evaluateEnvironment(0);
    this.history = [this.snapshotSummary()];
    this.telemetry = [this.#buildTelemetryPoint()];
    this.events = [];
    this.eventState = {
      inBrownout: false,
      lastBrownoutLogTick: -999,
      inDeficit: false,
      lastDeficitLogTick: -999,
      lastGrowthPop: this.population,
      lastGrowthLogTick: -999,
    };
  }

  #buildTelemetryPoint(): TelemetryPoint {
    const caps = this.computeCapacities();
    const batPct =
      caps.batteryCapacityMwh > 0
        ? Number(((this.batteryStoredMwh / caps.batteryCapacityMwh) * 100).toFixed(1))
        : 0;
    return {
      tick: this.tickCount,
      supplyMw: Number((this.lastSummary?.generationMw ?? 0).toFixed(2)),
      demandMw: Number((this.lastSummary?.demandMw ?? 0).toFixed(2)),
      batterySocPct: batPct,
      treasury: Number(this.municipalCredits.toFixed(1)),
      population: this.population,
      happinessPct: Number((this.happiness * 100).toFixed(1)),
    };
  }

  #pushEvent(category: EventCategory, severity: EventSeverity, message: string): void {
    this.events.push({
      tick: this.tickCount,
      day: Math.floor(this.tickCount / this.ticksPerDay) + 1,
      hour: this.tickCount % this.ticksPerDay,
      category,
      severity,
      message,
    });
    if (this.events.length > EVENT_LOG_LIMIT) {
      this.events.shift();
    }
  }

  buildTile(
    x: number,
    y: number,
    type: string,
    level: number = 1
  ): { tile: GridTile; buildCost: number; conservation: ConservationReport } {
    if (!Number.isInteger(x) || !Number.isInteger(y)) {
      throw new RangeError(`Tile coordinates must be integers, got (${x}, ${y})`);
    }
    if (!this.grid.inBounds(x, y)) {
      throw new RangeError(
        `Coordinates (${x}, ${y}) out of bounds for ${this.grid.width}x${this.grid.height}`
      );
    }
    if (typeof type !== 'string' || !isValidTileType(type)) {
      throw new Error(`Invalid tile type: ${String(type)}`);
    }
    const parsedLevel = level === undefined || level === null ? 1 : Number(level);
    if (!Number.isFinite(parsedLevel)) {
      throw new RangeError(`Invalid tile level: ${level}`);
    }
    const resolvedLevel = Math.max(1, Math.min(3, Math.trunc(parsedLevel)));

    const existing = this.grid.getTile(x, y);
    const samePlacement = existing.type === type && existing.level === resolvedLevel;
    const unitCost = TILE_BUILD_COSTS[type] ?? 0;
    const buildCost = samePlacement ? 0 : unitCost * resolvedLevel;

    const tile = this.grid.setTile(x, y, type, resolvedLevel);
    if (buildCost > 0) {
      this.municipalCredits -= buildCost;
      this.ledger.recordTick('municipalCredits', {
        produced: 0,
        consumed: buildCost,
        losses: 0,
        expectedClosing: this.municipalCredits,
      });
    }

    this.refreshAccessibility();
    const conservation = this.ledger.verifyConservation();
    if (this.lastSummary) {
      this.lastSummary.ledgerConservation = conservation;
      this.lastSummary.accessibility = {
        commuteScore: this.lastAccessibility.commuteScore,
        freightScore: this.lastAccessibility.freightScore,
        roadConnectivityRatio: this.lastAccessibility.roadConnectivityRatio,
        overallScore: this.lastAccessibility.overallScore,
        connectedZoneCount: this.lastAccessibility.connectedZoneCount,
        totalZoneCount: this.lastAccessibility.totalZoneCount,
      };
    }
    if (this.telemetry.length > 0) {
      this.telemetry[this.telemetry.length - 1] = this.#buildTelemetryPoint();
    }

    if (!samePlacement && ZONE_TYPES.has(type)) {
      this.#pushEvent(
        'growth',
        'ok',
        `New ${TILE_DEFS[type].label} (L${resolvedLevel}) developed at (${x}, ${y})`
      );
    }

    return { tile, buildCost, conservation };
  }

  #computeInitialHappiness(caps: ColonyCapacities): number {
    const employmentRatio =
      this.population > 0 ? Math.min(1, caps.jobsCapacity / this.population) : 1;
    const commuteFactor =
      this.lastAccessibility.commuteScore > 0
        ? this.lastAccessibility.commuteScore
        : this.lastAccessibility.overallScore;
    const score = 0.7 + 0.15 * commuteFactor + 0.15 * employmentRatio;
    return Number(Math.max(0, Math.min(1, score)).toFixed(4));
  }

  computeCapacities(): ColonyCapacities {
    let batteryCapacityMwh = 0;
    let batteryMaxRateMw = 0;
    let goodsCapacity = 0;
    let housingCapacity = 0;
    let jobsCapacity = 0;
    let hydroLevels = 0;
    let warehouseLevels = 0;
    let waterPumpLevels = 0;

    for (const tile of this.grid.tiles) {
      const def = TILE_DEFS[tile.type];
      const scale = tile.level;
      batteryCapacityMwh += def.storageMwh * scale;
      batteryMaxRateMw += def.maxRateMw * scale;
      goodsCapacity += def.goodsCapacity * scale;
      housingCapacity += def.housing * scale;
      jobsCapacity += def.jobs * scale;
      if (tile.type === 'hydro') hydroLevels += scale;
      if (tile.type === 'warehouse') warehouseLevels += scale;
      if (tile.type === 'water_pump') waterPumpLevels += scale;
    }

    const cleanWaterCapacityM3 =
      200 + hydroLevels * 150 + warehouseLevels * 50 + waterPumpLevels * 100;
    const rawMaterialsCapacity = Math.max(120, goodsCapacity);

    return {
      batteryCapacityMwh,
      batteryMaxRateMw,
      goodsCapacity,
      housingCapacity,
      jobsCapacity,
      cleanWaterCapacityM3,
      rawMaterialsCapacity,
    };
  }

  /**
   * Recomputes BFS road connectivity and accessibility scores across the grid.
   */
  refreshAccessibility(): RoadAccessibilityResult {
    this.lastAccessibility = computeRoadAccessibility(this.grid);
    return this.lastAccessibility;
  }

  /**
   * Evaluates current weather factors and baseline telemetry without advancing RNG state.
   */
  evaluateEnvironment(hourOfDay: number): SimulationMetrics {
    const env = this.weather.peek(hourOfDay, this.ticksPerDay);
    const caps = this.computeCapacities();
    const employmentRatio =
      this.population > 0 ? Number(Math.min(1, caps.jobsCapacity / this.population).toFixed(3)) : 1;

    return {
      ...env,
      generationMw: 0,
      demandMw: 0,
      netPowerBeforeBatteryMw: 0,
      batteryDeltaMwh: 0,
      batteryLossMwh: 0,
      batteryRoundtripEfficiency: BATTERY_ROUNDTRIP_EFFICIENCY,
      powerShortfallMw: 0,
      powerCurtailmentMw: 0,
      goodsProduced: 0,
      goodsConsumed: 0,
      goodsNetDelta: 0,
      goodsShortfall: 0,
      waterProducedM3: 0,
      waterConsumedM3: 0,
      waterShortfallM3: 0,
      waterAvailability: 1,
      rawMaterialsProduced: 0,
      rawMaterialsConsumed: 0,
      rawMaterialsShortfall: 0,
      taxRevenue: Number((this.lastBudget?.taxRevenue?.total ?? 0).toFixed(3)),
      upkeepCost: Number((this.lastBudget?.upkeepCost?.total ?? 0).toFixed(3)),
      netBudget: Number((this.lastBudget?.netBudget ?? 0).toFixed(3)),
      budget: this.lastBudget,
      employmentRatio,
      happiness: this.happiness,
      accessibility: {
        commuteScore: this.lastAccessibility.commuteScore,
        freightScore: this.lastAccessibility.freightScore,
        roadConnectivityRatio: this.lastAccessibility.roadConnectivityRatio,
        overallScore: this.lastAccessibility.overallScore,
        connectedZoneCount: this.lastAccessibility.connectedZoneCount,
        totalZoneCount: this.lastAccessibility.totalZoneCount,
      },
      powerDispatch: this.lastPowerDispatch,
      ledgerConservation: this.ledger.verifyConservation(),
    };
  }

  /**
   * Advances simulation by 1 or more fixed-timestep ticks (1 hour per tick).
   */
  step(steps: number = 1): SimulationSummary {
    if (!Number.isInteger(steps) || steps < 1) {
      throw new RangeError(`steps must be a positive integer, got ${steps}`);
    }
    for (let i = 0; i < steps; i += 1) {
      this.#stepOne();
    }
    return this.snapshotSummary();
  }

  #stepOne(): void {
    this.tickCount += 1;
    const hourOfDay = this.tickCount % this.ticksPerDay;
    const caps = this.computeCapacities();
    const access = this.refreshAccessibility();
    const env = this.weather.step(this.rng, hourOfDay, this.ticksPerDay);

    let hydroAvailableMw = 0;
    let solarAvailableMw = 0;
    let windAvailableMw = 0;
    const demandByTierMw: Record<LoadPriorityTier, number> = {
      essential: 0,
      residential: 0,
      commercial: 0,
      industrial: 0,
    };

    for (const tile of this.grid.tiles) {
      const def = TILE_DEFS[tile.type];
      const scale = tile.level;
      if (tile.type === 'hydro') {
        hydroAvailableMw += def.powerMw * scale * env.hydroFactor;
      } else if (tile.type === 'solar') {
        solarAvailableMw += def.powerMw * scale * env.solarFactor;
      } else if (tile.type === 'wind') {
        windAvailableMw += def.powerMw * scale * env.windFactor;
      } else if (def.powerMw < 0) {
        const tier = classifyTileLoadTier(tile.type) ?? 'essential';
        demandByTierMw[tier] += Math.abs(def.powerMw) * scale;
      }
    }

    const dispatch = dispatchMeritOrderPower({
      hydroAvailableMw,
      solarAvailableMw,
      windAvailableMw,
      demandByTierMw,
      batteryStoredMwh: this.batteryStoredMwh,
      batteryCapacityMwh: caps.batteryCapacityMwh,
      batteryMaxRateMw: caps.batteryMaxRateMw,
    });
    this.batteryStoredMwh = dispatch.battery.nextStoredMwh;
    this.lastPowerDispatch = dispatch;

    const tilePowerRatios = new Float64Array(this.grid.tiles.length);
    for (let i = 0; i < this.grid.tiles.length; i += 1) {
      const tile = this.grid.tiles[i];
      const tier = classifyTileLoadTier(tile.type);
      const powerRatio = tier ? dispatch.tiers[tier].availabilityRatio : 1;
      tilePowerRatios[i] = powerRatio;
      tile.powerRatio = Number(powerRatio.toFixed(4));
      tile.powered = !tier || powerRatio >= 0.85;
    }

    const powerAvailability =
      dispatch.demandMw > 0 ? Math.max(0, Math.min(1, dispatch.servedMw / dispatch.demandMw)) : 1;

    const water = computeWaterStep({
      gridTiles: this.grid.tiles,
      population: this.population,
      cleanWaterStoredM3: this.cleanWaterStoredM3,
      cleanWaterCapacityM3: caps.cleanWaterCapacityM3,
      powerAvailability,
      tilePowerRatios,
    });
    this.cleanWaterStoredM3 = water.nextStoredM3;

    const materialsAndGoods = computeMaterialsAndGoodsStep({
      gridTiles: this.grid.tiles,
      rawMaterialsStored: this.rawMaterialsStored,
      rawMaterialsCapacity: caps.rawMaterialsCapacity,
      warehouseStoredGoods: this.warehouseStoredGoods,
      goodsCapacity: caps.goodsCapacity,
      tileAccessibility: access.tileScores,
      tilePowerRatios,
    });
    this.rawMaterialsStored = materialsAndGoods.rawMaterials.nextStored;
    this.warehouseStoredGoods = materialsAndGoods.finishedGoods.nextStored;

    const suppliedRatio = materialsAndGoods.finishedGoods.suppliedRatio;
    const supplyOk = suppliedRatio >= 0.85 && water.availabilityRatio >= 0.75;
    for (const tile of this.grid.tiles) {
      const def = TILE_DEFS[tile.type];
      tile.supplied = def.goodsDelta >= 0 || supplyOk;
    }

    const residentialPowerRatio = dispatch.tiers.residential.availabilityRatio;
    const preEmploymentRatio =
      this.population > 0 ? Math.min(1, caps.jobsCapacity / this.population) : 1;
    const commuteFactor =
      access.commuteScore > 0 || this.grid.tiles.some((t) => t.type === 'commercial')
        ? access.commuteScore
        : access.overallScore;

    const rawHappiness =
      0.3 * residentialPowerRatio +
      0.2 * water.availabilityRatio +
      0.2 * suppliedRatio +
      0.15 * commuteFactor +
      0.15 * preEmploymentRatio;
    this.happiness = Number(Math.max(0, Math.min(1, rawHappiness)).toFixed(4));

    const prevPopulation = this.population;
    const targetPop = Math.round(
      caps.housingCapacity * (0.45 + 0.35 * this.happiness + 0.2 * powerAvailability)
    );
    if (this.population < targetPop) {
      this.population += Math.min(2, targetPop - this.population);
    } else if (this.population > targetPop) {
      this.population -= Math.min(2, this.population - targetPop);
    }

    const employmentRatio =
      this.population > 0 ? Number(Math.min(1, caps.jobsCapacity / this.population).toFixed(3)) : 1;

    const budget = computeMunicipalBudgetStep({
      gridTiles: this.grid.tiles,
      population: this.population,
      happiness: this.happiness,
      employmentRatio,
      goodsProduced: materialsAndGoods.finishedGoods.produced,
      suppliedRatio,
      tileAccessibility: access.tileScores,
      tilePowerRatios,
    });
    this.municipalCredits += budget.netBudget;
    this.lastBudget = budget;

    this.ledger.recordTick('powerMwh', {
      produced: dispatch.generationBySourceMw.total,
      consumed: dispatch.servedMw,
      losses: dispatch.battery.lossMwh + dispatch.curtailedMw,
      expectedClosing: this.batteryStoredMwh,
    });
    this.ledger.recordTick('cleanWaterM3', {
      produced: water.producedM3,
      consumed: water.consumedM3,
      losses: water.lossesM3,
      expectedClosing: this.cleanWaterStoredM3,
    });
    this.ledger.recordTick('rawMaterials', {
      produced: materialsAndGoods.rawMaterials.produced,
      consumed: materialsAndGoods.rawMaterials.consumed,
      losses: materialsAndGoods.rawMaterials.losses,
      expectedClosing: this.rawMaterialsStored,
    });
    this.ledger.recordTick('finishedGoods', {
      produced: materialsAndGoods.finishedGoods.produced,
      consumed: materialsAndGoods.finishedGoods.consumed,
      losses: materialsAndGoods.finishedGoods.losses,
      expectedClosing: this.warehouseStoredGoods,
    });
    this.ledger.recordTick('municipalCredits', {
      produced: budget.taxRevenue.total,
      consumed: budget.upkeepCost.total,
      losses: 0,
      expectedClosing: this.municipalCredits,
    });

    const conservation = this.ledger.verifyConservation();

    this.lastSummary = {
      ...env,
      generationMw: Number(dispatch.generationBySourceMw.total.toFixed(3)),
      demandMw: Number(dispatch.demandMw.toFixed(3)),
      netPowerBeforeBatteryMw: Number(dispatch.netBeforeBatteryMw.toFixed(3)),
      batteryDeltaMwh: Number(dispatch.battery.deltaStoredMwh.toFixed(4)),
      batteryLossMwh: Number(dispatch.battery.lossMwh.toFixed(4)),
      batteryRoundtripEfficiency: BATTERY_ROUNDTRIP_EFFICIENCY,
      powerShortfallMw: Number(dispatch.shortfallMw.toFixed(4)),
      powerCurtailmentMw: Number(dispatch.curtailedMw.toFixed(4)),
      goodsProduced: Number(materialsAndGoods.finishedGoods.produced.toFixed(4)),
      goodsConsumed: Number(materialsAndGoods.finishedGoods.demand.toFixed(3)),
      goodsNetDelta: Number(
        (
          materialsAndGoods.finishedGoods.produced - materialsAndGoods.finishedGoods.consumed
        ).toFixed(3)
      ),
      goodsShortfall: Number(materialsAndGoods.finishedGoods.shortfall.toFixed(4)),
      waterProducedM3: Number(water.producedM3.toFixed(3)),
      waterConsumedM3: Number(water.consumedM3.toFixed(3)),
      waterShortfallM3: Number(water.shortfallM3.toFixed(4)),
      waterAvailability: Number(water.availabilityRatio.toFixed(4)),
      rawMaterialsProduced: Number(materialsAndGoods.rawMaterials.produced.toFixed(3)),
      rawMaterialsConsumed: Number(materialsAndGoods.rawMaterials.consumed.toFixed(3)),
      rawMaterialsShortfall: Number(materialsAndGoods.rawMaterials.shortfall.toFixed(4)),
      taxRevenue: Number(budget.taxRevenue.total.toFixed(3)),
      upkeepCost: Number(budget.upkeepCost.total.toFixed(3)),
      netBudget: Number(budget.netBudget.toFixed(3)),
      budget,
      employmentRatio,
      happiness: this.happiness,
      accessibility: {
        commuteScore: access.commuteScore,
        freightScore: access.freightScore,
        roadConnectivityRatio: access.roadConnectivityRatio,
        overallScore: access.overallScore,
        connectedZoneCount: access.connectedZoneCount,
        totalZoneCount: access.totalZoneCount,
      },
      powerDispatch: dispatch,
      ledgerConservation: conservation,
    };

    this.history.push(this.snapshotSummary());
    if (this.history.length > 72) {
      this.history.shift();
    }

    this.telemetry.push(this.#buildTelemetryPoint());
    if (this.telemetry.length > TELEMETRY_WINDOW) {
      this.telemetry.shift();
    }

    if (dispatch.loadSheddingActive) {
      if (!this.eventState.inBrownout || this.tickCount - this.eventState.lastBrownoutLogTick >= 12) {
        const shedTiers = (['industrial', 'commercial', 'residential', 'essential'] as const).filter(
          (t) => dispatch.tiers[t].shedMw > 1e-6
        );
        const tierLabel = shedTiers.length > 0 ? ` (shed: ${shedTiers.join(', ')})` : '';
        this.#pushEvent(
          'brownout',
          'bad',
          `Grid brownout: -${dispatch.shortfallMw.toFixed(1)} MW shortfall${tierLabel}`
        );
        this.eventState.inBrownout = true;
        this.eventState.lastBrownoutLogTick = this.tickCount;
      }
    } else if (this.eventState.inBrownout) {
      this.#pushEvent('brownout', 'ok', 'Grid power stabilized; brownout cleared');
      this.eventState.inBrownout = false;
    }

    if (budget.netBudget < -1e-6 || this.municipalCredits < 0) {
      if (!this.eventState.inDeficit || this.tickCount - this.eventState.lastDeficitLogTick >= 12) {
        const sev: EventSeverity = this.municipalCredits < 0 ? 'bad' : 'warn';
        this.#pushEvent(
          'deficit',
          sev,
          `Budget deficit: ${budget.netBudget.toFixed(1)} cr/h (treasury ${Math.round(this.municipalCredits)} cr)`
        );
        this.eventState.inDeficit = true;
        this.eventState.lastDeficitLogTick = this.tickCount;
      }
    } else if (this.eventState.inDeficit) {
      this.#pushEvent(
        'deficit',
        'ok',
        `Municipal budget returned to surplus (+${budget.netBudget.toFixed(1)} cr/h)`
      );
      this.eventState.inDeficit = false;
    }

    if (this.population > prevPopulation) {
      const popGain = this.population - this.eventState.lastGrowthPop;
      if (popGain >= 4 || this.tickCount - this.eventState.lastGrowthLogTick >= 12) {
        const delta = this.population - this.eventState.lastGrowthPop;
        this.#pushEvent(
          'growth',
          'ok',
          `Zones growing: population reached ${this.population} (${delta >= 0 ? '+' : ''}${delta})`
        );
        this.eventState.lastGrowthPop = this.population;
        this.eventState.lastGrowthLogTick = this.tickCount;
      }
    } else if (this.population < this.eventState.lastGrowthPop) {
      this.eventState.lastGrowthPop = this.population;
    }
  }

  snapshotSummary(): SimulationSummary {
    const caps = this.computeCapacities();
    return {
      tick: this.tickCount,
      day: Math.floor(this.tickCount / this.ticksPerDay) + 1,
      hour: this.tickCount % this.ticksPerDay,
      population: this.population,
      happiness: this.happiness,
      housingCapacity: caps.housingCapacity,
      jobsCapacity: caps.jobsCapacity,
      batteryStoredMwh: Number(this.batteryStoredMwh.toFixed(3)),
      batteryCapacityMwh: caps.batteryCapacityMwh,
      warehouseStoredGoods: Number(this.warehouseStoredGoods.toFixed(3)),
      goodsCapacity: caps.goodsCapacity,
      cleanWaterStoredM3: Number(this.cleanWaterStoredM3.toFixed(3)),
      cleanWaterCapacityM3: caps.cleanWaterCapacityM3,
      rawMaterialsStored: Number(this.rawMaterialsStored.toFixed(3)),
      rawMaterialsCapacity: caps.rawMaterialsCapacity,
      municipalCredits: Number(this.municipalCredits.toFixed(3)),
      rngState: this.rng.getState(),
      metrics: { ...this.lastSummary },
      tileCounts: this.grid.countByType(),
    };
  }

  exportState(): ExportedSimulationState {
    return {
      scenarioId: this.scenarioId,
      seed: this.seed,
      ticksPerDay: this.ticksPerDay,
      tickCount: this.tickCount,
      rngState: this.rng.getState(),
      batteryStoredMwh: this.batteryStoredMwh,
      warehouseStoredGoods: this.warehouseStoredGoods,
      cleanWaterStoredM3: this.cleanWaterStoredM3,
      rawMaterialsStored: this.rawMaterialsStored,
      municipalCredits: this.municipalCredits,
      population: this.population,
      happiness: this.happiness,
      weather: this.weather.getState(),
      power: this.lastPowerDispatch,
      economy: {
        balances: this.ledger.getBalances(),
        budget: this.lastBudget,
        ledger: this.ledger.exportState(),
        conservation: this.ledger.verifyConservation(),
      },
      accessibility: {
        commuteScore: this.lastAccessibility.commuteScore,
        freightScore: this.lastAccessibility.freightScore,
        roadConnectivityRatio: this.lastAccessibility.roadConnectivityRatio,
        overallScore: this.lastAccessibility.overallScore,
        connectedZoneCount: this.lastAccessibility.connectedZoneCount,
        totalZoneCount: this.lastAccessibility.totalZoneCount,
      },
      grid: this.grid.toJSON(),
      summary: this.snapshotSummary(),
      history: this.history,
      telemetry: this.telemetry,
      events: this.events,
    };
  }
}
