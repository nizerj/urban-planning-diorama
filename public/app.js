const canvas = document.getElementById('gridCanvas');
const ctx = canvas.getContext('2d');
const viewportStage = document.getElementById('viewportStage');

const colonyNameEl = document.getElementById('colonyName');
const kpiTreasuryEl = document.getElementById('kpiTreasury');
const kpiTreasuryDeltaEl = document.getElementById('kpiTreasuryDelta');
const kpiNetPowerEl = document.getElementById('kpiNetPower');
const kpiPowerGenDemandEl = document.getElementById('kpiPowerGenDemand');
const kpiBatteryEl = document.getElementById('kpiBattery');
const kpiBatteryFillEl = document.getElementById('kpiBatteryFill');
const kpiWaterEl = document.getElementById('kpiWater');
const kpiWaterSubEl = document.getElementById('kpiWaterSub');
const kpiPopulationEl = document.getElementById('kpiPopulation');
const kpiPopCapEl = document.getElementById('kpiPopCap');
const kpiHappinessEl = document.getElementById('kpiHappiness');
const kpiJobsRatioEl = document.getElementById('kpiJobsRatio');
const kpiDayPhaseEl = document.getElementById('kpiDayPhase');
const kpiClockEl = document.getElementById('kpiClock');
const kpiTickWeatherEl = document.getElementById('kpiTickWeather');

const brushPaletteEl = document.getElementById('brushPalette');
const inspectToolBtn = document.getElementById('inspectToolBtn');
const levelBtns = Array.from(document.querySelectorAll('.lvl-btn'));
const speedBtns = Array.from(document.querySelectorAll('.speed-btn'));
const step24Btn = document.getElementById('step24Btn');
const resetBtn = document.getElementById('resetBtn');

const lensBtns = Array.from(document.querySelectorAll('.lens-btn'));
const lensLegendEl = document.getElementById('lensLegend');
const zoomOutBtn = document.getElementById('zoomOutBtn');
const zoomInBtn = document.getElementById('zoomInBtn');
const resetViewBtn = document.getElementById('resetViewBtn');
const hoverCoordBadgeEl = document.getElementById('hoverCoordBadge');

const tileInspectorEl = document.getElementById('tileInspector');
const unpinTileBtn = document.getElementById('unpinTileBtn');
const toggleTelemetryBtn = document.getElementById('toggleTelemetryBtn');
const telemetryBodyEl = document.getElementById('telemetryBody');
const powerStatsEl = document.getElementById('powerStats');
const logisticsStatsEl = document.getElementById('logisticsStats');
const scenarioSelectEl = document.getElementById('scenarioSelect');
const seedInputEl = document.getElementById('seedInput');
const determinismBadgeEl = document.getElementById('determinismBadge');
const determinismHashEl = document.getElementById('determinismHash');
const eventCountEl = document.getElementById('eventCount');
const eventLogListEl = document.getElementById('eventLogList');
const sparkPowerEl = document.getElementById('sparkPower');
const sparkPowerValEl = document.getElementById('sparkPowerVal');
const sparkBatteryEl = document.getElementById('sparkBattery');
const sparkBatteryValEl = document.getElementById('sparkBatteryVal');
const sparkTreasuryEl = document.getElementById('sparkTreasury');
const sparkTreasuryValEl = document.getElementById('sparkTreasuryVal');
const sparkPopulationEl = document.getElementById('sparkPopulation');
const sparkPopulationValEl = document.getElementById('sparkPopulationVal');
const sparkHappinessEl = document.getElementById('sparkHappiness');
const sparkHappinessValEl = document.getElementById('sparkHappinessVal');

// Isometric tile geometry (2:1 projection)
const TILE_W = 88;
const TILE_H = 44;
const HW = TILE_W / 2;
const HH = TILE_H / 2;

const BRUSH_CATALOG = [
  { type: 'road', label: 'Road', spec: '-0.05 MW', color: '#475569' },
  { type: 'rail', label: 'Rail', spec: '+2.5 Mat', color: '#64748b' },
  { type: 'residential', label: 'Residential', spec: '40 Pop', color: '#22c55e' },
  { type: 'commercial', label: 'Commercial', spec: '25 Jobs', color: '#3b82f6' },
  { type: 'industrial', label: 'Industrial', spec: '+8 Goods', color: '#f59e0b' },
  { type: 'solar', label: 'Solar', spec: '+6 MW', color: '#eab308' },
  { type: 'wind', label: 'Wind', spec: '+5 MW', color: '#38bdf8' },
  { type: 'hydro', label: 'Hydro', spec: '+8 MW · H2O', color: '#06b6d4' },
  { type: 'battery', label: 'Battery', spec: '20 MWh', color: '#a855f7' },
  { type: 'water_pump', label: 'Water Pump', spec: '+30 m³/h', color: '#0ea5e9' },
  { type: 'warehouse', label: 'Warehouse', spec: '120 Cap', color: '#f97316' },
  { type: 'empty', label: 'Park / Empty', spec: 'Clear', color: '#15803d' },
];

const LENS_LEGENDS = {
  default: [
    ['#38bdf8', 'Clean power corridors & pulses'],
    ['#fbbf24', 'Freight road / rail traffic'],
    ['#ef4444', 'Power or goods shortfall badge'],
  ],
  power: [
    ['#22d3ee', 'Clean generation / Battery bank'],
    ['#22c55e', '100% power served'],
    ['#f59e0b', 'Partial load shed'],
    ['#ef4444', 'Power shortfall (<85%)'],
  ],
  access: [
    ['#38bdf8', 'Active road / freight rail'],
    ['#22c55e', 'High logistics access (75-100%)'],
    ['#f59e0b', 'Moderate access (40-74%)'],
    ['#ef4444', 'Disconnected / low access'],
  ],
  value: [
    ['#22c55e', 'High land value & livability'],
    ['#eab308', 'Moderate neighborhood value'],
    ['#64748b', 'Developing / utility district'],
  ],
  zoning: [
    ['#22c55e', 'Residential'],
    ['#3b82f6', 'Commercial'],
    ['#f59e0b', 'Industrial / Freight'],
    ['#38bdf8', 'Clean Power & Water'],
    ['#15803d', 'Park / Open Space'],
  ],
};

const UPKEEP_RATES = {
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
};

let state = null;
let scenarioCatalog = [];
let activeScenarioId = 'starter-valley';
let hashReqSeq = 0;
let tileMap = new Map();
let powerCorridors = [];
let freightCorridors = [];
let railCorridors = [];

let viewWidth = 1280;
let viewHeight = 720;
let dpr = 1;

const cam = {
  x: 0,
  y: 0,
  zoom: 1,
  targetX: 0,
  targetY: 0,
  targetZoom: 1,
  initialized: false,
};

let activeBrush = '__inspect__';
let activeLevel = 1;
let activeLens = 'default';
let simSpeed = 0; // 0 = paused, 1, 5, 20
let tickInFlight = false;
let lastTickMs = 0;

let hoveredCoords = null;
let pinnedCoords = null;

let spaceDown = false;
const keysPressed = new Set();

const pointerState = {
  panning: false,
  painting: false,
  lastScreenX: 0,
  lastScreenY: 0,
  lastPaintedKey: null,
  pendingEdits: new Map(),
  flushInFlight: false,
};

function clamp(v, min, max) {
  return Math.max(min, Math.min(max, v));
}

function tileKey(x, y) {
  return `${x},${y}`;
}

function getTileAt(x, y) {
  return tileMap.get(tileKey(x, y)) ?? null;
}

function hash2D(x, y) {
  let n = (x * 374761393 + y * 668265263) ^ 0x5bf03635;
  n = (n ^ (n >> 13)) * 1274126177;
  return ((n ^ (n >> 16)) >>> 0) / 4294967296;
}

async function api(url, method = 'GET', body = null) {
  const res = await fetch(url, {
    method,
    headers: body ? { 'Content-Type': 'application/json' } : undefined,
    body: body ? JSON.stringify(body) : undefined,
  });
  if (!res.ok) {
    const errText = await res.text();
    throw new Error(errText || `HTTP ${res.status}`);
  }
  return res.json();
}

function rebuildSpatialCaches() {
  tileMap.clear();
  powerCorridors = [];
  freightCorridors = [];
  railCorridors = [];
  if (!state) return;

  for (const tile of state.tiles) {
    tileMap.set(tileKey(tile.x, tile.y), tile);
  }

  const generators = [];
  const consumers = [];

  for (const tile of state.tiles) {
    const t = tile.type;
    if (t === 'hydro' || t === 'solar' || t === 'wind' || t === 'battery') {
      generators.push(tile);
    } else if (t !== 'empty') {
      consumers.push(tile);
    }

    // Connected road & rail corridors
    if (t === 'road') {
      const right = getTileAt(tile.x + 1, tile.y);
      const down = getTileAt(tile.x, tile.y + 1);
      if (right && right.type === 'road') {
        freightCorridors.push([tile, right]);
      }
      if (down && down.type === 'road') {
        freightCorridors.push([tile, down]);
      }
    } else if (t === 'rail') {
      const right = getTileAt(tile.x + 1, tile.y);
      const down = getTileAt(tile.x, tile.y + 1);
      if (right && right.type === 'rail') {
        railCorridors.push([tile, right]);
      }
      if (down && down.type === 'rail') {
        railCorridors.push([tile, down]);
      }
    }

    // Spur freight connections between active zones and adjacent roads
    if (t === 'industrial' || t === 'warehouse' || t === 'commercial') {
      const dirs = [
        [1, 0],
        [-1, 0],
        [0, 1],
        [0, -1],
      ];
      for (const [dx, dy] of dirs) {
        const nb = getTileAt(tile.x + dx, tile.y + dy);
        if (nb && nb.type === 'road') {
          freightCorridors.push([tile, nb]);
          break;
        }
      }
    }
  }

  // Power corridors: connect each generator to nearest major consumer/battery or road hub
  for (const gen of generators) {
    const targets = consumers
      .map((c) => ({
        tile: c,
        dist: Math.abs(c.x - gen.x) + Math.abs(c.y - gen.y),
      }))
      .sort((a, b) => a.dist - b.dist)
      .slice(0, 2);
    for (const item of targets) {
      powerCorridors.push([gen, item.tile]);
    }
  }

  // Also link nearby zones along road paths for visual grid continuity
  for (const pair of freightCorridors) {
    if (pair[0].type === 'road' && pair[1].type === 'road' && (pair[0].x + pair[0].y) % 2 === 0) {
      powerCorridors.push(pair);
    }
  }
}

