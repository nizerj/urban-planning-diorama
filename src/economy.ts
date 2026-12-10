import { TILE_DEFS, type GridTile, type TileType } from './grid.js';

/**
 * Multi-commodity conservation ledger (Power MWh, Clean Water m3, Raw Materials,
 * Finished Goods, Municipal Credits) and municipal tax vs infrastructure upkeep budget.
 */

export type Commodity =
  | 'powerMwh'
  | 'cleanWaterM3'
  | 'rawMaterials'
  | 'finishedGoods'
  | 'municipalCredits';

export const COMMODITIES: readonly Commodity[] = Object.freeze([
  'powerMwh',
  'cleanWaterM3',
  'rawMaterials',
  'finishedGoods',
  'municipalCredits',
]);

export const TILE_UPKEEP_RATES: Readonly<Record<TileType, number>> = Object.freeze({
  empty: 0,
  road: 0.25,
  rail: 0.6,
  residential: 0.3,
  commercial: 0.4,
  industrial: 0.6,
  solar: 0.8,
  wind: 0.7,
  hydro: 1.4,
  battery: 0.9,
  warehouse: 1.1,
  water_pump: 0.75,
});

export const TILE_BUILD_COSTS: Readonly<Record<TileType, number>> = Object.freeze({
  empty: 0,
  road: 5,
  rail: 12,
  residential: 25,
  commercial: 35,
  industrial: 45,
  solar: 40,
  wind: 45,
  hydro: 90,
  battery: 55,
  warehouse: 40,
  water_pump: 35,
});

type UpkeepGroup = 'transport' | 'power' | 'logistics' | 'civicZones';

const UPKEEP_GROUP: Readonly<Partial<Record<TileType, UpkeepGroup>>> = Object.freeze({
  road: 'transport',
  rail: 'transport',
  solar: 'power',
  wind: 'power',
  hydro: 'power',
  battery: 'power',
  warehouse: 'logistics',
  water_pump: 'logistics',
  residential: 'civicZones',
  commercial: 'civicZones',
  industrial: 'civicZones',
});

export interface LedgerTickRecord {
  opening: number;
  produced: number;
  consumed: number;
  losses: number;
  closing: number;
  netChange: number;
}

export interface LedgerAccount {
  initialBalance: number;
  balance: number;
  totalProduced: number;
  totalConsumed: number;
  totalLosses: number;
  lastTick: LedgerTickRecord;
}

export interface RecordTickInput {
  produced?: number;
  consumed?: number;
  losses?: number;
  expectedClosing?: number | null;
}

export interface CommodityConservationStatus {
  valid: boolean;
  discrepancy: number;
  balance: number;
  initialBalance: number;
  totalProduced: number;
  totalConsumed: number;
  totalLosses: number;
}

export interface ConservationReport {
  valid: boolean;
  maxDiscrepancy: number;
  byCommodity: Record<Commodity, CommodityConservationStatus>;
}

export interface WaterStepInput {
  gridTiles: readonly GridTile[];
  population?: number;
  cleanWaterStoredM3?: number;
  cleanWaterCapacityM3?: number;
  powerAvailability?: number;
  tilePowerRatios?: Float64Array | readonly number[] | null;
}

export interface WaterStepResult {
  producedM3: number;
  demandM3: number;
  consumedM3: number;
  lossesM3: number;
  shortfallM3: number;
  nextStoredM3: number;
  availabilityRatio: number;
}

export interface MaterialsAndGoodsStepInput {
  gridTiles: readonly GridTile[];
  rawMaterialsStored?: number;
  rawMaterialsCapacity?: number;
  warehouseStoredGoods?: number;
  goodsCapacity?: number;
  tileAccessibility?: Float64Array | readonly number[] | null;
  tilePowerRatios?: Float64Array | readonly number[] | null;
}

export interface MaterialsAndGoodsStepResult {
  rawMaterials: {
    produced: number;
    demand: number;
    consumed: number;
    losses: number;
    shortfall: number;
    nextStored: number;
  };
  finishedGoods: {
    produced: number;
    demand: number;
    consumed: number;
    losses: number;
    shortfall: number;
    nextStored: number;
    suppliedRatio: number;
  };
}

