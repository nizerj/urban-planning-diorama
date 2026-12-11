# Urban Planning Diorama

Deterministic clean-energy urban and colony logistics simulation built on Node 22 and Vanilla JS/HTML Canvas.

## Implemented Baseline (v0.1)

- **2D Tile-Grid Map Model (`src/grid.js`)**: Supports residential, commercial, and industrial zoning, roads, freight rail, solar arrays, wind turbines, hydro stations, grid batteries, and freight depots with serialization (`toJSON`/`fromJSON`).
- **Deterministic PRNG & Fixed-Timestep Loop (`src/prng.js`, `src/simulation.js`)**: Mulberry32 PRNG with explicit state capture and 1-hour fixed timesteps modeling diurnal solar curves, wind variability, battery charge/discharge buffering, goods production/warehouse balance, and population adjustment.
- **Interactive Chrome Canvas UI (`public/`)**: Node `http` server (`src/server.js`) serving a 2D Canvas map inspector, tile painter, tick stepper (`+1h`, `+6h`, `+24h`, Play/Pause), and live power/goods balance sheets.
- **Scenario Fixtures & Controls (`fixtures/`, `src/scenarios.js`)**: Includes `starter-valley.json`, `coastal-microgrid.json` (wind + battery heavy with small hydro), and `industrial-basin.json` (large industry with tight power reserves), paired with a scenario dropdown, seed input, and Reset control.
- **Telemetry Sparklines & Event Log (`src/simulation.js`, `public/`)**: Rolling 240-tick live SVG sparklines for supply vs demand (MW), battery state of charge (%), treasury, population, and happiness, plus a scrolling event log for brownouts, budget deficits, and zone growth.
- **Simulation & Replay API (`src/server.js`)**: REST endpoints for `GET /api/scenarios`, `POST /api/scenario`, `POST /api/build` (with tile validation and ledger-conserving build costs), `POST /api/step`, and `GET /api/replay-hash?ticks=N` (SHA-256 replay digest displayed in the UI Determinism badge), alongside existing `/api/state`, `/api/tick`, `/api/tile`, `/api/tiles`, and `/api/reset` routes.
- **Unit & Integration Tests (`test/`)**: Coverage for PRNG determinism, grid bounds/serialization, clean-grid fixture compliance, merit-order dispatch, 92% battery roundtrip efficiency, BFS road accessibility, scenario loading, 500-tick SHA-256 replay hash determinism, build endpoint validation, and post-build ledger conservation.

## Running Locally

Start the local web UI server:

```bash
npm start
# Open http://127.0.0.1:4101 in Chrome
```

Run the unit test suite:

```bash
npm test
```