function applyServerState(nextState) {
  state = nextState;
  // Re-apply any un-flushed optimistic drag edits so fast painting never flickers
  for (const edit of pointerState.pendingEdits.values()) {
    const idx = state.tiles.findIndex((t) => t.x === edit.x && t.y === edit.y);
    if (idx !== -1) {
      state.tiles[idx] = {
        ...state.tiles[idx],
        type: edit.type,
        level: edit.level,
      };
    }
  }
  rebuildSpatialCaches();
  if (!cam.initialized) {
    resetCamera(true);
    cam.initialized = true;
  }
  renderHud();
}

function gridCenter() {
  if (!state) return { cx: 7.5, cy: 5.5 };
  return {
    cx: (state.grid.width - 1) / 2,
    cy: (state.grid.height - 1) / 2,
  };
}

function gridToWorld(gx, gy) {
  const { cx, cy } = gridCenter();
  const rx = gx - cx;
  const ry = gy - cy;
  return {
    wx: (rx - ry) * HW,
    wy: (rx + ry) * HH,
  };
}

function isoPoint(wx, wy, du, dv, dz = 0) {
  return {
    x: wx + (du - dv) * HW,
    y: wy + (du + dv) * HH - dz,
  };
}

function screenToGrid(sx, sy) {
  if (!state) return { gx: -1, gy: -1 };
  const { cx, cy } = gridCenter();
  const wx = (sx - viewWidth / 2 - cam.x) / cam.zoom;
  const wy = (sy - viewHeight / 2 - cam.y) / cam.zoom;
  const rx = (wx / HW + wy / HH) / 2;
  const ry = (wy / HH - wx / HW) / 2;
  return {
    gx: Math.round(rx + cx),
    gy: Math.round(ry + cy),
  };
}

function inGridBounds(gx, gy) {
  return Boolean(
    state && gx >= 0 && gx < state.grid.width && gy >= 0 && gy < state.grid.height
  );
}

function resetCamera(instant = false) {
  if (!state) return;
  const mapSpanW = (state.grid.width + state.grid.height) * HW;
  const mapSpanH = (state.grid.width + state.grid.height) * HH;
  const availW = Math.max(360, viewWidth - 520);
  const availH = Math.max(280, viewHeight - 190);
  const fitZoom = clamp(Math.min(availW / mapSpanW, availH / mapSpanH) * 0.96, 0.55, 1.35);

  cam.targetX = -20;
  cam.targetY = 6;
  cam.targetZoom = fitZoom;
  if (instant) {
    cam.x = cam.targetX;
    cam.y = cam.targetY;
    cam.zoom = cam.targetZoom;
  }
  updateZoomButtonLabel();
}

function updateZoomButtonLabel() {
  resetViewBtn.textContent = `${Math.round(cam.targetZoom * 100)}%`;
}

function zoomAroundScreenPoint(factor, sx, sy) {
  const prevZoom = cam.targetZoom;
  const nextZoom = clamp(prevZoom * factor, 0.45, 2.6);
  if (Math.abs(nextZoom - prevZoom) < 1e-4) return;
  const wx = (sx - viewWidth / 2 - cam.targetX) / prevZoom;
  const wy = (sy - viewHeight / 2 - cam.targetY) / prevZoom;
  cam.targetZoom = nextZoom;
  cam.targetX = sx - viewWidth / 2 - wx * nextZoom;
  cam.targetY = sy - viewHeight / 2 - wy * nextZoom;
  updateZoomButtonLabel();
}

function resizeCanvas() {
  const rect = viewportStage.getBoundingClientRect();
  viewWidth = Math.max(320, rect.width);
  viewHeight = Math.max(240, rect.height);
  dpr = Math.min(window.devicePixelRatio || 1, 2.5);
  canvas.width = Math.round(viewWidth * dpr);
  canvas.height = Math.round(viewHeight * dpr);
}

// Compute per-tile livability / land value [0..1]
function computeTileLandValue(tile) {
  if (!state) return 0.5;
  const baseHappiness = state.summary?.happiness ?? 0.7;
  const access = tile.accessibility ?? 0;
  const pRatio = tile.powerRatio ?? 1;

  let parkBonus = 0;
  let waterBonus = 0;
  let industryPenalty = 0;
  for (let dy = -2; dy <= 2; dy += 1) {
    for (let dx = -2; dx <= 2; dx += 1) {
      if (dx === 0 && dy === 0) continue;
      const nb = getTileAt(tile.x + dx, tile.y + dy);
      if (!nb) continue;
      const dist = Math.abs(dx) + Math.abs(dy);
      const weight = 1 / (dist + 0.5);
      if (nb.type === 'empty') parkBonus += 0.04 * weight;
      if (nb.type === 'hydro' || nb.type === 'water_pump') waterBonus += 0.08 * weight;
      if (nb.type === 'commercial') parkBonus += 0.03 * weight;
      if (nb.type === 'industrial') industryPenalty += 0.07 * weight;
    }
  }

  const raw =
    0.42 * baseHappiness +
    0.26 * access +
    0.18 * pRatio +
    Math.min(0.2, parkBonus + waterBonus) -
    Math.min(0.18, industryPenalty);
  return clamp(raw, 0.08, 1);
}

// Diurnal lighting curve from simulation hour (0..23)
function computeDiurnalFactors(hour) {
  const h = ((hour % 24) + 24) % 24;
  let sunElev = 0;
  if (h >= 6 && h <= 18) {
    sunElev = Math.sin(((h - 6) / 12) * Math.PI);
  }
  const duskPeak = Math.exp(-Math.pow((h - 18) / 1.8, 2));
  const dawnPeak = Math.exp(-Math.pow((h - 6) / 1.8, 2));
  const twilight = clamp(Math.max(duskPeak, dawnPeak), 0, 1);
  const night = clamp(1 - sunElev * 1.15, 0, 1);
  return { sunElev, twilight, night };
}

// Drawing helpers for 2.5D isometric geometry
function fillDiamond(wx, wy, scale, fillStyle, strokeStyle = null, lineWidth = 1) {
  const hx = HW * scale;
  const hy = HH * scale;
  ctx.beginPath();
  ctx.moveTo(wx, wy - hy);
  ctx.lineTo(wx + hx, wy);
  ctx.lineTo(wx, wy + hy);
  ctx.lineTo(wx - hx, wy);
  ctx.closePath();
  if (fillStyle) {
    ctx.fillStyle = fillStyle;
    ctx.fill();
  }
  if (strokeStyle) {
    ctx.strokeStyle = strokeStyle;
    ctx.lineWidth = lineWidth;
    ctx.stroke();
  }
}

function drawIsoPrism(wx, wy, uMin, uMax, vMin, vMax, zBase, zTop, colors) {
  const tN = isoPoint(wx, wy, uMin, vMin, zTop);
  const tE = isoPoint(wx, wy, uMax, vMin, zTop);
  const tS = isoPoint(wx, wy, uMax, vMax, zTop);
  const tW = isoPoint(wx, wy, uMin, vMax, zTop);

  const bE = isoPoint(wx, wy, uMax, vMin, zBase);
  const bS = isoPoint(wx, wy, uMax, vMax, zBase);
  const bW = isoPoint(wx, wy, uMin, vMax, zBase);

  // Left face (tW - tS - bS - bW)
  ctx.beginPath();
  ctx.moveTo(tW.x, tW.y);
  ctx.lineTo(tS.x, tS.y);
  ctx.lineTo(bS.x, bS.y);
  ctx.lineTo(bW.x, bW.y);
  ctx.closePath();
  ctx.fillStyle = colors.left;
  ctx.fill();

  // Right face (tS - tE - bE - bS)
  ctx.beginPath();
  ctx.moveTo(tS.x, tS.y);
  ctx.lineTo(tE.x, tE.y);
  ctx.lineTo(bE.x, bE.y);
  ctx.lineTo(bS.x, bS.y);
  ctx.closePath();
  ctx.fillStyle = colors.right;
  ctx.fill();

  // Top face (tN - tE - tS - tW)
  ctx.beginPath();
  ctx.moveTo(tN.x, tN.y);
  ctx.lineTo(tE.x, tE.y);
  ctx.lineTo(tS.x, tS.y);
  ctx.lineTo(tW.x, tW.y);
  ctx.closePath();
  ctx.fillStyle = colors.top;
  ctx.fill();

  if (colors.outline) {
    ctx.strokeStyle = colors.outline;
    ctx.lineWidth = 0.8;
    ctx.stroke();
  }
}

function drawFacadeWindows(wx, wy, uStart, uEnd, vFace, zBottom, zTop, cols, rows, litColor, dimColor, nightWeight, seed) {
  for (let r = 0; r < rows; r += 1) {
    const z0 = zBottom + ((r + 0.25) / rows) * (zTop - zBottom);
    const z1 = zBottom + ((r + 0.72) / rows) * (zTop - zBottom);
    for (let c = 0; c < cols; c += 1) {
      const u0 = uStart + ((c + 0.22) / cols) * (uEnd - uStart);
      const u1 = uStart + ((c + 0.78) / cols) * (uEnd - uStart);
      const lit = hash2D(seed + c * 7, r * 13) < 0.35 + nightWeight * 0.55;
      const p0 = isoPoint(wx, wy, u0, vFace, z0);
      const p1 = isoPoint(wx, wy, u1, vFace, z0);
      const p2 = isoPoint(wx, wy, u1, vFace, z1);
      const p3 = isoPoint(wx, wy, u0, vFace, z1);
      ctx.beginPath();
      ctx.moveTo(p0.x, p0.y);
      ctx.lineTo(p1.x, p1.y);
      ctx.lineTo(p2.x, p2.y);
      ctx.lineTo(p3.x, p3.y);
      ctx.closePath();
      ctx.fillStyle = lit ? litColor : dimColor;
      ctx.fill();
    }
  }
}

