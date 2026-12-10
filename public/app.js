const canvas = document.getElementById('gridCanvas');
const ctx = canvas.getContext('2d');

const brushTypeEl = document.getElementById('brushType');
const brushLevelEl = document.getElementById('brushLevel');
const hoverInfoEl = document.getElementById('hoverInfo');
const colonyNameEl = document.getElementById('colonyName');
const legendEl = document.getElementById('legend');
const clockStatsEl = document.getElementById('clockStats');
const powerStatsEl = document.getElementById('powerStats');
const goodsStatsEl = document.getElementById('goodsStats');
const tileInspectorEl = document.getElementById('tileInspector');
const playBtn = document.getElementById('playBtn');

let state = null;
let selectedCoords = null;
let playTimer = null;

async function api(path, method = 'GET', body = null) {
  const res = await fetch(path, {
    method,
    headers: body ? { 'Content-Type': 'application/json' } : undefined,
    body: body ? JSON.stringify(body) : undefined,
  });
  return res.json();
}

function statRows(el, rows) {
  el.innerHTML = rows
    .map(
      ([label, value]) =>
        `<div class="stat-label">${label}</div><div class="stat-val">${value}</div>`
    )
    .join('');
}

function populatePalette(tileDefs) {
  if (brushTypeEl.options.length > 0) return;
  const inspectOpt = document.createElement('option');
  inspectOpt.value = '__inspect__';
  inspectOpt.textContent = 'Inspect Only';
  brushTypeEl.appendChild(inspectOpt);

  for (const [key, def] of Object.entries(tileDefs)) {
    const opt = document.createElement('option');
    opt.value = key;
    opt.textContent = def.label;
    brushTypeEl.appendChild(opt);
  }

  legendEl.innerHTML = Object.values(tileDefs)
    .map(
      (def) =>
        `<span class="legend-item"><span class="swatch" style="background:${def.color}"></span>${def.label}</span>`
    )
    .join('');
}

function renderGrid() {
  if (!state) return;
  const { width, height } = state.grid;
  const cellW = canvas.width / width;
  const cellH = canvas.height / height;
  ctx.clearRect(0, 0, canvas.width, canvas.height);

  for (const tile of state.tiles) {
    const def = state.tileDefs[tile.type];
    const px = tile.x * cellW;
    const py = tile.y * cellH;
    ctx.fillStyle = def.color;
    ctx.fillRect(px + 1, py + 1, cellW - 2, cellH - 2);

    if (tile.type !== 'empty') {
      ctx.fillStyle = 'rgba(255,255,255,0.88)';
      ctx.font = '10px monospace';
      ctx.fillText(`${tile.type.slice(0, 3).toUpperCase()} L${tile.level}`, px + 4, py + 14);
    }

    if (!tile.powered || !tile.supplied) {
      ctx.strokeStyle = !tile.powered ? '#ef4444' : '#f97316';
      ctx.lineWidth = 2;
      ctx.strokeRect(px + 3, py + 3, cellW - 6, cellH - 6);
    }

    if (selectedCoords && selectedCoords.x === tile.x && selectedCoords.y === tile.y) {
      ctx.strokeStyle = '#ffffff';
      ctx.lineWidth = 2.5;
      ctx.strokeRect(px + 2, py + 2, cellW - 4, cellH - 4);
    }
  }
}

function renderInspector() {
  if (!state || !selectedCoords) {
    tileInspectorEl.textContent = 'None selected';
    return;
  }
  const tile = state.tiles.find((t) => t.x === selectedCoords.x && t.y === selectedCoords.y);
  if (!tile) return;
  const def = state.tileDefs[tile.type];
  tileInspectorEl.innerHTML = `
    <div><strong>${def.label}</strong> (${tile.x}, ${tile.y})</div>
    <div>Level: ${tile.level}</div>
    <div>Base Power: ${(def.powerMw * tile.level).toFixed(2)} MW</div>
    <div>Goods Delta: ${(def.goodsDelta * tile.level).toFixed(1)} / tick</div>
    <div>Powered: ${tile.powered ? 'Yes' : 'Shortfall'} | Supplied: ${tile.supplied ? 'Yes' : 'Shortfall'}</div>
  `;
}

