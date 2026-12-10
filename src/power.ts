import type { TileType } from './grid.js';
import type { DeterministicRng } from './prng.js';

/**
 * Clean-grid weather variability, diurnal solar irradiance, 92%-roundtrip-efficient
 * grid battery storage, and merit-order power dispatch with prioritized load shedding.
 */

export const BATTERY_ROUNDTRIP_EFFICIENCY = 0.92;
export const BATTERY_ONE_WAY_EFFICIENCY = Math.sqrt(BATTERY_ROUNDTRIP_EFFICIENCY);

export type LoadPriorityTier = 'essential' | 'residential' | 'commercial' | 'industrial';

export const LOAD_PRIORITY_TIERS: readonly LoadPriorityTier[] = Object.freeze([
  'essential',
  'residential',
  'commercial',
  'industrial',
]);

const TILE_LOAD_TIER: Readonly<Partial<Record<TileType, LoadPriorityTier>>> = Object.freeze({
  road: 'essential',
  rail: 'essential',
  warehouse: 'essential',
  water_pump: 'essential',
  residential: 'residential',
  commercial: 'commercial',
  industrial: 'industrial',
});

export interface WeatherOptions {
  cloudCover?: number;
  windSpeedMps?: number;
  cloudMean?: number;
  cloudPhi?: number;
  cloudSigma?: number;
  windMeanMps?: number;
  windPhi?: number;
  windSigma?: number;
}

export interface WeatherPeek {
  hourOfDay: number;
  clearSkyIrradiance: number;
  cloudCover: number;
  solarFactor: number;
  windSpeedMps: number;
  windFactor: number;
  hydroFactor: number;
}

export interface WeatherState {
  cloudCover: number;
  windSpeedMps: number;
}

export interface DispatchInput {
  hydroAvailableMw?: number;
  solarAvailableMw?: number;
  windAvailableMw?: number;
  demandByTierMw?: Partial<Record<LoadPriorityTier, number>>;
  batteryStoredMwh?: number;
  batteryCapacityMwh?: number;
  batteryMaxRateMw?: number;
}

export interface TierDispatchResult {
  demandMw: number;
  servedMw: number;
  shedMw: number;
  availabilityRatio: number;
}

export interface PowerDispatchResult {
  generationBySourceMw: {
    hydro: number;
    solar: number;
    wind: number;
    total: number;
  };
  dispatchedToLoadMw: {
    hydro: number;
    solar: number;
    wind: number;
    battery: number;
    total: number;
  };
  curtailmentBySourceMw: {
    variable: number;
    hydro: number;
    total: number;
  };
  demandMw: number;
  servedMw: number;
  netBeforeBatteryMw: number;
  shortfallMw: number;
  curtailedMw: number;
  loadSheddingActive: boolean;
  battery: {
    previousStoredMwh: number;
    nextStoredMwh: number;
    deltaStoredMwh: number;
    chargeInputMw: number;
    dischargeOutputMw: number;
    roundtripEfficiency: number;
    oneWayEfficiency: number;
    conversionLossMwh: number;
    lossMwh: number;
  };
  tiers: Record<LoadPriorityTier, TierDispatchResult>;
}

function clamp(value: number, min: number, max: number): number {
  return Math.max(min, Math.min(max, value));
}

/**
 * Classifies a consuming tile type into its load-shedding priority tier.
 */
export function classifyTileLoadTier(tileType: TileType): LoadPriorityTier | null {
  return TILE_LOAD_TIER[tileType] ?? null;
}

/**
 * Computes clear-sky diurnal sinusoidal solar irradiance in [0, 1] by tick-of-day.
 * Daylight spans [0.25 * ticksPerDay, 0.75 * ticksPerDay] (06:00 to 18:00 on a 24h clock).
 */
export function computeDiurnalSolarIrradiance(hourOfDay: number, ticksPerDay: number = 24): number {
  const sunrise = ticksPerDay * 0.25;
  const sunset = ticksPerDay * 0.75;
  if (hourOfDay < sunrise || hourOfDay > sunset || sunset <= sunrise) {
    return 0;
  }
  const daylightAngle = ((hourOfDay - sunrise) / (sunset - sunrise)) * Math.PI;
  return Math.max(0, Math.sin(daylightAngle));
}

/**
 * Deterministic AR(1) weather model driving cloud cover and wind speed via DeterministicRng.
 */
export class WeatherVariabilityModel {
  cloudCover: number;
  windSpeedMps: number;
  readonly cloudMean: number;
  readonly cloudPhi: number;
  readonly cloudSigma: number;
  readonly windMeanMps: number;
  readonly windPhi: number;
  readonly windSigma: number;

  constructor({
    cloudCover = 0.2,
    windSpeedMps = 7.5,
    cloudMean = 0.25,
    cloudPhi = 0.7,
    cloudSigma = 0.18,
    windMeanMps = 7.5,
    windPhi = 0.75,
    windSigma = 2.2,
  }: WeatherOptions = {}) {
    this.cloudCover = clamp(cloudCover, 0, 0.85);
    this.windSpeedMps = clamp(windSpeedMps, 2.0, 14.0);
    this.cloudMean = cloudMean;
    this.cloudPhi = cloudPhi;
    this.cloudSigma = cloudSigma;
    this.windMeanMps = windMeanMps;
    this.windPhi = windPhi;
    this.windSigma = windSigma;
  }