function drawRightFacadeWindows(wx, wy, uFace, vStart, vEnd, zBottom, zTop, cols, rows, litColor, dimColor, nightWeight, seed) {
  for (let r = 0; r < rows; r += 1) {
    const z0 = zBottom + ((r + 0.25) / rows) * (zTop - zBottom);
    const z1 = zBottom + ((r + 0.72) / rows) * (zTop - zBottom);
    for (let c = 0; c < cols; c += 1) {
      const v0 = vStart + ((c + 0.22) / cols) * (vEnd - vStart);
      const v1 = vStart + ((c + 0.78) / cols) * (vEnd - vStart);
      const lit = hash2D(seed + c * 11, r * 17) < 0.3 + nightWeight * 0.58;
      const p0 = isoPoint(wx, wy, uFace, v0, z0);
      const p1 = isoPoint(wx, wy, uFace, v1, z0);
      const p2 = isoPoint(wx, wy, uFace, v1, z1);
      const p3 = isoPoint(wx, wy, uFace, v0, z1);
      ctx.beginPath();
      ctx.moveTo(p0.x, p0.y);
      ctx.lineTo(p1.x, p1.y);
      ctx.lineTo(p2.x, p2.y);
      ctx.lineTo(p3.x, p3.y);
      ctx.closePath();
      ctx.fillStyle = lit ? litColor : dimColor;
      ctx.fill();
    }
  }
}

function drawParkTree(wx, wy, du, dv, scale) {
  const base = isoPoint(wx, wy, du, dv, 0);
  const top = isoPoint(wx, wy, du, dv, 8 * scale);
  ctx.strokeStyle = '#78350f';
  ctx.lineWidth = 2;
  ctx.beginPath();
  ctx.moveTo(base.x, base.y);
  ctx.lineTo(top.x, top.y + 3);
  ctx.stroke();

  ctx.beginPath();
  ctx.arc(top.x, top.y, 4.6 * scale, 0, Math.PI * 2);
  ctx.fillStyle = '#15803d';
  ctx.fill();
  ctx.beginPath();
  ctx.arc(top.x - 1.5, top.y - 1.5, 3 * scale, 0, Math.PI * 2);
  ctx.fillStyle = '#22c55e';
  ctx.fill();
}

function drawTileStructure(tile, wx, wy, timeSec, diurnal) {
  const { type, level, x, y } = tile;
  const hRand = hash2D(x, y);
  const night = diurnal.night;

  // Base terrain tile
  let baseFill = (x + y) % 2 === 0 ? '#112622' : '#0f231f';
  if (type === 'road') baseFill = '#1e293b';
  else if (type === 'rail') baseFill = '#1b2432';
  else if (type === 'hydro') baseFill = '#0a2b3f';
  else if (type === 'water_pump') baseFill = '#0d293e';
  else if (type !== 'empty') baseFill = '#162235';

  fillDiamond(wx, wy, 0.98, baseFill, 'rgba(148, 163, 184, 0.14)', 1);

  if (type === 'empty') {
    // Park meadow with subtle footpath and low-poly trees
    fillDiamond(wx, wy, 0.72, 'rgba(34, 197, 94, 0.12)');
    if (hRand > 0.25) {
      drawParkTree(wx, wy, -0.18, -0.12, 0.85 + hRand * 0.35);
    }
    if (hRand > 0.55) {
      drawParkTree(wx, wy, 0.18, 0.15, 0.8);
    }
    return;
  }

  if (type === 'road') {
    fillDiamond(wx, wy, 0.92, '#334155', '#475569', 1);
    const hasN = getTileAt(x, y - 1)?.type === 'road';
    const hasS = getTileAt(x, y + 1)?.type === 'road';
    const hasW = getTileAt(x - 1, y)?.type === 'road';
    const hasE = getTileAt(x + 1, y)?.type === 'road';

    const cPt = isoPoint(wx, wy, 0, 0, 0.5);
    ctx.strokeStyle = 'rgba(248, 250, 252, 0.55)';
    ctx.lineWidth = 1.6;
    ctx.setLineDash([4, 4]);
    const drawArm = (du, dv) => {
      const end = isoPoint(wx, wy, du, dv, 0.5);
      ctx.beginPath();
      ctx.moveTo(cPt.x, cPt.y);
      ctx.lineTo(end.x, end.y);
      ctx.stroke();
    };
    if (hasN) drawArm(0, -0.46);
    if (hasS) drawArm(0, 0.46);
    if (hasW) drawArm(-0.46, 0);
    if (hasE) drawArm(0.46, 0);
    if (!hasN && !hasS && !hasW && !hasE) {
      drawArm(-0.3, 0);
      drawArm(0.3, 0);
    }
    ctx.setLineDash([]);

    // Streetlamp glow at night
    if (night > 0.25) {
      const lamp = isoPoint(wx, wy, -0.34, 0.34, 2);
      ctx.beginPath();
      ctx.arc(lamp.x, lamp.y, 3.5, 0, Math.PI * 2);
      ctx.fillStyle = `rgba(253, 224, 71, ${0.25 + 0.5 * night})`;
      ctx.fill();
    }
    return;
  }

  if (type === 'rail') {
    fillDiamond(wx, wy, 0.9, '#292524', '#44403c', 1);
    const hasW = getTileAt(x - 1, y)?.type === 'rail';
    const hasE = getTileAt(x + 1, y)?.type === 'rail';
    const hasN = getTileAt(x, y - 1)?.type === 'rail';
    const hasS = getTileAt(x, y + 1)?.type === 'rail';

    const horizontal = hasW || hasE || (!hasN && !hasS);
    const vertical = hasN || hasS;

    const drawTrackAxis = (isU) => {
      // Sleepers
      ctx.strokeStyle = '#78716c';
      ctx.lineWidth = 2;
      for (let i = -3; i <= 3; i += 1) {
        const t = i * 0.12;
        const a = isU ? isoPoint(wx, wy, t, -0.18, 1) : isoPoint(wx, wy, -0.18, t, 1);
        const b = isU ? isoPoint(wx, wy, t, 0.18, 1) : isoPoint(wx, wy, 0.18, t, 1);
        ctx.beginPath();
        ctx.moveTo(a.x, a.y);
        ctx.lineTo(b.x, b.y);
        ctx.stroke();
      }
      // Twin steel rails
      ctx.strokeStyle = '#cbd5e1';
      ctx.lineWidth = 1.6;
      for (const offset of [-0.1, 0.1]) {
        const a = isU ? isoPoint(wx, wy, -0.46, offset, 1.5) : isoPoint(wx, wy, offset, -0.46, 1.5);
        const b = isU ? isoPoint(wx, wy, 0.46, offset, 1.5) : isoPoint(wx, wy, offset, 0.46, 1.5);
        ctx.beginPath();
        ctx.moveTo(a.x, a.y);
        ctx.lineTo(b.x, b.y);
        ctx.stroke();
      }
    };
    if (horizontal) drawTrackAxis(true);
    if (vertical) drawTrackAxis(false);
    return;
  }

  if (type === 'residential') {
    const h = 16 + level * 12;
    drawIsoPrism(wx, wy, -0.34, 0.34, -0.34, 0.34, 0, h, {
      top: '#34d399',
      left: '#1e3a3a',
      right: '#2b524d',
      outline: 'rgba(167, 243, 208, 0.35)',
    });
    // Rooftop terrace accent
    drawIsoPrism(wx, wy, -0.22, 0.22, -0.22, 0.22, h, h + 3, {
      top: '#15803d',
      left: '#14532d',
      right: '#166534',
    });
    const rows = level + 2;
    drawFacadeWindows(wx, wy, -0.28, 0.28, 0.342, 3, h - 2, 3, rows, '#fde68a', '#0f172a', night, x * 19 + y);
    drawRightFacadeWindows(wx, wy, 0.342, -0.28, 0.28, 3, h - 2, 3, rows, '#fcd34d', '#0f172a', night, x * 31 + y);
    return;
  }

  if (type === 'commercial') {
    const h1 = 22 + level * 14;
    drawIsoPrism(wx, wy, -0.35, 0.35, -0.35, 0.35, 0, h1, {
      top: '#38bdf8',
      left: '#172554',
      right: '#1e3a8a',
      outline: 'rgba(125, 211, 252, 0.45)',
    });
    if (level >= 2) {
      drawIsoPrism(wx, wy, -0.2, 0.2, -0.2, 0.2, h1, h1 + 10, {
        top: '#7dd3fc',
        left: '#1e40af',
        right: '#2563eb',
      });
    }
    const rows = level + 3;
    drawFacadeWindows(wx, wy, -0.29, 0.29, 0.352, 4, h1 - 2, 3, rows, '#bae6fd', '#0b1736', night, x * 23 + y);
    drawRightFacadeWindows(wx, wy, 0.352, -0.29, 0.29, 4, h1 - 2, 3, rows, '#7dd3fc', '#0b1736', night, x * 37 + y);
    // Rooftop beacon
    const tip = isoPoint(wx, wy, 0, 0, level >= 2 ? h1 + 14 : h1 + 4);
    ctx.beginPath();
    ctx.arc(tip.x, tip.y, 2.2, 0, Math.PI * 2);
    ctx.fillStyle = Math.sin(timeSec * 3 + x) > 0 ? '#38bdf8' : '#e0f2fe';
    ctx.fill();
    return;
  }

  if (type === 'industrial') {
    const h = 14 + level * 7;
    drawIsoPrism(wx, wy, -0.38, 0.38, -0.34, 0.34, 0, h, {
      top: '#b45309',
      left: '#451a03',
      right: '#78350f',
      outline: 'rgba(251, 191, 36, 0.3)',
    });
    // Clean-tech sawtooth roof bays
    for (let bay = -0.24; bay <= 0.16; bay += 0.24) {
      drawIsoPrism(wx, wy, bay, bay + 0.16, -0.28, 0.28, h, h + 5, {
        top: '#f59e0b',
        left: '#78350f',
        right: '#92400e',
      });
    }
    drawFacadeWindows(wx, wy, -0.3, 0.3, 0.342, 3, h - 3, 4, 2, '#fbbf24', '#1c1917', night, x * 13 + y);
    return;
  }

  if (type === 'warehouse') {
    const h = 13 + level * 5;
    drawIsoPrism(wx, wy, -0.4, 0.4, -0.38, 0.38, 0, h, {
      top: '#fb923c',
      left: '#431407',
      right: '#7c2d12',
      outline: 'rgba(253, 186, 116, 0.35)',
    });
    // Cargo bay containers reflecting fill ratio
    const cap = state?.summary?.goodsCapacity || 120;
    const stored = state?.summary?.warehouseStoredGoods || 0;
    const fill = clamp(stored / cap, 0.15, 1);
    const barStart = isoPoint(wx, wy, -0.3, 0.385, 3);
    const barEnd = isoPoint(wx, wy, -0.3 + 0.6 * fill, 0.385, 3);
    ctx.strokeStyle = '#38bdf8';
    ctx.lineWidth = 3;
    ctx.beginPath();
    ctx.moveTo(barStart.x, barStart.y);
    ctx.lineTo(barEnd.x, barEnd.y);
    ctx.stroke();
    return;
  }

  if (type === 'solar') {
    const solarFactor = state?.summary?.metrics?.solarFactor ?? 0.6;
    const glint = 0.2 + 0.8 * Math.max(solarFactor, 0.15) * (0.5 + 0.5 * Math.sin(timeSec * 2 + x * 0.8));
    // Two rows of tilted photovoltaic panels
    for (const vOff of [-0.18, 0.16]) {
      drawIsoPrism(wx, wy, -0.34, 0.34, vOff - 0.12, vOff + 0.12, 3, 7 + level * 2, {
        top: `rgba(${Math.round(30 + 35 * glint)}, ${Math.round(64 + 90 * glint)}, 175, 1)`,
        left: '#1e293b',
        right: '#334155',
        outline: '#93c5fd',
      });
    }
    return;
  }

  if (type === 'wind') {
    const windFactor = state?.summary?.metrics?.windFactor ?? 0.7;
    const towerH = 26 + level * 8;
    // Concrete pad
    drawIsoPrism(wx, wy, -0.22, 0.22, -0.22, 0.22, 0, 4, {
      top: '#94a3b8',
      left: '#334155',
      right: '#475569',
    });
    const base = isoPoint(wx, wy, 0, 0, 4);
    const hub = isoPoint(wx, wy, 0, 0, towerH);
    ctx.strokeStyle = '#e2e8f0';
    ctx.lineWidth = 3.5;
    ctx.beginPath();
    ctx.moveTo(base.x, base.y);
    ctx.lineTo(hub.x, hub.y);
    ctx.stroke();

    // Animated spinning 3-blade rotor
    const bladeLen = 13 + level * 3;
    const angle = timeSec * (1.4 + windFactor * 4.2) + x * 1.3 + y * 0.9;
    ctx.strokeStyle = '#f8fafc';
    ctx.lineWidth = 2.2;
    for (let b = 0; b < 3; b += 1) {
      const a = angle + (b * Math.PI * 2) / 3;
      const bx = hub.x + Math.cos(a) * bladeLen;
      const by = hub.y + Math.sin(a) * bladeLen * 0.72;
      ctx.beginPath();
      ctx.moveTo(hub.x, hub.y);
      ctx.lineTo(bx, by);
      ctx.stroke();
    }
    ctx.beginPath();
    ctx.arc(hub.x, hub.y, 3, 0, Math.PI * 2);
    ctx.fillStyle = '#38bdf8';
    ctx.fill();
    return;
  }

  if (type === 'hydro') {
    // Shimmering water basin
    const shimmer = 0.5 + 0.5 * Math.sin(timeSec * 3.1 + x + y);
    fillDiamond(wx, wy, 0.88, `rgba(6, 182, 212, ${0.42 + 0.16 * shimmer})`, '#22d3ee', 1);
    // Animated ripple lines
    for (let i = -1; i <= 1; i += 1) {
      const waveOff = ((timeSec * 0.4 + i * 0.3 + x * 0.1) % 1) * 0.5 - 0.25;
      const p1 = isoPoint(wx, wy, -0.25, waveOff, 1);
      const p2 = isoPoint(wx, wy, 0.25, waveOff, 1);
      ctx.strokeStyle = 'rgba(224, 242, 254, 0.5)';
      ctx.lineWidth = 1.2;
      ctx.beginPath();
      ctx.moveTo(p1.x, p1.y);
      ctx.lineTo(p2.x, p2.y);
      ctx.stroke();
    }
    // Concrete hydro dam wall
    drawIsoPrism(wx, wy, -0.38, 0.38, -0.35, -0.1, 0, 12 + level * 4, {
      top: '#94a3b8',
      left: '#334155',
      right: '#475569',
      outline: '#cbd5e1',
    });
    // Foaming spillway cascade
    const sp1 = isoPoint(wx, wy, -0.18, -0.08, 10 + level * 3);
    const sp2 = isoPoint(wx, wy, 0.18, 0.14, 1);
    ctx.fillStyle = `rgba(186, 230, 253, ${0.55 + 0.35 * shimmer})`;
    ctx.beginPath();
    ctx.moveTo(sp1.x - 6, sp1.y);
    ctx.lineTo(sp1.x + 6, sp1.y);
    ctx.lineTo(sp2.x + 8, sp2.y);
    ctx.lineTo(sp2.x - 8, sp2.y);
    ctx.closePath();
    ctx.fill();
    return;
  }

  if (type === 'battery') {
    const h = 11 + level * 4;
    drawIsoPrism(wx, wy, -0.34, 0.34, -0.28, 0.28, 0, h, {
      top: '#a855f7',
      left: '#3b0764',
      right: '#581c87',
      outline: 'rgba(216, 180, 254, 0.45)',
    });
    // Live SoC charge bar on right & left face
    const cap = state?.summary?.batteryCapacityMwh || 1;
    const stored = state?.summary?.batteryStoredMwh ?? 0;
    const soc = clamp(stored / cap, 0, 1);
    const delta = state?.summary?.metrics?.batteryDeltaMwh ?? 0;
    const barColor = delta > 0.05 ? '#4ade80' : delta < -0.05 ? '#fbbf24' : '#38bdf8';

    const trackStart = isoPoint(wx, wy, -0.26, 0.285, h * 0.45);
    const trackEnd = isoPoint(wx, wy, 0.26, 0.285, h * 0.45);
    ctx.strokeStyle = 'rgba(15, 23, 42, 0.9)';
    ctx.lineWidth = 4.5;
    ctx.beginPath();
    ctx.moveTo(trackStart.x, trackStart.y);
    ctx.lineTo(trackEnd.x, trackEnd.y);
    ctx.stroke();

    const fillEnd = isoPoint(wx, wy, -0.26 + 0.52 * soc, 0.285, h * 0.45);
    ctx.strokeStyle = barColor;
    ctx.lineWidth = 2.8;
    ctx.beginPath();
    ctx.moveTo(trackStart.x, trackStart.y);
    ctx.lineTo(fillEnd.x, fillEnd.y);
    ctx.stroke();
    return;
  }

  if (type === 'water_pump') {
    const shimmer = 0.5 + 0.5 * Math.sin(timeSec * 2.8 + x * 1.4);
    fillDiamond(wx, wy, 0.85, `rgba(14, 165, 233, ${0.32 + 0.16 * shimmer})`, '#38bdf8', 1);
    // Filtration reservoir & pump house
    drawIsoPrism(wx, wy, -0.3, 0.05, -0.25, 0.25, 0, 10 + level * 4, {
      top: '#38bdf8',
      left: '#075985',
      right: '#0284c7',
      outline: '#bae6fd',
    });
    // Animated water shimmer ring
    const ringCenter = isoPoint(wx, wy, 0.2, 0.05, 2);
    ctx.beginPath();
    ctx.ellipse(ringCenter.x, ringCenter.y, 8 + shimmer * 3, 4 + shimmer * 1.5, 0, 0, Math.PI * 2);
    ctx.strokeStyle = 'rgba(186, 230, 253, 0.75)';
    ctx.lineWidth = 1.4;
    ctx.stroke();
  }
}

