# hazard-router

Hazard-aware, sector-based evacuation routing for earthquake scenarios.
Plain JavaScript (ES modules), Node 18+, no dependencies.

```
npm run demo     # plan school -> hospital for low / medium / high, writes out/routes.svg
npm test         # 10 tests
```

## How it works

1. **Sectors** (`src/hazard.js`): polygons carrying hazard exposure `H` and blockage probability `B`, with an optional buffer. Roads that are lines (embankment road, main road) are overrides. Unmapped ground gets a cautious default (H 0.3, B 0.15).
2. **Edges** (`src/graph.js`): each lane piece is sampled about every 2 m; each sample takes the worst `H` and `B` of the sectors covering it. Narrow alleys get extra `B`.
3. **Cost** (`src/cost.js`): per sample, `cost = t * (1 + lambda * H'^p) / (1 - B')`, where `H'` and `B'` are scaled by the earthquake scenario. `H' >= blockH` makes the stretch impassable.
4. **Scenarios** (`SCENARIOS`): low, medium, high change the scaling, `lambda`, `p` and the block threshold. One hazard map serves all magnitudes.
5. **Profiles** (`PROFILES`): pedestrian, or ambulance (fast, no alleys).
6. **Routing** (`src/router.js`): Dijkstra to one target or the cheapest of several (assembly points). `summarize` re-scores any path under any scenario.

## Using your own data

`src/geojson.js` loads sectors (Polygon, with `type` 1, 2, 5, 6 or 7), lanes (LineString, `alley`, `tags`, `name`) and optional road overrides from GeoJSON in lon/lat:

```js
import { siteFromGeoJSON, planRoute, SCENARIOS } from './src/index.js';

const origin = { lon: 120.98, lat: 14.65 };       // any point near the site
const { graph } = siteFromGeoJSON({ sectors, lanes, overrides }, origin);
const from = graph.nearestNode({ x: 0, y: 0 });  // local metres from origin
const route = planRoute(graph, from, 'some-node-id', SCENARIOS.high);
```

## Caveats

- `H` and `B` values in `SECTOR_TYPES` are visual-screening guesses. Replace them with HazardHunterPH / PHIVOLCS GeoRisk layers and your barangay evacuation plan.
- `src/sampleSite.js` traces the lanes by eye from one screenshot. Dashed lanes are assumed. Do not rely on its results for real evacuation planning.
- This is a planning aid, not an engineering assessment.
