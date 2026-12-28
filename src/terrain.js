// ===========================================================================
// ECLIPSE — procedural terrain pass
//
// Keeps the base world generator (world.js) untouched. After it finishes,
// this module reshapes the open land from the world seed, so every seed gets
// its own geography:
//
//   * RIVERS  — one large river and one stream per land realm. A river starts
//               on high ground and walks tile by tile down the elevation
//               field. It bends around towns, turns roads it crosses into
//               bridges, and ends when it reaches the sea.
//   * LAKES   — noise basins fill with water; their rims turn to sand (snow in
//               the frozen realm).
//   * RIDGES  — ridged noise lifts thin mountain ridges (rock tiles) out of
//               the land.
//   * GROVES  — extra clumps of trees / pines / dead trees / cacti, matched to
//               the realm.
//   * FLOWERS — small patches of mushrooms and grass tufts on meadow grass.
//
// The village, towns, dungeons, outpost, sanctum, buildings, plots, NPCs and
// their paths are protected and never overwritten.
// ===========================================================================
import { World } from './world.js';
import { TILE, WORLD_W, WORLD_H, REGION_W, REGION_H, T, BIOMES } from './data.js';
import { fbm, hash2, mulberry32 } from './utils.js';

const LAKE_LEVEL = 0.305;
const LAKE_BANK = 0.022;
const RIDGE_PEAK = 0.98;
const RIDGE_EDGE = 0.970;
const GROVE_LEVEL = 0.63;
const RIVER_REGIONS = 6; // realms 0..5 get water rivers; sky and void stay as they are

const isRoad = (t) => t === T.PATH || t === T.BRIDGE;
const isManMade = (t) => t === T.PATH || t === T.BRIDGE || t === T.WALL || t === T.PLANK
  || t === T.FLOOR || t === T.ALTAR;

function baseLandTile(region) {
  switch (region) {
    case 0: return T.GRASS;
    case 1: return T.DARKGRASS;
    case 2: return T.SAND;
    case 3: return T.SNOW;
    case 4: return T.SCORCHED;
    case 5: return T.DEADGRASS;
    case 6: return T.CLOUD;
    default: return T.VOIDSTONE;
  }
}

function bankTile(region) {
  switch (region) {
    case 1: return T.MOSS;
    case 3: return T.SNOW;
    case 4: return T.RUBBLE;
    case 5: return T.BONE;
    default: return T.SAND;
  }
}

// ---------- protected places ----------
function buildKeepMask(world) {
  const keep = new Uint8Array(WORLD_W * WORLD_H);
  const mark = (x0, y0, x1, y1, v = 1) => {
    x0 = Math.max(0, x0); y0 = Math.max(0, y0);
    x1 = Math.min(WORLD_W - 1, x1); y1 = Math.min(WORLD_H - 1, y1);
    for (let ty = y0; ty <= y1; ty++) {
      const row = ty * WORLD_W;
      for (let tx = x0; tx <= x1; tx++) {
        const i = row + tx;
        if (keep[i] < v) keep[i] = v;
      }
    }
  };
  const v = world.village;
  if (v) mark(v.x - 5, v.y - 5, v.x + v.w + 4, v.y + v.h + 4);
  for (const b of world.buildings || []) mark(b.x - 2, b.y - 2, b.x + b.w + 1, b.y + b.h + 1);
  for (const t of world.towns || []) mark(t.x - 4, t.y - 4, t.x + t.w + 3, t.y + t.h + 3);
  for (const p of world.plots || []) mark(p.x - 2, p.y - 2, p.x + p.w + 1, p.y + p.h + 1);
  for (const d of world.dungeons || []) mark(d.x - 3, d.y - 3, d.x + d.w + 2, d.y + d.h + 2);
  if (world.sanctum) mark(world.sanctum.x - 3, world.sanctum.y - 3, world.sanctum.x + world.sanctum.w + 2, world.sanctum.y + world.sanctum.h + 2);
  if (world.outpost) mark(world.outpost.x - 3, world.outpost.y - 3, world.outpost.x + world.outpost.w + 2, world.outpost.y + world.outpost.h + 2);
  for (const n of world.npcs || []) {
    const tx = Math.floor(n.x / TILE), ty = Math.floor(n.y / TILE);
    mark(tx - 2, ty - 2, tx + 2, ty + 2);
  }
  return keep;
}