function getLensTintForTile(tile) {
  if (activeLens === 'default') return null;

  if (activeLens === 'power') {
    if (tile.type === 'empty') return 'rgba(15, 23, 42, 0.35)';
    if (tile.type === 'hydro' || tile.type === 'solar' || tile.type === 'wind' || tile.type === 'battery') {
      return 'rgba(34, 211, 238, 0.48)';
    }
    const ratio = tile.powerRatio ?? 1;
    if (ratio >= 0.99) return 'rgba(34, 197, 94, 0.42)';
    if (ratio >= 0.85) return 'rgba(250, 204, 21, 0.48)';
    return 'rgba(239, 68, 68, 0.58)';
  }

  if (activeLens === 'access') {
    if (tile.type === 'road') return 'rgba(56, 189, 248, 0.55)';
    if (tile.type === 'rail') return 'rgba(251, 146, 60, 0.55)';
    if (tile.type === 'residential' || tile.type === 'commercial' || tile.type === 'industrial' || tile.type === 'warehouse') {
      const a = tile.accessibility ?? 0;
      if (a >= 0.75) return 'rgba(34, 197, 94, 0.5)';
      if (a >= 0.4) return 'rgba(245, 158, 11, 0.5)';
      return 'rgba(239, 68, 68, 0.56)';
    }
    return 'rgba(15, 23, 42, 0.32)';
  }

  if (activeLens === 'value') {
    const val = computeTileLandValue(tile);
    if (val >= 0.75) return 'rgba(34, 197, 94, 0.48)';
    if (val >= 0.52) return 'rgba(234, 179, 8, 0.44)';
    return 'rgba(100, 116, 139, 0.38)';
  }

  if (activeLens === 'zoning') {
    if (tile.type === 'empty') return 'rgba(21, 128, 61, 0.32)';
    const def = state?.tileDefs?.[tile.type];
    return def ? `${def.color}88` : null;
  }

  return null;
}