  /**
   * Evaluates current irradiance and wind factors without advancing AR(1) state.
   */
  peek(hourOfDay: number, ticksPerDay: number = 24): WeatherPeek {
    const clearSkyIrradiance = computeDiurnalSolarIrradiance(hourOfDay, ticksPerDay);
    const solarFactor = clearSkyIrradiance * (1 - 0.75 * this.cloudCover);
    const windFactor = clamp(this.windSpeedMps / 10.0, 0.2, 1.15);
    return {
      hourOfDay,
      clearSkyIrradiance: Number(clearSkyIrradiance.toFixed(6)),
      cloudCover: Number(this.cloudCover.toFixed(6)),
      solarFactor: Number(Math.max(0, solarFactor).toFixed(6)),
      windSpeedMps: Number(this.windSpeedMps.toFixed(6)),
      windFactor: Number(windFactor.toFixed(6)),
      hydroFactor: 0.92,
    };
  }

  /**
   * Advances AR(1) cloud-cover and wind-speed processes by 1 tick using DeterministicRng.
   */
  step(rng: DeterministicRng, hourOfDay: number, ticksPerDay: number = 24): WeatherPeek {
    // Zero-mean bounded triangular innovations in [-1, 1)
    const cloudInnovation = rng.next() + rng.next() - 1;
    const windInnovation = rng.next() + rng.next() - 1;

    this.cloudCover = clamp(
      (1 - this.cloudPhi) * this.cloudMean +
        this.cloudPhi * this.cloudCover +
        this.cloudSigma * cloudInnovation,
      0,
      0.85
    );

    this.windSpeedMps = clamp(
      (1 - this.windPhi) * this.windMeanMps +
        this.windPhi * this.windSpeedMps +
        this.windSigma * windInnovation,
      2.0,
      14.0
    );

    return this.peek(hourOfDay, ticksPerDay);
  }

  getState(): WeatherState {
    return {
      cloudCover: this.cloudCover,
      windSpeedMps: this.windSpeedMps,
    };
  }

  setState(state: Partial<WeatherState> | null | undefined): void {
    if (!state || typeof state !== 'object') return;
    if (state.cloudCover !== undefined && Number.isFinite(state.cloudCover)) {
      this.cloudCover = clamp(state.cloudCover, 0, 0.85);
    }
    if (state.windSpeedMps !== undefined && Number.isFinite(state.windSpeedMps)) {
      this.windSpeedMps = clamp(state.windSpeedMps, 2.0, 14.0);
    }
  }
}

/**
 * Executes 1-hour merit-order power dispatch:
 *   1) Hydro baseload
 *   2) Solar & Wind variable renewables
 *   3) 92%-roundtrip-efficient Grid Battery charge/discharge
 *   4) Prioritized load shedding (Essential -> Residential -> Commercial -> Industrial)
 */