export interface MunicipalBudgetStepInput {
  gridTiles: readonly GridTile[];
  population?: number;
  happiness?: number;
  employmentRatio?: number;
  goodsProduced?: number;
  suppliedRatio?: number;
  tileAccessibility?: Float64Array | readonly number[] | null;
  tilePowerRatios?: Float64Array | readonly number[] | null;
}

export interface MunicipalBudgetResult {
  taxRevenue: {
    residential: number;
    commercial: number;
    industrial: number;
    total: number;
  };
  upkeepCost: {
    transport: number;
    power: number;
    logistics: number;
    civicZones: number;
    total: number;
  };
  netBudget: number;
}

/**
 * Double-entry style conservation ledger tracking opening, inflows/production,
 * outflows/consumption, losses/spillage, and closing balances per commodity.
 */
export class CommodityLedger {
  private readonly accounts: Record<Commodity, LedgerAccount>;

  constructor(initialBalances: Partial<Record<Commodity, number>> = {}) {
    this.accounts = {} as Record<Commodity, LedgerAccount>;
    for (const commodity of COMMODITIES) {
      const initial = Number(initialBalances[commodity] ?? 0);
      this.accounts[commodity] = {
        initialBalance: initial,
        balance: initial,
        totalProduced: 0,
        totalConsumed: 0,
        totalLosses: 0,
        lastTick: {
          opening: initial,
          produced: 0,
          consumed: 0,
          losses: 0,
          closing: initial,
          netChange: 0,
        },
      };
    }
  }

  /**
   * Records 1 tick of flows for a commodity and verifies exact mass/energy/credit conservation.
   */
  recordTick(
    commodity: Commodity,
    { produced = 0, consumed = 0, losses = 0, expectedClosing = null }: RecordTickInput = {}
  ): LedgerTickRecord {
    const account = this.accounts[commodity];
    if (!account) {
      throw new Error(`Unknown ledger commodity: ${String(commodity)}`);
    }

    const opening = account.balance;
    const computedClosing = opening + produced - consumed - losses;
    const closing = expectedClosing !== null ? expectedClosing : computedClosing;

    const discrepancy = Math.abs(computedClosing - closing);
    if (discrepancy > 1e-6) {
      throw new Error(
        `Conservation mismatch on ${commodity}: expected ${computedClosing}, got ${closing} (diff ${discrepancy})`
      );
    }

    account.totalProduced += produced;
    account.totalConsumed += consumed;
    account.totalLosses += losses;
    account.balance = closing;
    account.lastTick = {
      opening,
      produced,
      consumed,
      losses,
      closing,
      netChange: closing - opening,
    };
    return account.lastTick;
  }

  /**
   * Verifies both last-tick and cumulative conservation across all tracked commodities.
   */
  verifyConservation(tolerance: number = 1e-9): ConservationReport {
    let valid = true;
    let maxDiscrepancy = 0;
    const byCommodity = {} as Record<Commodity, CommodityConservationStatus>;

    for (const commodity of COMMODITIES) {
      const acc = this.accounts[commodity];
      const expectedCumulative =
        acc.initialBalance + acc.totalProduced - acc.totalConsumed - acc.totalLosses;
      const cumulativeDiscrepancy = Math.abs(expectedCumulative - acc.balance);

      const t = acc.lastTick;
      const expectedTickClosing = t.opening + t.produced - t.consumed - t.losses;
      const tickDiscrepancy = Math.abs(expectedTickClosing - t.closing);

      const discrepancy = Math.max(cumulativeDiscrepancy, tickDiscrepancy);
      if (discrepancy > maxDiscrepancy) {
        maxDiscrepancy = discrepancy;
      }
      const commodityValid = discrepancy <= tolerance;
      if (!commodityValid) {
        valid = false;
      }

      byCommodity[commodity] = {
        valid: commodityValid,
        discrepancy,
        balance: acc.balance,
        initialBalance: acc.initialBalance,
        totalProduced: acc.totalProduced,
        totalConsumed: acc.totalConsumed,
        totalLosses: acc.totalLosses,
      };
    }

    return {
      valid,
      maxDiscrepancy,
      byCommodity,
    };
  }

  getBalances(): Record<Commodity, number> {
    const balances = {} as Record<Commodity, number>;
    for (const commodity of COMMODITIES) {
      balances[commodity] = this.accounts[commodity].balance;
    }
    return balances;
  }

