/**
 * 2D tile-grid map model for clean-grid urban & colony logistics simulation.
 */

export const TILE_DEFS = Object.freeze({
  empty: {
    type: 'empty',
    label: 'Park / Empty',
    color: '#1e293b',
    powerMw: 0,
    goodsDelta: 0,
    housing: 0,
    jobs: 0,
    storageMwh: 0,
    maxRateMw: 0,
    goodsCapacity: 0,
  },
  road: {
    type: 'road',
    label: 'Road',
    color: '#475569',
    powerMw: -0.05,
    goodsDelta: 0,
    housing: 0,
    jobs: 0,
    storageMwh: 0,
    maxRateMw: 0,
    goodsCapacity: 0,
  },
  rail: {
    type: 'rail',
    label: 'Freight Rail',
    color: '#64748b',
    powerMw: -0.2,
    goodsDelta: 0,
    housing: 0,
    jobs: 0,
    storageMwh: 0,
    maxRateMw: 0,
    goodsCapacity: 0,
  },
  residential: {
    type: 'residential',
    label: 'Residential Zone',
    color: '#22c55e',
    powerMw: -1.5,
    goodsDelta: -2.0,
    housing: 40,
    jobs: 0,
    storageMwh: 0,
    maxRateMw: 0,
    goodsCapacity: 0,
  },
  commercial: {
    type: 'commercial',
    label: 'Commercial Zone',
    color: '#3b82f6',
    powerMw: -2.0,
    goodsDelta: -3.0,
    housing: 0,
    jobs: 25,
    storageMwh: 0,
    maxRateMw: 0,
    goodsCapacity: 0,
  },
  industrial: {
    type: 'industrial',
    label: 'Industrial Zone',
    color: '#f59e0b',
    powerMw: -4.5,
    goodsDelta: 8.0,
    housing: 0,
    jobs: 30,
    storageMwh: 0,
    maxRateMw: 0,
    goodsCapacity: 0,
  },
  solar: {
    type: 'solar',
    label: 'Solar Array',
    color: '#eab308',
    powerMw: 6.0,
    goodsDelta: 0,
    housing: 0,
    jobs: 2,
    storageMwh: 0,
    maxRateMw: 0,
    goodsCapacity: 0,
  },
  wind: {
    type: 'wind',
    label: 'Wind Turbine',
    color: '#38bdf8',
    powerMw: 5.0,
    goodsDelta: 0,
    housing: 0,
    jobs: 2,
    storageMwh: 0,
    maxRateMw: 0,
    goodsCapacity: 0,
  },
  hydro: {
    type: 'hydro',
    label: 'Hydro Station',
    color: '#06b6d4',
    powerMw: 8.0,
    goodsDelta: 0,
    housing: 0,
    jobs: 4,
    storageMwh: 0,
    maxRateMw: 0,
    goodsCapacity: 0,
  },
  battery: {
    type: 'battery',
    label: 'Grid Battery',
    color: '#a855f7',
    powerMw: 0,
    goodsDelta: 0,
    housing: 0,
    jobs: 1,
    storageMwh: 20,
    maxRateMw: 8.0,
    goodsCapacity: 0,
  },
  warehouse: {
    type: 'warehouse',
    label: 'Freight Depot',
    color: '#f97316',
    powerMw: -0.8,
    goodsDelta: 0,
    housing: 0,
    jobs: 6,
    storageMwh: 0,
    maxRateMw: 0,
    goodsCapacity: 120,
  },
  water_pump: {
    type: 'water_pump',
    label: 'Water Pump',
    color: '#0ea5e9',
    powerMw: -1.0,
    goodsDelta: 0,
    housing: 0,
    jobs: 2,
    storageMwh: 0,
    maxRateMw: 0,
    goodsCapacity: 0,
  },
});

export const VALID_TILE_TYPES = Object.freeze(Object.keys(TILE_DEFS));

export class CityGrid {
  constructor({ width, height, name = 'Untitled Colony', tiles = null }) {
    if (!Number.isInteger(width) || width <= 0 || !Number.isInteger(height) || height <= 0) {
      throw new RangeError(`Grid dimensions must be positive integers, got ${width}x${height}`);
    }
    this.width = width;
    this.height = height;
    this.name = name;
    this.tiles = Array.from({ length: width * height }, (_, idx) => {
      const x = idx % width;
      const y = Math.floor(idx / width);
      return {
        x,
        y,
        type: 'empty',
        level: 1,
        powered: true,
        supplied: true,
        roadConnected: false,
        accessibility: 0,
        powerRatio: 1,
      };
    });

    if (tiles) {
      for (const entry of tiles) {
        this.setTile(entry.x, entry.y, entry.type, entry.level ?? 1);
      }
    }
  }

  inBounds(x, y) {
    return Number.isInteger(x) && Number.isInteger(y) && x >= 0 && x < this.width && y >= 0 && y < this.height;
  }

  indexOf(x, y) {
    if (!this.inBounds(x, y)) {
      throw new RangeError(`Coordinates (${x}, ${y}) out of bounds for ${this.width}x${this.height}`);
    }
    return y * this.width + x;
  }

  getTile(x, y) {
    return this.tiles[this.indexOf(x, y)];
  }

  setTile(x, y, type, level = 1) {
    if (!TILE_DEFS[type]) {
      throw new Error(`Unknown tile type: ${type}`);
    }
    const tile = this.getTile(x, y);
    tile.type = type;
    tile.level = Math.max(1, Math.min(3, Number(level) || 1));
    return tile;
  }

  countByType() {
    const counts = {};
    for (const type of VALID_TILE_TYPES) {
      counts[type] = 0;
    }
    for (const tile of this.tiles) {
      counts[tile.type] += 1;
    }
    return counts;
  }

  toJSON() {
    return {
      name: this.name,
      width: this.width,
      height: this.height,
      tiles: this.tiles
        .filter((t) => t.type !== 'empty' || t.level !== 1)
        .map((t) => ({ x: t.x, y: t.y, type: t.type, level: t.level })),
    };
  }

  static fromJSON(data) {
    if (!data || typeof data !== 'object') {
      throw new Error('Invalid grid JSON payload');
    }
    return new CityGrid({
      name: data.name ?? 'Imported Colony',
      width: data.width,
      height: data.height,
      tiles: data.tiles ?? [],
    });
  }
}
