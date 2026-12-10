import fs from 'node:fs';
import path from 'node:path';
import crypto from 'node:crypto';
import { fileURLToPath } from 'node:url';
import { CityGrid } from './grid.js';
import { ColonySimulation } from './simulation.js';

const __filename = fileURLToPath(import.meta.url);
const __dirname = path.dirname(__filename);
const ROOT_DIR = path.resolve(__dirname, '..');
export const FIXTURES_DIR = path.join(ROOT_DIR, 'fixtures');
export const DEFAULT_SCENARIO_ID = 'starter-valley';

function normalizeId(rawName) {
  return String(rawName ?? '')
    .trim()
    .toLowerCase()
    .replace(/\.json$/i, '');
}

export function listScenarios() {
  if (!fs.existsSync(FIXTURES_DIR)) return [];
  const files = fs
    .readdirSync(FIXTURES_DIR)
    .filter((f) => f.endsWith('.json'))
    .sort();

  const scenarios = files.map((file) => {
    const id = file.replace(/\.json$/i, '');
    const fullPath = path.join(FIXTURES_DIR, file);
    const data = JSON.parse(fs.readFileSync(fullPath, 'utf8'));
    return {
      id,
      name: data.name ?? id,
      description: data.description ?? '',
      width: data.width,
      height: data.height,
      defaultSeed: data.seed ?? 2026,
      tileCount: Array.isArray(data.tiles) ? data.tiles.length : 0,
    };
  });

  // Keep starter-valley first for predictable UI ordering
  scenarios.sort((a, b) => {
    if (a.id === DEFAULT_SCENARIO_ID) return -1;
    if (b.id === DEFAULT_SCENARIO_ID) return 1;
    return a.id.localeCompare(b.id);
  });

  return scenarios;
}

export function resolveScenarioFile(name) {
  const query = normalizeId(name || DEFAULT_SCENARIO_ID);
  const scenarios = listScenarios();
  const match = scenarios.find(
    (s) => s.id === query || s.name.trim().toLowerCase() === query
  );
  if (!match) {
    throw new Error(`Unknown scenario: ${name}`);
  }
  return {
    meta: match,
    filePath: path.join(FIXTURES_DIR, `${match.id}.json`),
  };
}

export function loadScenarioSimulation(name = DEFAULT_SCENARIO_ID, seed = null) {
  const { meta, filePath } = resolveScenarioFile(name);
  const raw = JSON.parse(fs.readFileSync(filePath, 'utf8'));
  const grid = CityGrid.fromJSON(raw);
  const resolvedSeed =
    seed !== null && seed !== undefined && seed !== ''
      ? Number(seed)
      : Number(raw.seed ?? 2026);
  if (!Number.isFinite(resolvedSeed)) {
    throw new RangeError(`Invalid seed: ${seed}`);
  }
  const sim = new ColonySimulation({
    grid,
    seed: resolvedSeed >>> 0,
    scenarioId: meta.id,
  });
  return { sim, scenario: meta };
}

export function computeReplayHash({ scenario = DEFAULT_SCENARIO_ID, seed = null, ticks = 100 } = {}) {
  const parsedTicks = Number(ticks);
  if (!Number.isInteger(parsedTicks) || parsedTicks < 0 || parsedTicks > 5000) {
    throw new RangeError(`ticks must be an integer between 0 and 5000, got ${ticks}`);
  }
  const { sim, scenario: meta } = loadScenarioSimulation(scenario, seed);
  if (parsedTicks > 0) {
    sim.step(parsedTicks);
  }
  const serialized = JSON.stringify(sim.exportState());
  const hash = crypto.createHash('sha256').update(serialized).digest('hex');
  return {
    scenario: meta.id,
    scenarioName: meta.name,
    seed: sim.seed,
    ticks: parsedTicks,
    hash,
    shortHash: hash.slice(0, 12),
  };
}
