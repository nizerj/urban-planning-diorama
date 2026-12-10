import http from 'node:http';
import fs from 'node:fs';
import path from 'node:path';
import { fileURLToPath } from 'node:url';
import { TILE_DEFS } from './grid.js';
import { TILE_BUILD_COSTS } from './economy.js';
import {
  DEFAULT_SCENARIO_ID,
  computeReplayHash,
  listScenarios,
  loadScenarioSimulation,
} from './scenarios.js';

const __filename = fileURLToPath(import.meta.url);
const __dirname = path.dirname(__filename);
const ROOT_DIR = path.resolve(__dirname, '..');
const PUBLIC_DIR = path.join(ROOT_DIR, 'public');

const MIME_TYPES = {
  '.html': 'text/html; charset=utf-8',
  '.css': 'text/css; charset=utf-8',
  '.js': 'application/javascript; charset=utf-8',
  '.json': 'application/json; charset=utf-8',
  '.svg': 'image/svg+xml',
};

function buildStatePayload(sim, extra = {}) {
  return {
    ...extra,
    ...sim.exportState(),
    scenario: sim.scenarioId,
    tiles: sim.grid.tiles,
    tileDefs: TILE_DEFS,
    buildCosts: TILE_BUILD_COSTS,
  };
}

export function loadStarterSimulation() {
  return loadScenarioSimulation(DEFAULT_SCENARIO_ID).sim;
}

function sendJson(res, statusCode, payload) {
  const body = JSON.stringify(payload);
  res.writeHead(statusCode, {
    'Content-Type': 'application/json; charset=utf-8',
    'Content-Length': Buffer.byteLength(body),
  });
  res.end(body);
}

function readBody(req) {
  return new Promise((resolve, reject) => {
    const chunks = [];
    req.on('data', (chunk) => chunks.push(chunk));
    req.on('end', () => {
      const text = Buffer.concat(chunks).toString('utf8');
      if (!text) return resolve({});
      try {
        resolve(JSON.parse(text));
      } catch (err) {
        reject(err);
      }
    });
    req.on('error', reject);
  });
}