function drawCorridorPulses(timeSec, diurnal) {
  if (!state) return;
  const genMw = state.summary?.metrics?.generationMw ?? 0;
  const shortfallMw = state.summary?.metrics?.powerShortfallMw ?? 0;
  const goodsProduced = state.summary?.metrics?.goodsProduced ?? 0;
  const glowBoost = 0.65 + 0.35 * diurnal.night;

  // Power pulses along grid corridors
  const powerColor = shortfallMw > 0.05 ? `rgba(251, 191, 36, ${0.85 * glowBoost})` : `rgba(56, 189, 248, ${0.88 * glowBoost})`;
  const powerSpeed = 0.45 + Math.min(1.4, genMw * 0.02);

  for (let i = 0; i < powerCorridors.length; i += 1) {
    const [a, b] = powerCorridors[i];
    const pa = gridToWorld(a.x, a.y);
    const pb = gridToWorld(b.x, b.y);
    ctx.strokeStyle = activeLens === 'power' ? 'rgba(56, 189, 248, 0.38)' : 'rgba(56, 189, 248, 0.14)';
    ctx.lineWidth = activeLens === 'power' ? 2 : 1.2;
    ctx.beginPath();
    ctx.moveTo(pa.wx, pa.wy - 4);
    ctx.lineTo(pb.wx, pb.wy - 4);
    ctx.stroke();

    const t = (timeSec * powerSpeed + i * 0.23) % 1;
    const px = pa.wx + (pb.wx - pa.wx) * t;
    const py = pa.wy - 4 + (pb.wy - pa.wy) * t;
    ctx.beginPath();
    ctx.arc(px, py, activeLens === 'power' ? 3.2 : 2.2, 0, Math.PI * 2);
    ctx.fillStyle = powerColor;
    ctx.fill();
  }

  // Freight pulses along roads
  const freightSpeed = 0.35 + Math.min(0.9, goodsProduced * 0.03);
  for (let i = 0; i < freightCorridors.length; i += 1) {
    const [a, b] = freightCorridors[i];
    const pa = gridToWorld(a.x, a.y);
    const pb = gridToWorld(b.x, b.y);
    const dir = i % 2 === 0 ? 1 : -1;
    const rawT = (timeSec * freightSpeed + i * 0.19) % 1;
    const t = dir === 1 ? rawT : 1 - rawT;
    const px = pa.wx + (pb.wx - pa.wx) * t;
    const py = pa.wy + (pb.wy - pa.wy) * t;
    ctx.beginPath();
    ctx.arc(px, py, 2.2, 0, Math.PI * 2);
    ctx.fillStyle = `rgba(251, 146, 60, ${0.85 * glowBoost})`;
    ctx.fill();
  }

  // Animated freight rail shuttles
  for (let i = 0; i < railCorridors.length; i += 1) {
    const [a, b] = railCorridors[i];
    const pa = gridToWorld(a.x, a.y);
    const pb = gridToWorld(b.x, b.y);
    const t = (timeSec * 0.55 + i * 0.31) % 1;
    const px = pa.wx + (pb.wx - pa.wx) * t;
    const py = pa.wy - 2 + (pb.wy - pa.wy) * t;
    ctx.fillStyle = '#f8fafc';
    ctx.fillRect(px - 3, py - 2, 6, 4);
    ctx.fillStyle = '#f97316';
    ctx.fillRect(px - 2, py - 1.5, 4, 2.5);
  }
}

function drawFrame(nowMs) {
  const timeSec = nowMs / 1000;

  // Keyboard panning
  const panStep = 9;
  if (keysPressed.has('ArrowLeft') || keysPressed.has('KeyA')) cam.targetX += panStep;
  if (keysPressed.has('ArrowRight') || keysPressed.has('KeyD')) cam.targetX -= panStep;
  if (keysPressed.has('ArrowUp') || keysPressed.has('KeyW')) cam.targetY += panStep;
  if (keysPressed.has('ArrowDown') || keysPressed.has('KeyS')) cam.targetY -= panStep;

  cam.x += (cam.targetX - cam.x) * 0.2;
  cam.y += (cam.targetY - cam.y) * 0.2;
  cam.zoom += (cam.targetZoom - cam.zoom) * 0.2;

  // Step continuous simulation loop when active
  if (simSpeed > 0 && state && !tickInFlight) {
    const intervalMs = simSpeed === 1 ? 900 : simSpeed === 5 ? 200 : 180;
    const stepsPerBatch = simSpeed === 20 ? 4 : 1;
    if (nowMs - lastTickMs >= intervalMs) {
      lastTickMs = nowMs;
      tickInFlight = true;
      api('/api/step', 'POST', { ticks: stepsPerBatch })
        .then((data) => applyServerState(data))
        .catch(() => {})
        .finally(() => {
          tickInFlight = false;
        });
    }
  }

  ctx.setTransform(dpr, 0, 0, dpr, 0, 0);
  ctx.clearRect(0, 0, viewWidth, viewHeight);

  if (!state) {
    requestAnimationFrame(drawFrame);
    return;
  }

  const hour = state.summary?.hour ?? 12;
  const diurnal = computeDiurnalFactors(hour);

  // Atmospheric diurnal sky backdrop
  const bgGrad = ctx.createRadialGradient(
    viewWidth * 0.5,
    viewHeight * 0.4,
    60,
    viewWidth * 0.5,
    viewHeight * 0.5,
    Math.max(viewWidth, viewHeight) * 0.75
  );
  if (diurnal.night > 0.55) {
    bgGrad.addColorStop(0, '#0a1326');
    bgGrad.addColorStop(1, '#03060f');
  } else if (diurnal.twilight > 0.35) {
    bgGrad.addColorStop(0, '#1e1b2e');
    bgGrad.addColorStop(1, '#070b17');
  } else {
    bgGrad.addColorStop(0, '#10223d');
    bgGrad.addColorStop(1, '#060c19');
  }
  ctx.fillStyle = bgGrad;
  ctx.fillRect(0, 0, viewWidth, viewHeight);

  ctx.save();
  ctx.translate(viewWidth / 2 + cam.x, viewHeight / 2 + cam.y);
  ctx.scale(cam.zoom, cam.zoom);

  const w = state.grid.width;
  const h = state.grid.height;

  // Scenic outer valley water moat & slab skirt around the colony grid
  const topCorner = isoPoint(gridToWorld(0, 0).wx, gridToWorld(0, 0).wy, -0.55, -0.55, 0);
  const rightCorner = isoPoint(gridToWorld(w - 1, 0).wx, gridToWorld(w - 1, 0).wy, 0.55, -0.55, 0);
  const bottomCorner = isoPoint(gridToWorld(w - 1, h - 1).wx, gridToWorld(w - 1, h - 1).wy, 0.55, 0.55, 0);
  const leftCorner = isoPoint(gridToWorld(0, h - 1).wx, gridToWorld(0, h - 1).wy, -0.55, 0.55, 0);

  const waterPulse = 0.5 + 0.5 * Math.sin(timeSec * 1.8);
  ctx.beginPath();
  ctx.moveTo(topCorner.x, topCorner.y - 10);
  ctx.lineTo(rightCorner.x + 22, rightCorner.y);
  ctx.lineTo(bottomCorner.x, bottomCorner.y + 12);
  ctx.lineTo(leftCorner.x - 22, leftCorner.y);
  ctx.closePath();
  ctx.fillStyle = `rgba(14, 116, 144, ${0.14 + 0.05 * waterPulse})`;
  ctx.fill();
  ctx.strokeStyle = 'rgba(56, 189, 248, 0.22)';
  ctx.lineWidth = 1.5;
  ctx.stroke();

  // Island crust depth under south-west and south-east edges
  ctx.beginPath();
  ctx.moveTo(leftCorner.x, leftCorner.y);
  ctx.lineTo(bottomCorner.x, bottomCorner.y);
  ctx.lineTo(bottomCorner.x, bottomCorner.y + 18);
  ctx.lineTo(leftCorner.x, leftCorner.y + 18);
  ctx.closePath();
  ctx.fillStyle = '#091122';
  ctx.fill();

  ctx.beginPath();
  ctx.moveTo(bottomCorner.x, bottomCorner.y);
  ctx.lineTo(rightCorner.x, rightCorner.y);
  ctx.lineTo(rightCorner.x, rightCorner.y + 18);
  ctx.lineTo(bottomCorner.x, bottomCorner.y + 18);
  ctx.closePath();
  ctx.fillStyle = '#0e1a32';
  ctx.fill();

  // Painter's algorithm draw loop (back to front)
  for (let gy = 0; gy < h; gy += 1) {
    for (let gx = 0; gx < w; gx += 1) {
      const tile = getTileAt(gx, gy);
      if (!tile) continue;
      const { wx, wy } = gridToWorld(gx, gy);
      drawTileStructure(tile, wx, wy, timeSec, diurnal);

      // Data Overlay Lens tint
      const lensFill = getLensTintForTile(tile);
      if (lensFill) {
        fillDiamond(wx, wy, 0.94, lensFill, 'rgba(255, 255, 255, 0.14)', 1);
      }

      // Status shortfall badges on Default or Power/Access lenses
      if (tile.type !== 'empty' && (!tile.powered || !tile.supplied)) {
        const badgePos = isoPoint(wx, wy, 0, 0, 26 + tile.level * 5);
        ctx.beginPath();
        ctx.arc(badgePos.x, badgePos.y, 6, 0, Math.PI * 2);
        ctx.fillStyle = !tile.powered ? '#ef4444' : '#f97316';
        ctx.fill();
        ctx.fillStyle = '#ffffff';
        ctx.font = 'bold 8px system-ui, sans-serif';
        ctx.textAlign = 'center';
        ctx.textBaseline = 'middle';
        ctx.fillText(!tile.powered ? '!' : 'G', badgePos.x, badgePos.y + 0.5);
      }

      // Lens micro-tags for high-clarity data inspection
      if (tile.type !== 'empty' && cam.zoom >= 0.65) {
        let tagText = null;
        if (activeLens === 'zoning') {
          tagText = `L${tile.level}`;
        } else if (activeLens === 'power') {
          const def = state.tileDefs[tile.type];
          const mw = def.powerMw * tile.level;
          tagText = mw >= 0 ? `+${mw.toFixed(0)}MW` : `${Math.round((tile.powerRatio ?? 1) * 100)}%`;
        } else if (
          activeLens === 'access' &&
          (tile.type === 'residential' ||
            tile.type === 'commercial' ||
            tile.type === 'industrial' ||
            tile.type === 'warehouse')
        ) {
          tagText = `${Math.round((tile.accessibility ?? 0) * 100)}%`;
        } else if (activeLens === 'value') {
          tagText = `${Math.round(computeTileLandValue(tile) * 100)}`;
        }
        if (tagText) {
          ctx.fillStyle = 'rgba(255, 255, 255, 0.94)';
          ctx.font = 'bold 9px ui-monospace, monospace';
          ctx.textAlign = 'center';
          ctx.textBaseline = 'middle';
          ctx.fillText(tagText, wx, wy);
        }
      }
    }
  }

  // Animated power & freight flow pulses
  drawCorridorPulses(timeSec, diurnal);

  // Subtle diurnal ambient lighting wash over the terrain
  if (diurnal.night > 0.05 || diurnal.twilight > 0.1) {
    ctx.beginPath();
    ctx.moveTo(topCorner.x, topCorner.y);
    ctx.lineTo(rightCorner.x, rightCorner.y);
    ctx.lineTo(bottomCorner.x, bottomCorner.y);
    ctx.lineTo(leftCorner.x, leftCorner.y);
    ctx.closePath();
    if (diurnal.night > 0.05) {
      ctx.fillStyle = `rgba(6, 12, 34, ${diurnal.night * 0.24})`;
      ctx.fill();
    }
    if (diurnal.twilight > 0.1) {
      ctx.fillStyle = `rgba(249, 115, 22, ${diurnal.twilight * 0.08})`;
      ctx.fill();
    }
  }

  // Hover & Selection highlights
  if (hoveredCoords && inGridBounds(hoveredCoords.x, hoveredCoords.y)) {
    const { wx, wy } = gridToWorld(hoveredCoords.x, hoveredCoords.y);
    const isPainting = activeBrush !== '__inspect__';
    fillDiamond(
      wx,
      wy,
      0.98,
      isPainting ? 'rgba(56, 189, 248, 0.24)' : 'rgba(248, 250, 252, 0.14)',
      isPainting ? '#38bdf8' : '#e2e8f0',
      2
    );
  }

  if (pinnedCoords && inGridBounds(pinnedCoords.x, pinnedCoords.y)) {
    const { wx, wy } = gridToWorld(pinnedCoords.x, pinnedCoords.y);
    fillDiamond(wx, wy, 0.98, 'rgba(255, 255, 255, 0.08)', '#ffffff', 2.4);
  }

  ctx.restore();
  requestAnimationFrame(drawFrame);
}

