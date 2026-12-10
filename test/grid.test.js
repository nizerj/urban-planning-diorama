import test from 'node:test';
import assert from 'node:assert/strict';
import fs from 'node:fs';
import path from 'node:path';
import { fileURLToPath } from 'node:url';
import { CityGrid, TILE_DEFS } from '../dist/grid.js';

const __dirname = path.dirname(fileURLToPath(import.meta.url));
const FIXTURE_PATH = path.resolve(__dirname, '..', 'fixtures', 'starter-valley.json');

test('CityGrid validates coordinates, tile types, and JSON round-trip', () => {
  const grid = new CityGrid({ width: 6, height: 4, name: 'Test Sector' });
  grid.setTile(1, 2, 'solar', 3);
  grid.setTile(2, 2, 'battery', 2);

  assert.equal(grid.getTile(1, 2).type, 'solar');
  assert.equal(grid.getTile(1, 2).level, 3);
  assert.throws(() => grid.setTile(10, 0, 'road'), RangeError);
  assert.throws(() => grid.setTile(0, 0, 'unknown_zone'), /Unknown tile type/);

  const roundTrip = CityGrid.fromJSON(grid.toJSON());
  assert.equal(roundTrip.width, 6);
  assert.equal(roundTrip.height, 4);
  assert.equal(roundTrip.getTile(1, 2).type, 'solar');
  assert.equal(roundTrip.getTile(2, 2).level, 2);
});

test('Starter valley fixture loads cleanly with only compliant clean-grid tile types', () => {
  const raw = JSON.parse(fs.readFileSync(FIXTURE_PATH, 'utf8'));
  const grid = CityGrid.fromJSON(raw);
  const counts = grid.countByType();

  assert.equal(grid.width, 16);
  assert.equal(grid.height, 12);
  assert.ok(counts.solar > 0);
  assert.ok(counts.wind > 0);
  assert.ok(counts.hydro > 0);
  assert.ok(counts.battery > 0);
  assert.ok(counts.warehouse > 0);
  assert.ok(counts.residential > 0);
  assert.ok(counts.industrial > 0);

  for (const tile of grid.tiles) {
    assert.ok(Object.hasOwn(TILE_DEFS, tile.type));
  }
});