  exportState(): Record<Commodity, LedgerAccount> {
    const accounts = {} as Record<Commodity, LedgerAccount>;
    for (const commodity of COMMODITIES) {
      const acc = this.accounts[commodity];
      accounts[commodity] = {
        initialBalance: acc.initialBalance,
        balance: acc.balance,
        totalProduced: acc.totalProduced,
        totalConsumed: acc.totalConsumed,
        totalLosses: acc.totalLosses,
        lastTick: { ...acc.lastTick },
      };
    }
    return accounts;
  }
}

/**
 * Computes Clean Water m3 supply, demand, storage, spillage, and shortfall for 1 tick.
 */
export function computeWaterStep({
  gridTiles,
  population = 0,
  cleanWaterStoredM3 = 0,
  cleanWaterCapacityM3 = 200,
  powerAvailability = 1,
  tilePowerRatios = null,
}: WaterStepInput): WaterStepResult {
  let hydroWaterM3 = 0;
  let zoneWaterDemandM3 = 0;

  for (let i = 0; i < gridTiles.length; i += 1) {
    const tile = gridTiles[i];
    const powerRatio = tilePowerRatios ? (tilePowerRatios[i] ?? 1) : 1;
    if (tile.type === 'hydro') {
      hydroWaterM3 += 25 * tile.level * (0.4 + 0.6 * powerRatio);
    } else if (tile.type === 'water_pump') {
      hydroWaterM3 += 30 * tile.level * (0.25 + 0.75 * powerRatio);
    } else if (tile.type === 'residential') {
      zoneWaterDemandM3 += 0.6 * tile.level;
    } else if (tile.type === 'commercial') {
      zoneWaterDemandM3 += 0.5 * tile.level;
    } else if (tile.type === 'industrial') {
      zoneWaterDemandM3 += 1.2 * tile.level;
    }
  }

  const municipalPumpM3 = 10 * (0.25 + 0.75 * powerAvailability);
  const producedM3 = hydroWaterM3 + municipalPumpM3;
  const demandM3 = population * 0.12 + zoneWaterDemandM3;

  const availableM3 = cleanWaterStoredM3 + producedM3;
  const consumedM3 = Math.min(availableM3, demandM3);
  const remainingM3 = availableM3 - consumedM3;
  const lossesM3 = Math.max(0, remainingM3 - cleanWaterCapacityM3);
  const nextStoredM3 = remainingM3 - lossesM3;
  const shortfallM3 = Math.max(0, demandM3 - consumedM3);
  const availabilityRatio = demandM3 > 0 ? consumedM3 / demandM3 : 1;

  return {
    producedM3,
    demandM3,
    consumedM3,
    lossesM3,
    shortfallM3,
    nextStoredM3,
    availabilityRatio,
  };
}

/**
 * Computes Raw Materials supply/consumption and Finished Goods manufacturing/delivery for 1 tick.
 */