// ---------- rivers ----------
function carveRivers(world, keep, stats) {
  const s = world.seed >>> 0;
  const rng = mulberry32((s ^ 0x9e3779b9) >>> 0);
  const tiles = world.tiles;
  const elev = (tx, ty) => fbm(tx * 0.04 + 501, ty * 0.04 + 77, s + 1001, 3);
  // stamp each river's course (with a 2-tile margin) so it can never curl back on itself
  const used = new Uint16Array(WORLD_W * WORLD_H);
  let stampId = 0;
  const markUsed = (tx, ty, id) => {
    for (let dy = -2; dy <= 2; dy++) {
      const by = ty + dy;
      if (by < 0 || by >= WORLD_H) continue;
      for (let dx = -2; dx <= 2; dx++) {
        const bx = tx + dx;
        if (bx < 0 || bx >= WORLD_W) continue;
        used[by * WORLD_W + bx] = id;
      }
    }
  };

  for (let region = 0; region < RIVER_REGIONS; region++) {
    const rx = (region % 4) * REGION_W;
    const ry = Math.floor(region / 4) * REGION_H;
    const base = baseLandTile(region);
    const bank = bankTile(region);

    for (let k = 0; k < 2; k++) {
      const long = k === 0;
      const maxSteps = long ? 420 : 200;
      const width = long ? 2 : 1;

      // --- pick a source on land, preferring higher ground ---
      let sx = -1, sy = -1, bestE = -1;
      for (let t = 0; t < 40; t++) {
        const tx = rx + 26 + Math.floor(rng() * (REGION_W - 52));
        const ty = ry + 26 + Math.floor(rng() * (REGION_H - 52));
        if (!world.inBounds(tx, ty)) continue;
        const i = ty * WORLD_W + tx;
        if (keep[i]) continue;
        const tt = tiles[i];
        if (tt !== base && tt !== T.MOSS && tt !== T.GRASS) continue;
        const e = elev(tx, ty);
        if (e > bestE) { bestE = e; sx = tx; sy = ty; }
      }
      if (sx < 0) continue;

      // --- walk downhill, bending with the meander noise ---
      let x = sx + 0.5, y = sy + 0.5;
      let ang = rng() * Math.PI * 2;
      const line = [];
      stampId++;
      for (let step = 0; step < maxSteps; step++) {
        const tx = Math.floor(x), ty = Math.floor(y);
        if (tx < rx + 2 || ty < ry + 2 || tx >= rx + REGION_W - 2 || ty >= ry + REGION_H - 2) break;
        const i = ty * WORLD_W + tx;
        const t = tiles[i];
        if (t === T.WATER || t === T.CHASM || t === T.LAVA) break; // reached the sea / a chasm / lava
        if (isManMade(t)) {
          if (t === T.PATH) line.push([tx, ty, true]);
          else break; // wall / floor / altar: the river stops here
        } else if (keep[i]) {
          break; // village, town, dungeon, outpost, sanctum, building, plot, NPC
        } else {
          line.push([tx, ty, false]);
        }
        markUsed(tx, ty, stampId);

        // choose the next heading: lowest ground a few tiles ahead,
        // with a turn cost and a strong penalty for running back on itself
        let bestA = ang, bestScore = 1e9;
        const stepLen = width > 1 ? 1.35 : 1.75;
        const look = 5;
        for (const da of [-0.5, -0.25, 0, 0.25, 0.5]) {
          const a = ang + da;
          const nx = x + Math.cos(a) * look;
          const ny = y + Math.sin(a) * look;
          const ntx = Math.floor(nx), nty = Math.floor(ny);
          let score = elev(ntx, nty) + Math.abs(da) * 0.03;
          // keep away from the realm edges so rivers stay inside their realm
          const m = 24;
          const lx = nx - rx, ly = ny - ry;
          if (lx < m) score += (m - lx) * 0.02;
          if (ly < m) score += (m - ly) * 0.02;
          if (lx > REGION_W - m) score += (lx - (REGION_W - m)) * 0.02;
          if (ly > REGION_H - m) score += (ly - (REGION_H - m)) * 0.02;
          // no tight loops: count the lookahead tiles that sit on or beside the course
          let near = 0;
          for (let d = 1; d <= look; d++) {
            const qx = Math.floor(x + Math.cos(a) * d), qy = Math.floor(y + Math.sin(a) * d);
            if (world.inBounds(qx, qy) && used[qy * WORLD_W + qx] === stampId) near++;
          }
          score += near * 0.09;
          // small wobble so two seeds never draw the same line
          score += (hash2(ntx, nty, s + 31 + step * 7 + region * 101) - 0.5) * 0.012;
          if (world.inBounds(ntx, nty) && keep[nty * WORLD_W + ntx]) score += 0.25;
          if (score < bestScore) { bestScore = score; bestA = a; }
        }
        ang = bestA + (fbm(step * 0.06, k * 7.7 + region * 3.3, s + 333, 2) - 0.5) * 0.22;
        x += Math.cos(ang) * stepLen;
        y += Math.sin(ang) * stepLen;
      }
      if (line.length < 12) continue;

      // --- carve the river bed and its banks ---
      const fresh = [];
      for (let idx = 0; idx < line.length; idx++) {
        const [tx, ty, isBridge] = line[idx];
        const i = ty * WORLD_W + tx;
        if (isBridge) continue; // roads are handled after the bed is carved
        tiles[i] = T.WATER;
        fresh.push([tx, ty]);
        if (width > 1) {
          // widen the bed sideways
          const prev = line[Math.max(0, idx - 1)];
          const next = line[Math.min(line.length - 1, idx + 1)];
          const dx = next[0] - prev[0], dy = next[1] - prev[1];
          const d = Math.hypot(dx, dy) || 1;
          const px = Math.round(-dy / d), py = Math.round(dx / d);
          const wx = tx + px, wy = ty + py;
          if (world.inBounds(wx, wy)) {
            const wi = wy * WORLD_W + wx;
            const wt = tiles[wi];
            if (!keep[wi] && !isRoad(wt) && !isManMade(wt) && wt !== T.WATER) {
              tiles[wi] = T.WATER;
              fresh.push([wx, wy]);
            }
          }
        }
      }
      // roads the river crossed become bridges, but only where water really
      // flows under the road tile (at least two of its sides are water)
      for (const [tx, ty, isBridge] of line) {
        if (!isBridge) continue;
        let sides = 0;
        for (const [dx, dy] of [[1, 0], [-1, 0], [0, 1], [0, -1]]) {
          const nx = tx + dx, ny = ty + dy;
          if (world.inBounds(nx, ny) && tiles[ny * WORLD_W + nx] === T.WATER) sides++;
        }
        if (sides >= 2) { tiles[ty * WORLD_W + tx] = T.BRIDGE; stats.bridges++; }
      }
      // banks: sand / moss / snow / bone around the new water
      const bankSet = [];
      for (const [tx, ty] of fresh) {
        for (let dy = -1; dy <= 1; dy++) {
          for (let dx = -1; dx <= 1; dx++) {
            if (!dx && !dy) continue;
            const bx = tx + dx, by = ty + dy;
            if (!world.inBounds(bx, by)) continue;
            const bi = by * WORLD_W + bx;
            if (keep[bi] || tiles[bi] === T.WATER || isManMade(tiles[bi])) continue;
            if (world.regionAt(bx, by) !== region) continue;
            bankSet.push([bx, by]);
          }
        }
      }
      for (const [bx, by] of bankSet) {
        const bi = by * WORLD_W + bx;
        if (tiles[bi] !== T.WATER && !isManMade(tiles[bi]) && !keep[bi]) tiles[bi] = bank;
      }
      stats.rivers++;
      stats.riverTiles += line.length;
    }
  }
}