function renderAll() {
  if (!state) return;
  populatePalette(state.tileDefs);
  const s = state.summary;
  const m = s.metrics;

  colonyNameEl.textContent = `${state.grid.name} (${state.grid.width}x${state.grid.height}) | Seed ${state.seed}`;
  statRows(clockStatsEl, [
    ['Day / Hour', `Day ${s.day}, ${String(s.hour).padStart(2, '0')}:00`],
    ['Tick', `${s.tick}`],
    ['Population', `${s.population} / ${s.housingCapacity}`],
    ['Jobs (Ratio)', `${s.jobsCapacity} (${Math.round(m.employmentRatio * 100)}%)`],
  ]);

  statRows(powerStatsEl, [
    ['Solar / Wind', `${Math.round(m.solarFactor * 100)}% / ${Math.round(m.windFactor * 100)}%`],
    ['Generation', `${m.generationMw.toFixed(1)} MW`],
    ['Demand', `${m.demandMw.toFixed(1)} MW`],
    ['Battery', `${s.batteryStoredMwh.toFixed(1)} / ${s.batteryCapacityMwh} MWh`],
    ['Battery Delta', `${m.batteryDeltaMwh >= 0 ? '+' : ''}${m.batteryDeltaMwh.toFixed(1)} MWh`],
    ['Shortfall', `${m.powerShortfallMw.toFixed(2)} MW`],
  ]);

  statRows(goodsStatsEl, [
    ['Produced', `${m.goodsProduced.toFixed(1)}`],
    ['Consumed', `${m.goodsConsumed.toFixed(1)}`],
    ['Warehouse', `${s.warehouseStoredGoods.toFixed(1)} / ${s.goodsCapacity}`],
    ['Shortfall', `${m.goodsShortfall.toFixed(2)}`],
  ]);

  renderGrid();
  renderInspector();
}

function canvasToCell(evt) {
  const rect = canvas.getBoundingClientRect();
  const scaleX = canvas.width / rect.width;
  const scaleY = canvas.height / rect.height;
  const x = Math.floor(((evt.clientX - rect.left) * scaleX) / (canvas.width / state.grid.width));
  const y = Math.floor(((evt.clientY - rect.top) * scaleY) / (canvas.height / state.grid.height));
  return { x, y };
}

canvas.addEventListener('mousemove', (evt) => {
  if (!state) return;
  const { x, y } = canvasToCell(evt);
  const tile = state.tiles.find((t) => t.x === x && t.y === y);
  if (tile) {
    hoverInfoEl.textContent = `(${x}, ${y}) ${state.tileDefs[tile.type].label} Lv${tile.level}`;
  }
});

canvas.addEventListener('click', async (evt) => {
  if (!state) return;
  const { x, y } = canvasToCell(evt);
  selectedCoords = { x, y };
  const brush = brushTypeEl.value;
  if (brush && brush !== '__inspect__') {
    state = await api('/api/tile', 'POST', {
      x,
      y,
      type: brush,
      level: Number(brushLevelEl.value),
    });
  }
  renderAll();
});

document.getElementById('step1Btn').addEventListener('click', async () => {
  state = await api('/api/tick', 'POST', { steps: 1 });
  renderAll();
});

document.getElementById('step6Btn').addEventListener('click', async () => {
  state = await api('/api/tick', 'POST', { steps: 6 });
  renderAll();
});

document.getElementById('step24Btn').addEventListener('click', async () => {
  state = await api('/api/tick', 'POST', { steps: 24 });
  renderAll();
});

document.getElementById('resetBtn').addEventListener('click', async () => {
  state = await api('/api/reset', 'POST', {});
  renderAll();
});

playBtn.addEventListener('click', () => {
  if (playTimer) {
    clearInterval(playTimer);
    playTimer = null;
    playBtn.textContent = 'Play';
    return;
  }
  playBtn.textContent = 'Pause';
  playTimer = setInterval(async () => {
    state = await api('/api/tick', 'POST', { steps: 1 });
    renderAll();
  }, 600);
});

api('/api/state').then((data) => {
  state = data;
  renderAll();
});