export function dispatchMeritOrderPower({
  hydroAvailableMw = 0,
  solarAvailableMw = 0,
  windAvailableMw = 0,
  demandByTierMw = {},
  batteryStoredMwh = 0,
  batteryCapacityMwh = 0,
  batteryMaxRateMw = 0,
}: DispatchInput = {}): PowerDispatchResult {
  const hydroAvail = Math.max(0, hydroAvailableMw);
  const solarAvail = Math.max(0, solarAvailableMw);
  const windAvail = Math.max(0, windAvailableMw);
  const totalAvailableGenMw = hydroAvail + solarAvail + windAvail;

  const tierDemands: Record<LoadPriorityTier, number> = {
    essential: Math.max(0, demandByTierMw.essential ?? 0),
    residential: Math.max(0, demandByTierMw.residential ?? 0),
    commercial: Math.max(0, demandByTierMw.commercial ?? 0),
    industrial: Math.max(0, demandByTierMw.industrial ?? 0),
  };
  const totalDemandMw =
    tierDemands.essential +
    tierDemands.residential +
    tierDemands.commercial +
    tierDemands.industrial;

  // Step 1 & 2: Merit-order dispatch of generation to meet load (Hydro -> Solar/Wind)
  const hydroToLoadMw = Math.min(totalDemandMw, hydroAvail);
  const remainingAfterHydro = totalDemandMw - hydroToLoadMw;
  const variableAvailMw = solarAvail + windAvail;
  const variableToLoadMw = Math.min(remainingAfterHydro, variableAvailMw);
  const solarToLoadMw =
    variableAvailMw > 0 ? variableToLoadMw * (solarAvail / variableAvailMw) : 0;
  const windToLoadMw = variableToLoadMw - solarToLoadMw;

  const genToLoadMw = hydroToLoadMw + variableToLoadMw;
  const netBeforeBatteryMw = totalAvailableGenMw - totalDemandMw;

  // If existing stored energy exceeds current battery capacity (e.g., grid edit), spill excess cleanly
  const capacityCap = Math.max(0, batteryCapacityMwh);
  const previousStoredMwh = Math.max(0, batteryStoredMwh);
  const effectiveStoredMwh = Math.min(previousStoredMwh, capacityCap);
  const capacityClampLossMwh = previousStoredMwh - effectiveStoredMwh;

  // Step 3: 92%-roundtrip-efficient Grid Battery charge / discharge
  const eta = BATTERY_ONE_WAY_EFFICIENCY;
  const maxRate = Math.max(0, batteryMaxRateMw);

  let chargeInputMw = 0;
  let dischargeOutputMw = 0;
  let batteryConversionLossMwh = 0;
  let curtailedMw = 0;
  let nextStoredMwh = effectiveStoredMwh;

  if (netBeforeBatteryMw >= 0) {
    const surplusMw = netBeforeBatteryMw;
    const roomMwh = Math.max(0, capacityCap - effectiveStoredMwh);
    const maxInputForRoom = roomMwh / eta;
    if (surplusMw >= maxInputForRoom && maxInputForRoom <= maxRate) {
      chargeInputMw = maxInputForRoom;
      nextStoredMwh = capacityCap;
    } else {
      chargeInputMw = Math.min(surplusMw, maxRate, maxInputForRoom);
      nextStoredMwh = Math.min(capacityCap, effectiveStoredMwh + chargeInputMw * eta);
    }
    const storedGainMwh = nextStoredMwh - effectiveStoredMwh;
    batteryConversionLossMwh = chargeInputMw - storedGainMwh;
    curtailedMw = surplusMw - chargeInputMw;
  } else {
    const deficitMw = totalDemandMw - genToLoadMw;
    const maxDeliverableFromStorage = effectiveStoredMwh * eta;
    if (maxDeliverableFromStorage <= deficitMw && maxDeliverableFromStorage <= maxRate) {
      dischargeOutputMw = maxDeliverableFromStorage;
      nextStoredMwh = 0;
      batteryConversionLossMwh = effectiveStoredMwh - dischargeOutputMw;
    } else {
      dischargeOutputMw = Math.min(deficitMw, maxRate, maxDeliverableFromStorage);
      const storedDrawMwh = dischargeOutputMw / eta;
      nextStoredMwh = Math.max(0, effectiveStoredMwh - storedDrawMwh);
      const actualStoredDrawMwh = effectiveStoredMwh - nextStoredMwh;
      batteryConversionLossMwh = actualStoredDrawMwh - dischargeOutputMw;
    }
  }

  const totalLossMwh = batteryConversionLossMwh + capacityClampLossMwh;
  const totalServedMw = genToLoadMw + dischargeOutputMw;
  const shortfallMw = Math.max(0, totalDemandMw - totalServedMw);

  // Step 4: Prioritized load shedding (Essential -> Residential -> Commercial -> Industrial)
  let remainingPowerMw = totalServedMw;
  const tiers = {} as Record<LoadPriorityTier, TierDispatchResult>;
  for (const tierName of LOAD_PRIORITY_TIERS) {
    const demandMw = tierDemands[tierName];
    const servedMw = Math.min(remainingPowerMw, demandMw);
    remainingPowerMw = Math.max(0, remainingPowerMw - servedMw);
    const shedMw = Math.max(0, demandMw - servedMw);
    const availabilityRatio = demandMw > 0 ? servedMw / demandMw : 1;
    tiers[tierName] = {
      demandMw,
      servedMw,
      shedMw,
      availabilityRatio,
    };
  }

  // Attribute curtailment to variable renewables first, then hydro
  const unusedVariableMw = Math.max(0, variableAvailMw - variableToLoadMw);
  const variableCurtailedMw = Math.min(curtailedMw, unusedVariableMw);
  const hydroCurtailedMw = curtailedMw - variableCurtailedMw;

  return {
    generationBySourceMw: {
      hydro: hydroAvail,
      solar: solarAvail,
      wind: windAvail,
      total: totalAvailableGenMw,
    },
    dispatchedToLoadMw: {
      hydro: hydroToLoadMw,
      solar: solarToLoadMw,
      wind: windToLoadMw,
      battery: dischargeOutputMw,
      total: totalServedMw,
    },
    curtailmentBySourceMw: {
      variable: variableCurtailedMw,
      hydro: hydroCurtailedMw,
      total: curtailedMw,
    },
    demandMw: totalDemandMw,
    servedMw: totalServedMw,
    netBeforeBatteryMw,
    shortfallMw,
    curtailedMw,
    loadSheddingActive: shortfallMw > 1e-9,
    battery: {
      previousStoredMwh,
      nextStoredMwh,
      deltaStoredMwh: nextStoredMwh - previousStoredMwh,
      chargeInputMw,
      dischargeOutputMw,
      roundtripEfficiency: BATTERY_ROUNDTRIP_EFFICIENCY,
      oneWayEfficiency: eta,
      conversionLossMwh: batteryConversionLossMwh,
      lossMwh: totalLossMwh,
    },
    tiers,
  };
}