// HUD Population & Updates
function buildBrushToolbar() {
  brushPaletteEl.innerHTML = '';
  for (const item of BRUSH_CATALOG) {
    const btn = document.createElement('button');
    btn.type = 'button';
    btn.className = 'brush-btn';
    btn.dataset.brush = item.type;
    btn.title = `${item.label} (${item.spec})`;
    btn.innerHTML = `
      <span class="brush-swatch" style="background:${item.color}"></span>
      <span class="brush-info">
        <span class="brush-label">${item.label}</span>
        <span class="brush-spec">${item.spec}</span>
      </span>
    `;
    btn.addEventListener('click', () => setActiveBrush(item.type));
    brushPaletteEl.appendChild(btn);
  }
}

function setActiveBrush(brushType) {
  activeBrush = brushType;
  inspectToolBtn.classList.toggle('active', brushType === '__inspect__');
  for (const btn of brushPaletteEl.querySelectorAll('.brush-btn')) {
    btn.classList.toggle('active', btn.dataset.brush === brushType);
  }
  canvas.classList.toggle('painting', brushType !== '__inspect__');
}

function setActiveLevel(level) {
  activeLevel = level;
  for (const btn of levelBtns) {
    btn.classList.toggle('active', Number(btn.dataset.level) === level);
  }
}

function setActiveLens(lens) {
  activeLens = lens;
  for (const btn of lensBtns) {
    btn.classList.toggle('active', btn.dataset.lens === lens);
  }
  const rows = LENS_LEGENDS[lens] || LENS_LEGENDS.default;
  lensLegendEl.innerHTML = rows
    .map(
      ([color, label]) =>
        `<div class="legend-row"><span class="legend-chip" style="background:${color}"></span><span>${label}</span></div>`
    )
    .join('');
}

function setSimSpeed(speed) {
  simSpeed = speed;
  lastTickMs = performance.now();
  for (const btn of speedBtns) {
    btn.classList.toggle('active', Number(btn.dataset.speed) === speed);
  }
}

function statRows(el, rows) {
  el.innerHTML = rows
    .map(([k, v]) => `<div class="stat-label">${k}</div><div class="stat-val">${v}</div>`)
    .join('');
}

function renderTileInspector() {
  const coords = pinnedCoords || hoveredCoords;
  unpinTileBtn.classList.toggle('hidden', !pinnedCoords);

  if (!state || !coords || !inGridBounds(coords.x, coords.y)) {
    tileInspectorEl.innerHTML =
      '<p class="muted">Hover or click any tile on the map to inspect grid telemetry.</p>';
    return;
  }

  const tile = getTileAt(coords.x, coords.y);
  if (!tile) return;
  const def = state.tileDefs[tile.type];
  const powerMw = def.powerMw * tile.level;
  const goodsDelta = def.goodsDelta * tile.level;
  const upkeep = (UPKEEP_RATES[tile.type] ?? 0) * tile.level;
  const landValPct = Math.round(computeTileLandValue(tile) * 100);
  const accessPct = Math.round((tile.accessibility ?? 0) * 100);
  const powerPct = Math.round((tile.powerRatio ?? 1) * 100);

  const tags = [
    `<span class="tag">Lv ${tile.level}</span>`,
    `<span class="tag ${tile.powered ? 'ok' : 'bad'}">${tile.powered ? `Power ${powerPct}%` : `Shed ${powerPct}%`}</span>`,
    `<span class="tag ${tile.supplied ? 'ok' : 'warn'}">${tile.supplied ? 'Supplied' : 'Low Supply'}</span>`,
  ];
  if (tile.type === 'residential' || tile.type === 'commercial' || tile.type === 'industrial' || tile.type === 'warehouse') {
    tags.push(
      `<span class="tag ${tile.roadConnected ? 'ok' : 'warn'}">${tile.roadConnected ? 'Road Linked' : 'No Road'}</span>`
    );
  }

  const rows = [
    ['Power Flow', `${powerMw >= 0 ? '+' : ''}${powerMw.toFixed(2)} MW`],
    ['Goods Flow', `${goodsDelta >= 0 ? '+' : ''}${goodsDelta.toFixed(1)} / hr`],
    ['Road Access', `${accessPct}%`],
    ['Land Value', `${landValPct}%`],
    ['Upkeep Cost', `${upkeep.toFixed(2)} cr/hr`],
  ];
  if (def.housing > 0) rows.push(['Housing Cap', `${def.housing * tile.level}`]);
  if (def.jobs > 0) rows.push(['Jobs Provided', `${def.jobs * tile.level}`]);
  if (def.storageMwh > 0) rows.push(['Battery Cap', `${def.storageMwh * tile.level} MWh`]);
  if (def.goodsCapacity > 0) rows.push(['Freight Cap', `${def.goodsCapacity * tile.level}`]);

  tileInspectorEl.innerHTML = `
    <div class="tile-title-row">
      <span class="tile-badge">
        <span class="tile-swatch" style="background:${def.color}"></span>
        ${def.label}
      </span>
      <span class="tile-coords">(${tile.x}, ${tile.y})${pinnedCoords ? ' · Pinned' : ''}</span>
    </div>
    <div class="inspector-tags">${tags.join('')}</div>
    <div class="stat-grid">
      ${rows.map(([k, v]) => `<div class="stat-label">${k}</div><div class="stat-val">${v}</div>`).join('')}
    </div>
  `;
}

function buildPolylinePoints(values, width, height, minVal, maxVal) {
  const n = values.length;
  if (n === 0) return '';
  const span = Math.max(1e-6, maxVal - minVal);
  const padY = 3;
  const innerH = height - padY * 2;
  if (n === 1) {
    const y = padY + innerH * (1 - (values[0] - minVal) / span);
    return `0,${y.toFixed(1)} ${width},${y.toFixed(1)}`;
  }
  return values
    .map((v, idx) => {
      const x = (idx / (n - 1)) * width;
      const clamped = clamp((v - minVal) / span, 0, 1);
      const y = padY + innerH * (1 - clamped);
      return `${x.toFixed(1)},${y.toFixed(1)}`;
    })
    .join(' ');
}

function renderSingleSparkline(svgEl, values, color, { fixedMin = null, fixedMax = null, zeroLine = false } = {}) {
  if (!svgEl) return;
  const vb = svgEl.viewBox.baseVal;
  const w = vb && vb.width ? vb.width : 240;
  const h = vb && vb.height ? vb.height : 36;
  if (!values || values.length === 0) {
    svgEl.innerHTML = '';
    return;
  }
  const rawMin = Math.min(...values);
  const rawMax = Math.max(...values);
  const minVal = fixedMin !== null ? fixedMin : rawMin === rawMax ? rawMin - 1 : rawMin;
  const maxVal = fixedMax !== null ? fixedMax : rawMin === rawMax ? rawMax + 1 : rawMax;
  const pts = buildPolylinePoints(values, w, h, minVal, maxVal);
  const areaPts = `0,${h} ${pts} ${w},${h}`;

  let zeroSvg = '';
  if (zeroLine && minVal < 0 && maxVal > 0) {
    const zy = 3 + (h - 6) * (1 - (0 - minVal) / (maxVal - minVal));
    zeroSvg = `<line x1="0" y1="${zy.toFixed(1)}" x2="${w}" y2="${zy.toFixed(1)}" stroke="rgba(148,163,184,0.35)" stroke-dasharray="3,3" stroke-width="1" />`;
  }

  svgEl.innerHTML = `
    ${zeroSvg}
    <polygon points="${areaPts}" fill="${color}" fill-opacity="0.14" />
    <polyline points="${pts}" fill="none" stroke="${color}" stroke-width="1.8" stroke-linejoin="round" stroke-linecap="round" />
  `;
}

function renderDualPowerSparkline(svgEl, supplyVals, demandVals) {
  if (!svgEl) return;
  const vb = svgEl.viewBox.baseVal;
  const w = vb && vb.width ? vb.width : 240;
  const h = vb && vb.height ? vb.height : 42;
  if (!supplyVals || supplyVals.length === 0) {
    svgEl.innerHTML = '';
    return;
  }
  const maxVal = Math.max(10, ...supplyVals, ...demandVals);
  const supplyPts = buildPolylinePoints(supplyVals, w, h, 0, maxVal);
  const demandPts = buildPolylinePoints(demandVals, w, h, 0, maxVal);
  const supplyArea = `0,${h} ${supplyPts} ${w},${h}`;

  svgEl.innerHTML = `
    <polygon points="${supplyArea}" fill="#38bdf8" fill-opacity="0.12" />
    <polyline points="${demandPts}" fill="none" stroke="#f59e0b" stroke-width="1.6" stroke-dasharray="4,2" stroke-linejoin="round" />
    <polyline points="${supplyPts}" fill="none" stroke="#38bdf8" stroke-width="1.9" stroke-linejoin="round" stroke-linecap="round" />
  `;
}