// ---------- lakes, ridges, groves, flowers ----------
function paintLand(world, keep, stats) {
  const s = world.seed >>> 0;
  const tiles = world.tiles;
  for (let ty = 2; ty < WORLD_H - 2; ty++) {
    for (let tx = 2; tx < WORLD_W - 2; tx++) {
      const i = ty * WORLD_W + tx;
      if (keep[i]) continue;
      const t = tiles[i];
      if (t === T.WATER || t === T.CHASM || t === T.LAVA || isManMade(t)) continue;
      const region = world.regionAt(tx, ty);
      if (region >= RIVER_REGIONS) continue; // sky islands and void keep their base terrain

      // realm ocean gaps are already water; do not touch tiles near them
      const lx = tx % REGION_W, ly = ty % REGION_H;
      if (lx < 15 || lx >= REGION_W - 15 || ly < 15 || ly >= REGION_H - 15) continue;

      const base = baseLandTile(region);
      const onBase = t === base || t === T.MOSS || t === T.GRASS;

      if (onBase) {
        // --- lakes ---
        const lake = fbm(tx * 0.032 + 211, ty * 0.032 + 97, s + 4242, 3);
        if (lake < LAKE_LEVEL) {
          tiles[i] = T.WATER;
          stats.lakeTiles++;
          continue;
        }
        if (lake < LAKE_LEVEL + LAKE_BANK) {
          tiles[i] = bankTile(region);
          stats.lakeTiles++;
          continue;
        }
      }

      if (!onBase) continue;

      // --- mountain ridges ---
      const ridge = fbm(tx * 0.05 + 310, ty * 0.05 + 120, s + 8181, 4);
      const r = 1 - Math.abs(ridge - 0.5) * 2;
      if (r > RIDGE_PEAK || (r > RIDGE_EDGE && hash2(tx, ty, s + 43) > 0.62)) {
        tiles[i] = T.ROCK;
        stats.ridgeTiles++;
        continue;
      }

      // --- forest groves ---
      const grove = fbm(tx * 0.085 + 31, ty * 0.085 + 63, s + 6161, 3);
      if (grove > GROVE_LEVEL && hash2(tx, ty, s + 17) > 0.3) {
        let tree = 0;
        if (region === 0 || region === 1) tree = T.TREE;
        else if (region === 2 && grove > GROVE_LEVEL + 0.05 && hash2(tx, ty, s + 23) > 0.55) tree = T.CACTUS;
        else if (region === 3) tree = T.PINE;
        else if (region === 4 && hash2(tx, ty, s + 29) > 0.86) tree = T.DEADTREE;
        else if (region === 5 && hash2(tx, ty, s + 37) > 0.45) tree = T.DEADTREE;
        if (tree) {
          tiles[i] = tree;
          stats.groves++;
          continue;
        }
      }

      // --- meadow flowers and grass tufts ---
      if (t === T.GRASS && region === 0) {
        const meadow = fbm(tx * 0.16 + 5, ty * 0.16 + 9, s + 7171, 2);
        if (meadow > 0.62 && hash2(tx, ty, s + 101) > 0.905) tiles[i] = T.MUSHROOM;
      }
    }
  }
}

function applyProceduralTerrain(world) {
  const keep = buildKeepMask(world);
  const stats = { rivers: 0, riverTiles: 0, bridges: 0, lakeTiles: 0, ridgeTiles: 0, groves: 0 };
  carveRivers(world, keep, stats);
  paintLand(world, keep, stats);
  world.terrainStats = stats;
}

// Wrap World.generate so the pass runs right after the base world and its
// structures are built. The base generator in world.js is not changed.
if (!World.prototype.__proceduralTerrain) {
  const baseGenerate = World.prototype.generate;
  World.prototype.generate = function generateWithProceduralTerrain() {
    const r = baseGenerate.apply(this, arguments);
    try {
      applyProceduralTerrain(this);
    } catch (err) {
      // never block a new game: keep the base terrain if the pass fails
      if (typeof console !== 'undefined') console.warn('procedural terrain pass failed', err);
    }
    return r;
  };
  World.prototype.__proceduralTerrain = true;
}

if (typeof window !== 'undefined') {
  window.ECLIPSE_TERRAIN = { applyProceduralTerrain };
}

export { applyProceduralTerrain, carveRivers, paintLand, buildKeepMask };