export function createAppServer() {
  let activeScenarioId = DEFAULT_SCENARIO_ID;
  let sim = loadStarterSimulation();

  return http.createServer(async (req, res) => {
    const url = new URL(req.url, 'http://localhost');

    if (req.method === 'GET' && url.pathname === '/api/state') {
      return sendJson(res, 200, buildStatePayload(sim));
    }

    if (req.method === 'GET' && url.pathname === '/api/scenarios') {
      return sendJson(res, 200, {
        current: activeScenarioId,
        seed: sim.seed,
        scenarios: listScenarios(),
      });
    }

    if (req.method === 'POST' && url.pathname === '/api/scenario') {
      try {
        const body = await readBody(req);
        const targetName = body.name ?? body.id ?? DEFAULT_SCENARIO_ID;
        const { sim: nextSim, scenario } = loadScenarioSimulation(targetName, body.seed);
        sim = nextSim;
        activeScenarioId = scenario.id;
        return sendJson(res, 200, buildStatePayload(sim));
      } catch (err) {
        return sendJson(res, 400, { error: err.message });
      }
    }

    if (req.method === 'POST' && url.pathname === '/api/step') {
      try {
        const body = await readBody(req);
        const rawTicks = body.ticks ?? body.steps ?? 1;
        const ticks = Number(rawTicks);
        if (!Number.isInteger(ticks) || ticks < 1 || ticks > 2000) {
          return sendJson(res, 400, { error: `ticks must be an integer between 1 and 2000, got ${rawTicks}` });
        }
        sim.step(ticks);
        return sendJson(res, 200, buildStatePayload(sim));
      } catch (err) {
        return sendJson(res, 400, { error: err.message });
      }
    }

    if (req.method === 'POST' && url.pathname === '/api/tick') {
      try {
        const body = await readBody(req);
        const steps = Math.max(1, Math.min(240, Number(body.steps) || 1));
        sim.step(steps);
        return sendJson(res, 200, buildStatePayload(sim));
      } catch (err) {
        return sendJson(res, 400, { error: err.message });
      }
    }

    if (req.method === 'POST' && url.pathname === '/api/build') {
      try {
        const body = await readBody(req);
        const x = Number(body.x);
        const y = Number(body.y);
        const result = sim.buildTile(x, y, body.type, body.level ?? 1);
        return sendJson(
          res,
          200,
          buildStatePayload(sim, {
            tile: result.tile,
            buildCost: result.buildCost,
          })
        );
      } catch (err) {
        return sendJson(res, 400, { error: err.message });
      }
    }

    if (req.method === 'POST' && url.pathname === '/api/tile') {
      try {
        const body = await readBody(req);
        const tile = sim.grid.setTile(Number(body.x), Number(body.y), body.type, body.level ?? 1);
        sim.refreshAccessibility();
        return sendJson(res, 200, buildStatePayload(sim, { tile }));
      } catch (err) {
        return sendJson(res, 400, { error: err.message });
      }
    }

    if (req.method === 'POST' && url.pathname === '/api/tiles') {
      try {
        const body = await readBody(req);
        const entries = Array.isArray(body.tiles) ? body.tiles : [];
        if (entries.length === 0) {
          return sendJson(res, 400, { error: 'Expected non-empty tiles array' });
        }
        const updatedTiles = [];
        for (const entry of entries) {
          const result = sim.buildTile(
            Number(entry.x),
            Number(entry.y),
            entry.type,
            entry.level ?? 1
          );
          updatedTiles.push(result.tile);
        }
        return sendJson(res, 200, buildStatePayload(sim, { updatedTiles }));
      } catch (err) {
        return sendJson(res, 400, { error: err.message });
      }
    }

    if (req.method === 'GET' && url.pathname === '/api/replay-hash') {
      try {
        const ticksParam = url.searchParams.get('ticks');
        const ticks = ticksParam === null ? 100 : Number(ticksParam);
        const scenarioParam = url.searchParams.get('scenario') || activeScenarioId;
        const seedParam = url.searchParams.get('seed');
        const seed = seedParam === null || seedParam === '' ? sim.seed : Number(seedParam);
        const result = computeReplayHash({ scenario: scenarioParam, seed, ticks });
        return sendJson(res, 200, result);
      } catch (err) {
        return sendJson(res, 400, { error: err.message });
      }
    }

    if (req.method === 'POST' && url.pathname === '/api/reset') {
      try {
        const body = await readBody(req);
        const targetScenario = body.name ?? activeScenarioId;
        const targetSeed = body.seed !== undefined ? body.seed : sim.seed;
        const { sim: nextSim, scenario } = loadScenarioSimulation(targetScenario, targetSeed);
        sim = nextSim;
        activeScenarioId = scenario.id;
        return sendJson(res, 200, buildStatePayload(sim));
      } catch (err) {
        return sendJson(res, 400, { error: err.message });
      }
    }

    // Serve static files from public/
    const cleanPath = url.pathname === '/' ? '/index.html' : url.pathname;
    const resolved = path.resolve(PUBLIC_DIR, `.${cleanPath}`);
    if (!resolved.startsWith(PUBLIC_DIR)) {
      res.writeHead(403);
      return res.end('Forbidden');
    }

    if (fs.existsSync(resolved) && fs.statSync(resolved).isFile()) {
      const ext = path.extname(resolved);
      const data = fs.readFileSync(resolved);
      res.writeHead(200, {
        'Content-Type': MIME_TYPES[ext] || 'application/octet-stream',
        'Content-Length': data.length,
      });
      return res.end(data);
    }

    res.writeHead(404);
    res.end('Not found');
  });
}

if (process.argv[1] === __filename) {
  const port = Number(process.env.PORT) || 4101;
  const host = process.env.HOST || '127.0.0.1';
  const server = createAppServer();
  server.listen(port, host, () => {
    console.log(`civic-grid-colony listening at http://${host}:${port}`);
  });
}