function renderTelemetrySparklines() {
  const series = Array.isArray(state?.telemetry) ? state.telemetry : [];
  if (series.length === 0) return;

  const supply = series.map((p) => p.supplyMw);
  const demand = series.map((p) => p.demandMw);
  const soc = series.map((p) => p.batterySocPct);
  const treasury = series.map((p) => p.treasury);
  const population = series.map((p) => p.population);
  const happiness = series.map((p) => p.happinessPct);
  const latest = series[series.length - 1];

  sparkPowerValEl.textContent = `${latest.supplyMw.toFixed(1)} / ${latest.demandMw.toFixed(1)} MW`;
  renderDualPowerSparkline(sparkPowerEl, supply, demand);

  sparkBatteryValEl.textContent = `${latest.batterySocPct.toFixed(0)}%`;
  renderSingleSparkline(sparkBatteryEl, soc, '#a855f7', { fixedMin: 0, fixedMax: 100 });

  sparkTreasuryValEl.textContent = `${Math.round(latest.treasury).toLocaleString()} cr`;
  renderSingleSparkline(sparkTreasuryEl, treasury, latest.treasury >= 0 ? '#4ade80' : '#f87171', {
    zeroLine: true,
  });

  sparkPopulationValEl.textContent = `${latest.population}`;
  renderSingleSparkline(sparkPopulationEl, population, '#22c55e');

  sparkHappinessValEl.textContent = `${latest.happinessPct.toFixed(0)}%`;
  renderSingleSparkline(sparkHappinessEl, happiness, '#facc15', { fixedMin: 0, fixedMax: 100 });
}

function renderEventLog() {
  const events = Array.isArray(state?.events) ? state.events : [];
  eventCountEl.textContent = `${events.length}`;
  if (events.length === 0) {
    eventLogListEl.innerHTML =
      '<p class="muted">No events recorded yet. Step simulation or build zones.</p>';
    return;
  }

  const recent = events.slice(-60).reverse();
  eventLogListEl.innerHTML = recent
    .map((ev) => {
      const hourStr = String(ev.hour ?? 0).padStart(2, '0');
      const cat = ev.category || 'info';
      const sevClass = ev.severity === 'ok' ? 'sev-ok' : '';
      return `
        <div class="event-item cat-${cat} ${sevClass}">
          <div class="event-meta">
            <span class="event-cat">${cat}</span>
            <span>D${ev.day} ${hourStr}:00 · T${ev.tick}</span>
          </div>
          <div class="event-msg">${ev.message}</div>
        </div>
      `;
    })
    .join('');
}

async function refreshDeterminismBadge(scenarioId = activeScenarioId, seed = state?.seed) {
  if (!determinismHashEl) return;
  const reqId = ++hashReqSeq;
  determinismHashEl.textContent = 'verifying...';
  determinismBadgeEl.classList.remove('verified');
  try {
    const params = new URLSearchParams({
      ticks: '500',
      scenario: scenarioId || activeScenarioId,
    });
    if (seed !== undefined && seed !== null && seed !== '') {
      params.set('seed', String(seed));
    }
    const data = await api(`/api/replay-hash?${params.toString()}`);
    if (reqId !== hashReqSeq) return;
    determinismHashEl.textContent = data.shortHash || data.hash.slice(0, 12);
    determinismBadgeEl.title = `SHA-256 (${data.scenario}, seed ${data.seed}, ${data.ticks} ticks): ${data.hash}`;
    determinismBadgeEl.classList.add('verified');
  } catch (err) {
    if (reqId !== hashReqSeq) return;
    determinismHashEl.textContent = 'error';
    determinismBadgeEl.title = `Replay verification error: ${err.message}`;
  }
}

async function loadScenarioByChoice(name, seed) {
  setSimSpeed(0);
  pointerState.pendingEdits.clear();
  const payload = { name };
  if (seed !== undefined && seed !== null && seed !== '') {
    payload.seed = Number(seed);
  }
  const nextState = await api('/api/scenario', 'POST', payload);
  activeScenarioId = nextState.scenario || name;
  if (scenarioSelectEl) scenarioSelectEl.value = activeScenarioId;
  if (seedInputEl) seedInputEl.value = String(nextState.seed);
  pinnedCoords = null;
  applyServerState(nextState);
  resetCamera(false);
  refreshDeterminismBadge(activeScenarioId, nextState.seed);
}

function renderHud() {
  if (!state) return;
  const s = state.summary;
  const m = s.metrics;

  colonyNameEl.textContent = `${state.grid.name} · ${state.grid.width}×${state.grid.height} · Seed ${state.seed}`;

  // 1. Treasury
  const credits = s.municipalCredits ?? 0;
  const netBudget = m.netBudget ?? 0;
  kpiTreasuryEl.textContent = `${Math.round(credits).toLocaleString()} cr`;
  kpiTreasuryEl.className = `kpi-value ${credits >= 0 ? 'good' : 'bad'}`;
  kpiTreasuryDeltaEl.textContent = `${netBudget >= 0 ? '+' : ''}${netBudget.toFixed(1)} cr/h`;

  // 2. Net Power MW
  const genMw = m.generationMw ?? 0;
  const demMw = m.demandMw ?? 0;
  const netMw = genMw - demMw;
  kpiNetPowerEl.textContent = `${netMw >= 0 ? '+' : ''}${netMw.toFixed(1)} MW`;
  kpiNetPowerEl.className = `kpi-value ${m.powerShortfallMw > 0.05 ? 'bad' : netMw >= 0 ? 'good' : 'warn'}`;
  kpiPowerGenDemandEl.textContent = `${genMw.toFixed(1)} / ${demMw.toFixed(1)} MW`;

  // 3. Battery SoC %
  const batCap = s.batteryCapacityMwh || 0;
  const batStored = s.batteryStoredMwh || 0;
  const batPct = batCap > 0 ? Math.round((batStored / batCap) * 100) : 0;
  kpiBatteryEl.textContent = `${batPct}%`;
  kpiBatteryEl.className = `kpi-value ${batPct > 25 ? '' : 'warn'}`;
  kpiBatteryFillEl.style.width = `${clamp(batPct, 0, 100)}%`;

  // 4. Water %
  const waterAvail = Math.round((m.waterAvailability ?? 1) * 100);
  const waterStored = s.cleanWaterStoredM3 ?? 0;
  const waterCap = s.cleanWaterCapacityM3 ?? 200;
  kpiWaterEl.textContent = `${waterAvail}%`;
  kpiWaterEl.className = `kpi-value ${waterAvail >= 90 ? 'good' : waterAvail >= 70 ? 'warn' : 'bad'}`;
  kpiWaterSubEl.textContent = `${Math.round(waterStored)}/${Math.round(waterCap)} m³`;

  // 5. Population
  kpiPopulationEl.textContent = `${s.population}`;
  kpiPopCapEl.textContent = `/ ${s.housingCapacity} cap`;

  // 6. Happiness %
  const happyPct = Math.round((s.happiness ?? 0) * 100);
  const empPct = Math.round((m.employmentRatio ?? 1) * 100);
  kpiHappinessEl.textContent = `${happyPct}%`;
  kpiHappinessEl.className = `kpi-value ${happyPct >= 75 ? 'good' : happyPct >= 50 ? 'warn' : 'bad'}`;
  kpiJobsRatioEl.textContent = `Jobs ${empPct}%`;

  // 7. Clock & Weather
  const hourStr = String(s.hour).padStart(2, '0');
  const dayPhase = s.hour >= 6 && s.hour < 18 ? 'Daylight' : s.hour >= 18 && s.hour < 21 ? 'Dusk' : 'Night';
  kpiDayPhaseEl.textContent = dayPhase;
  kpiClockEl.textContent = `Day ${s.day} · ${hourStr}:00`;
  kpiTickWeatherEl.textContent = `T${s.tick} · Sun ${Math.round((m.solarFactor ?? 0) * 100)}% · Wind ${Math.round((m.windFactor ?? 0) * 100)}%`;

  // Detailed right telemetry drawer
  const dispatch = m.powerDispatch;
  const hydroMw = dispatch?.generationBySourceMw?.hydro ?? 0;
  const solarMw = dispatch?.generationBySourceMw?.solar ?? 0;
  const windMw = dispatch?.generationBySourceMw?.wind ?? 0;

  statRows(powerStatsEl, [
    ['Hydro / Solar / Wind', `${hydroMw.toFixed(1)} / ${solarMw.toFixed(1)} / ${windMw.toFixed(1)} MW`],
    ['Battery Δ', `${m.batteryDeltaMwh >= 0 ? '+' : ''}${(m.batteryDeltaMwh ?? 0).toFixed(2)} MWh`],
    ['Curtailed', `${(m.powerCurtailmentMw ?? 0).toFixed(2)} MW`],
    ['Shortfall', `${(m.powerShortfallMw ?? 0).toFixed(2)} MW`],
  ]);

  statRows(logisticsStatsEl, [
    ['Goods Flow', `+${(m.goodsProduced ?? 0).toFixed(1)} / -${(m.goodsConsumed ?? 0).toFixed(1)}`],
    ['Warehouse', `${(s.warehouseStoredGoods ?? 0).toFixed(1)} / ${s.goodsCapacity}`],
    ['Water Flow', `+${(m.waterProducedM3 ?? 0).toFixed(1)} / -${(m.waterConsumedM3 ?? 0).toFixed(1)} m³`],
    ['Road Access', `${Math.round((m.accessibility?.overallScore ?? 0) * 100)}%`],
    ['Tax / Upkeep', `+${(m.taxRevenue ?? 0).toFixed(1)} / -${(m.upkeepCost ?? 0).toFixed(1)}`],
  ]);

  renderTelemetrySparklines();
  renderEventLog();
  renderTileInspector();
}

