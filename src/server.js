import http from 'node:http';
import fs from 'node:fs';
import path from 'node:path';
import { fileURLToPath } from 'node:url';
import { CityGrid, TILE_DEFS } from './grid.js';
import { ColonySimulation } from './simulation.js';

const __filename = fileURLToPath(import.meta.url);
const __dirname = path.dirname(__filename);
const ROOT_DIR = path.resolve(__dirname, '..');
const PUBLIC_DIR = path.join(ROOT_DIR, 'public');
const FIXTURE_PATH = path.join(ROOT_DIR, 'fixtures', 'starter-valley.json');

const MIME_TYPES = {
  '.html': 'text/html; charset=utf-8',
  '.css': 'text/css; charset=utf-8',
  '.js': 'application/javascript; charset=utf-8',
  '.json': 'application/json; charset=utf-8',
};

export function loadStarterSimulation() {
  const raw = JSON.parse(fs.readFileSync(FIXTURE_PATH, 'utf8'));
  const grid = CityGrid.fromJSON(raw);
  return new ColonySimulation({ grid, seed: raw.seed ?? 2026 });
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
  let sim = loadStarterSimulation();

  return http.createServer(async (req, res) => {
    const url = new URL(req.url, 'http://localhost');

    if (req.method === 'GET' && url.pathname === '/api/state') {
      return sendJson(res, 200, {
        ...sim.exportState(),
        tiles: sim.grid.tiles,
        tileDefs: TILE_DEFS,
      });
    }

    if (req.method === 'POST' && url.pathname === '/api/tick') {
      try {
        const body = await readBody(req);
        const steps = Math.max(1, Math.min(240, Number(body.steps) || 1));
        sim.step(steps);
        return sendJson(res, 200, {
          ...sim.exportState(),
          tiles: sim.grid.tiles,
          tileDefs: TILE_DEFS,
        });
      } catch (err) {
        return sendJson(res, 400, { error: err.message });
      }
    }

    if (req.method === 'POST' && url.pathname === '/api/tile') {
      try {
        const body = await readBody(req);
        const tile = sim.grid.setTile(Number(body.x), Number(body.y), body.type, body.level ?? 1);
        sim.refreshAccessibility();
        return sendJson(res, 200, {
          tile,
          ...sim.exportState(),
          tiles: sim.grid.tiles,
          tileDefs: TILE_DEFS,
        });
      } catch (err) {
        return sendJson(res, 400, { error: err.message });
      }
    }

    if (req.method === 'POST' && url.pathname === '/api/reset') {
      sim = loadStarterSimulation();
      return sendJson(res, 200, {
        ...sim.exportState(),
        tiles: sim.grid.tiles,
        tileDefs: TILE_DEFS,
      });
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
  const server = createAppServer();
  server.listen(port, '127.0.0.1', () => {
    console.log(`civic-grid-colony listening at http://127.0.0.1:${port}`);
  });
}
