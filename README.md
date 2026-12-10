# Civic Grid Colony

Deterministic clean-energy urban and colony logistics simulation built on Node 22 and Vanilla JS/HTML Canvas.

## Implemented Baseline (v0.1)

- **2D Tile-Grid Map Model (`src/grid.js`)**: Supports residential, commercial, and industrial zoning, roads, freight rail, solar arrays, wind turbines, hydro stations, grid batteries, and freight depots with serialization (`toJSON`/`fromJSON`).
- **Deterministic PRNG & Fixed-Timestep Loop (`src/prng.js`, `src/simulation.js`)**: Mulberry32 PRNG with explicit state capture and 1-hour fixed timesteps modeling diurnal solar curves, wind variability, battery charge/discharge buffering, goods production/warehouse balance, and population adjustment.
- **Interactive Chrome Canvas UI (`public/`)**: Node `http` server (`src/server.js`) serving a 2D Canvas map inspector, tile painter, tick stepper (`+1h`, `+6h`, `+24h`, Play/Pause), and live power/goods balance sheets.
- **Starter Map Fixture (`fixtures/starter-valley.json`)**: Pre-configured 16x12 colony ("Solstice Valley Starter") with clean generation, storage, rail/road corridors, and zoned districts.
- **Unit Tests (`test/`)**: Coverage for PRNG determinism, grid bounds/serialization, clean-grid fixture compliance, battery buffering, and replay consistency.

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