// Optimistic painting + batched API persistence
function applyLocalBrushEdit(gx, gy) {
  if (!state || !inGridBounds(gx, gy) || activeBrush === '__inspect__') return;
  const existing = getTileAt(gx, gy);
  if (existing && existing.type === activeBrush && existing.level === activeLevel) {
    return;
  }

  const idx = state.tiles.findIndex((t) => t.x === gx && t.y === gy);
  if (idx !== -1) {
    state.tiles[idx] = {
      ...state.tiles[idx],
      type: activeBrush,
      level: activeLevel,
    };
  }
  pointerState.pendingEdits.set(tileKey(gx, gy), {
    x: gx,
    y: gy,
    type: activeBrush,
    level: activeLevel,
  });
  rebuildSpatialCaches();
  pinnedCoords = { x: gx, y: gy };
  renderTileInspector();
}

async function flushPendingEdits() {
  if (pointerState.flushInFlight || pointerState.pendingEdits.size === 0) return;
  pointerState.flushInFlight = true;
  const batch = Array.from(pointerState.pendingEdits.values());
  pointerState.pendingEdits.clear();

  try {
    const nextState =
      batch.length === 1
        ? await api('/api/build', 'POST', batch[0])
        : await api('/api/tiles', 'POST', { tiles: batch });
    applyServerState(nextState);
  } catch (err) {
    console.error('Tile edit failed:', err);
  } finally {
    pointerState.flushInFlight = false;
    if (pointerState.pendingEdits.size > 0) {
      flushPendingEdits();
    }
  }
}

// Canvas Pointer & Wheel Events
function canvasRelativePos(evt) {
  const rect = canvas.getBoundingClientRect();
  return {
    sx: evt.clientX - rect.left,
    sy: evt.clientY - rect.top,
  };
}

canvas.addEventListener('contextmenu', (evt) => evt.preventDefault());

canvas.addEventListener('pointerdown', (evt) => {
  if (!state) return;
  canvas.setPointerCapture(evt.pointerId);
  const { sx, sy } = canvasRelativePos(evt);
  pointerState.lastScreenX = sx;
  pointerState.lastScreenY = sy;

  const isPanGesture =
    evt.button === 1 || evt.button === 2 || spaceDown || activeBrush === '__inspect__';

  if (isPanGesture) {
    pointerState.panning = true;
    pointerState.dragMoved = false;
    canvas.classList.add('panning');
    return;
  }

  if (evt.button === 0 && activeBrush !== '__inspect__') {
    pointerState.painting = true;
    const { gx, gy } = screenToGrid(sx, sy);
    pointerState.lastPaintedKey = tileKey(gx, gy);
    if (inGridBounds(gx, gy)) {
      applyLocalBrushEdit(gx, gy);
    }
  }
});

canvas.addEventListener('pointermove', (evt) => {
  if (!state) return;
  const { sx, sy } = canvasRelativePos(evt);
  const dx = sx - pointerState.lastScreenX;
  const dy = sy - pointerState.lastScreenY;

  if (pointerState.panning) {
    if (Math.abs(dx) > 2 || Math.abs(dy) > 2) {
      pointerState.dragMoved = true;
    }
    cam.targetX += dx;
    cam.targetY += dy;
    cam.x += dx;
    cam.y += dy;
    pointerState.lastScreenX = sx;
    pointerState.lastScreenY = sy;
    return;
  }

  const { gx, gy } = screenToGrid(sx, sy);
  if (inGridBounds(gx, gy)) {
    hoveredCoords = { x: gx, y: gy };
    const tile = getTileAt(gx, gy);
    const label = tile ? state.tileDefs[tile.type].label : '';
    hoverCoordBadgeEl.textContent = `(${gx}, ${gy}) ${label}`;
  } else {
    hoveredCoords = null;
    hoverCoordBadgeEl.textContent = 'Map Edge';
  }

  if (pointerState.painting && inGridBounds(gx, gy)) {
    const key = tileKey(gx, gy);
    if (key !== pointerState.lastPaintedKey) {
      pointerState.lastPaintedKey = key;
      applyLocalBrushEdit(gx, gy);
    }
  }

  if (!pinnedCoords) {
    renderTileInspector();
  }
  pointerState.lastScreenX = sx;
  pointerState.lastScreenY = sy;
});

function endPointerAction(evt) {
  if (pointerState.panning) {
    // Simple click in Inspect mode selects/pins the tile
    if (!pointerState.dragMoved && evt.button === 0) {
      const { sx, sy } = canvasRelativePos(evt);
      const { gx, gy } = screenToGrid(sx, sy);
      if (inGridBounds(gx, gy)) {
        pinnedCoords = { x: gx, y: gy };
        renderTileInspector();
      }
    }
    pointerState.panning = false;
    canvas.classList.remove('panning');
  }

  if (pointerState.painting) {
    pointerState.painting = false;
    pointerState.lastPaintedKey = null;
    flushPendingEdits();
  }
}

canvas.addEventListener('pointerup', endPointerAction);
canvas.addEventListener('pointercancel', endPointerAction);
canvas.addEventListener('pointerleave', () => {
  hoveredCoords = null;
  if (!pinnedCoords) renderTileInspector();
});

canvas.addEventListener(
  'wheel',
  (evt) => {
    evt.preventDefault();
    const { sx, sy } = canvasRelativePos(evt);
    const factor = evt.deltaY < 0 ? 1.12 : 1 / 1.12;
    zoomAroundScreenPoint(factor, sx, sy);
  },
  { passive: false }
);

// HUD Controls & Keyboard Shortcuts
inspectToolBtn.addEventListener('click', () => setActiveBrush('__inspect__'));
for (const btn of levelBtns) {
  btn.addEventListener('click', () => setActiveLevel(Number(btn.dataset.level)));
}
for (const btn of lensBtns) {
  btn.addEventListener('click', () => setActiveLens(btn.dataset.lens));
}
for (const btn of speedBtns) {
  btn.addEventListener('click', () => setSimSpeed(Number(btn.dataset.speed)));
}

step24Btn.addEventListener('click', async () => {
  if (tickInFlight) return;
  tickInFlight = true;
  try {
    const nextState = await api('/api/step', 'POST', { ticks: 24 });
    applyServerState(nextState);
  } finally {
    tickInFlight = false;
  }
});

resetBtn.addEventListener('click', async () => {
  const targetScenario = scenarioSelectEl?.value || activeScenarioId;
  const targetSeed = seedInputEl?.value !== '' ? Number(seedInputEl.value) : state?.seed;
  await loadScenarioByChoice(targetScenario, targetSeed);
});

scenarioSelectEl?.addEventListener('change', async () => {
  const chosenId = scenarioSelectEl.value;
  const meta = scenarioCatalog.find((s) => s.id === chosenId);
  const nextSeed = meta ? meta.defaultSeed : Number(seedInputEl?.value || 2026);
  await loadScenarioByChoice(chosenId, nextSeed);
});

seedInputEl?.addEventListener('change', async () => {
  const targetScenario = scenarioSelectEl?.value || activeScenarioId;
  const parsed = Number(seedInputEl.value);
  if (Number.isFinite(parsed) && parsed >= 0) {
    await loadScenarioByChoice(targetScenario, Math.trunc(parsed));
  }
});

determinismBadgeEl?.addEventListener('click', () => {
  refreshDeterminismBadge(activeScenarioId, state?.seed);
});

zoomInBtn.addEventListener('click', () => zoomAroundScreenPoint(1.2, viewWidth / 2, viewHeight / 2));
zoomOutBtn.addEventListener('click', () => zoomAroundScreenPoint(1 / 1.2, viewWidth / 2, viewHeight / 2));
resetViewBtn.addEventListener('click', () => resetCamera(false));

unpinTileBtn.addEventListener('click', () => {
  pinnedCoords = null;
  renderTileInspector();
});

toggleTelemetryBtn.addEventListener('click', () => {
  const hidden = telemetryBodyEl.classList.toggle('hidden');
  toggleTelemetryBtn.textContent = hidden ? 'Show' : 'Hide';
});

window.addEventListener('keydown', (evt) => {
  const tag = evt.target?.tagName;
  if (tag === 'INPUT' || tag === 'SELECT' || tag === 'TEXTAREA') {
    return;
  }
  if (evt.code === 'Space') {
    spaceDown = true;
    if (evt.target === document.body || evt.target === canvas) {
      evt.preventDefault();
    }
  }
  keysPressed.add(evt.code);
  if (evt.code === 'Escape') {
    if (activeBrush !== '__inspect__') setActiveBrush('__inspect__');
    else {
      pinnedCoords = null;
      renderTileInspector();
    }
  } else if (evt.key === 'p' || evt.key === 'P') {
    setSimSpeed(simSpeed === 0 ? 1 : 0);
  } else if (evt.key === '1') setActiveLevel(1);
  else if (evt.key === '2') setActiveLevel(2);
  else if (evt.key === '3') setActiveLevel(3);
  else if (evt.key === '=' || evt.key === '+') zoomAroundScreenPoint(1.18, viewWidth / 2, viewHeight / 2);
  else if (evt.key === '-') zoomAroundScreenPoint(1 / 1.18, viewWidth / 2, viewHeight / 2);
});

window.addEventListener('keyup', (evt) => {
  if (evt.code === 'Space') {
    spaceDown = false;
  }
  keysPressed.delete(evt.code);
});

const resizeObserver = new ResizeObserver(() => resizeCanvas());
resizeObserver.observe(viewportStage);
resizeCanvas();

buildBrushToolbar();
setActiveBrush('__inspect__');
setActiveLevel(1);
setActiveLens('default');
setSimSpeed(0);

Promise.all([api('/api/scenarios'), api('/api/state')])
  .then(([scenData, stateData]) => {
    scenarioCatalog = scenData.scenarios || [];
    activeScenarioId = stateData.scenario || scenData.current || 'starter-valley';
    if (scenarioSelectEl) {
      scenarioSelectEl.innerHTML = scenarioCatalog
        .map((s) => `<option value="${s.id}">${s.name}</option>`)
        .join('');
      scenarioSelectEl.value = activeScenarioId;
    }
    if (seedInputEl) {
      seedInputEl.value = String(stateData.seed ?? 2026);
    }
    applyServerState(stateData);
    requestAnimationFrame(drawFrame);
    refreshDeterminismBadge(activeScenarioId, stateData.seed);
  })
  .catch((err) => {
    colonyNameEl.textContent = `Connection error: ${err.message}`;
  });
