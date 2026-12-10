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

## Remaining 8+ Hour Roadmap (Hard Problem / C2)

The baseline implements aggregate tile sums. The full engineering target replaces aggregate balances with spatial network solvers:

1. **Multi-Commodity Supply-Chain & Road/Rail Max-Flow Solver**: Spatial pathfinding and capacity-constrained freight routing for 10,000+ autonomous agents and freight shipments across road and rail graphs.
2. **Nodal Power-Grid Dispatch**: Topological bus/branch power dispatch with transformer capacity limits, optimal battery charge/discharge scheduling, and tiered brownout priority across critical infrastructure.
3. **Commute-Time & Land-Value Zoning Growth Model**: Dynamic zone level transitions driven by multi-hop commute latency, depot access, and local grid reliability.
4. **100-Year Deterministic Replay Verification**: Zero-allocation fixed-point tick loop verified for byte-identical replay over 876,000 ticks (100 simulated years).

### Done When

- 10,000+ active agents and multi-commodity freight flows route over a 128x128 road/rail graph at <= 16 ms/tick on 4 CPU cores.
- Nodal power-grid dispatch enforces line capacity limits and brownout priority tiers across 24-hour battery schedules with zero unmodeled energy leaks.
- 100-year replay (`876,000` ticks) produces a byte-identical state hash across independent runs.