export function computeMaterialsAndGoodsStep({
  gridTiles,
  rawMaterialsStored = 0,
  rawMaterialsCapacity = 120,
  warehouseStoredGoods = 0,
  goodsCapacity = 0,
  tileAccessibility = null,
  tilePowerRatios = null,
}: MaterialsAndGoodsStepInput): MaterialsAndGoodsStepResult {
  let rawProduced = 4;
  let desiredGoodsProduction = 0;
  let goodsDemand = 0;

  for (let i = 0; i < gridTiles.length; i += 1) {
    const tile = gridTiles[i];
    const def = TILE_DEFS[tile.type];
    const powerRatio = tilePowerRatios ? (tilePowerRatios[i] ?? 1) : 1;
    const accessScore = tileAccessibility ? (tileAccessibility[i] ?? 0) : 0;

    if (tile.type === 'rail') {
      rawProduced += 2.5 * tile.level;
    } else if (tile.type === 'warehouse') {
      rawProduced += 12.0 * tile.level;
    }

    if (def.goodsDelta > 0) {
      // Road accessibility boosts zone output from 50% baseline up to 100%
      const accessMultiplier = 0.5 + 0.5 * accessScore;
      desiredGoodsProduction += def.goodsDelta * tile.level * powerRatio * accessMultiplier;
    } else if (def.goodsDelta < 0) {
      goodsDemand += Math.abs(def.goodsDelta) * tile.level;
    }
  }

  const availableRaw = rawMaterialsStored + rawProduced;
  const rawConsumed = Math.min(availableRaw, desiredGoodsProduction);
  const remainingRaw = availableRaw - rawConsumed;
  const rawLosses = Math.max(0, remainingRaw - rawMaterialsCapacity);
  const nextRawStored = remainingRaw - rawLosses;
  const rawShortfall = Math.max(0, desiredGoodsProduction - rawConsumed);

  // 1:1 material conservation from raw materials consumed to finished goods produced
  const goodsProduced = rawConsumed;
  const availableGoods = warehouseStoredGoods + goodsProduced;
  const goodsConsumed = Math.min(availableGoods, goodsDemand);
  const remainingGoods = availableGoods - goodsConsumed;
  const goodsLosses = Math.max(0, remainingGoods - goodsCapacity);
  const nextWarehouseGoods = remainingGoods - goodsLosses;
  const goodsShortfall = Math.max(0, goodsDemand - goodsConsumed);
  const suppliedRatio = goodsDemand > 0 ? goodsConsumed / goodsDemand : 1;

  return {
    rawMaterials: {
      produced: rawProduced,
      demand: desiredGoodsProduction,
      consumed: rawConsumed,
      losses: rawLosses,
      shortfall: rawShortfall,
      nextStored: nextRawStored,
    },
    finishedGoods: {
      produced: goodsProduced,
      demand: goodsDemand,
      consumed: goodsConsumed,
      losses: goodsLosses,
      shortfall: goodsShortfall,
      nextStored: nextWarehouseGoods,
      suppliedRatio,
    },
  };
}

/**
 * Computes municipal tax revenue vs infrastructure upkeep budget for 1 tick.
 */
export function computeMunicipalBudgetStep({
  gridTiles,
  population = 0,
  happiness = 1,
  employmentRatio = 1,
  goodsProduced = 0,
  suppliedRatio = 1,
  tileAccessibility = null,
  tilePowerRatios = null,
}: MunicipalBudgetStepInput): MunicipalBudgetResult {
  let residentialZoneTax = 0;
  let commercialTax = 0;
  const upkeepByGroup: Record<UpkeepGroup, number> = {
    transport: 0,
    power: 0,
    logistics: 0,
    civicZones: 0,
  };

  for (let i = 0; i < gridTiles.length; i += 1) {
    const tile = gridTiles[i];
    const powerRatio = tilePowerRatios ? (tilePowerRatios[i] ?? 1) : 1;
    const accessScore = tileAccessibility ? (tileAccessibility[i] ?? 0) : 0;

    if (tile.type === 'residential') {
      residentialZoneTax += 1.5 * tile.level * powerRatio;
    } else if (tile.type === 'commercial') {
      commercialTax +=
        5.0 * tile.level * powerRatio * (0.5 + 0.5 * accessScore) * (0.5 + 0.5 * suppliedRatio);
    }

    const rate = TILE_UPKEEP_RATES[tile.type] ?? 0;
    const group = UPKEEP_GROUP[tile.type];
    if (group && rate > 0) {
      upkeepByGroup[group] += rate * tile.level;
    }
  }

  const populationTax =
    population * 0.12 * (0.6 + 0.4 * happiness) * (0.7 + 0.3 * employmentRatio);
  const residentialTax = populationTax + residentialZoneTax;
  const industrialTax = goodsProduced * 0.8;
  const totalTax = residentialTax + commercialTax + industrialTax;

  const totalUpkeep =
    upkeepByGroup.transport +
    upkeepByGroup.power +
    upkeepByGroup.logistics +
    upkeepByGroup.civicZones;

  return {
    taxRevenue: {
      residential: residentialTax,
      commercial: commercialTax,
      industrial: industrialTax,
      total: totalTax,
    },
    upkeepCost: {
      transport: upkeepByGroup.transport,
      power: upkeepByGroup.power,
      logistics: upkeepByGroup.logistics,
      civicZones: upkeepByGroup.civicZones,
      total: totalUpkeep,
    },
    netBudget: totalTax - totalUpkeep,
  };
}
