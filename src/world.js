import {
  TILE, WORLD_W, WORLD_H, REGION_W, REGION_H, T, TILEDEF, BIOMES,
} from './data.js';
import { mulberry32, fbm, hash2, clamp, randInt, rand, pick } from './utils.js';
import { TOWNS } from './d_towns.js';
import { placeWorldBuildings } from './world_buildings.js';

const VILLAGE = { x: 17, y: 24, w: 17, h: 14 };

export class World {
  constructor(seed = 1) {
    this.seed = (seed >>> 0) || 1;
    this.rng = mulberry32(this.seed);
    this.tiles = new Uint8Array(WORLD_W * WORLD_H);
    this.village = { ...VILLAGE, cx: (VILLAGE.x + VILLAGE.w / 2) * TILE, cy: (VILLAGE.y + VILLAGE.h / 2) * TILE };
    this.buildings = [];
    this.outpost = null;
    this.dungeons = [];
    this.npcs = [];
    this.towns = [];
    this.plots = [];
    this.sanctum = null;
    this.bossSpawns = new Map();
    this.generate();
  }

  idx(tx, ty) { return ty * WORLD_W + tx; }
  inBounds(tx, ty) { return tx >= 0 && ty >= 0 && tx < WORLD_W && ty < WORLD_H; }

  tileAt(tx, ty) {
    if (!this.inBounds(tx, ty)) return T.CHASM;
    return this.tiles[this.idx(tx, ty)];
  }
  setTile(tx, ty, t) {
    if (this.inBounds(tx, ty)) this.tiles[this.idx(tx, ty)] = t;
  }
  regionAt(tx, ty) {
    const col = clamp(Math.floor(tx / REGION_W), 0, 3);
    const row = clamp(Math.floor(ty / REGION_H), 0, 1);
    return row * 4 + col;
  }
  biomeAtTile(tx, ty) { return BIOMES[this.regionAt(tx, ty)]; }
  biomeAtPx(x, y) { return this.biomeAtTile(Math.floor(x / TILE), Math.floor(y / TILE)); }

  tileAtPx(x, y) { return this.tileAt(Math.floor(x / TILE), Math.floor(y / TILE)); }

  solidTile(tx, ty) {
    const d = TILEDEF[this.tileAt(tx, ty)];
    return d && d.solid;
  }
  isSolidPx(x, y) { return this.solidTile(Math.floor(x / TILE), Math.floor(y / TILE)); }

  // ---------- generation ----------
  generate() {
    const s = this.seed;
    for (let ty = 0; ty < WORLD_H; ty++) {
      for (let tx = 0; tx < WORLD_W; tx++) {
        const region = this.regionAt(tx, ty);
        // wide ocean channels between regions: reserved empty space for future maps
        const lx = tx % REGION_W, ly = ty % REGION_H;
        const GAP = 14;
        if (lx < GAP || lx >= REGION_W - GAP || ly < GAP || ly >= REGION_H - GAP) {
          this.tiles[this.idx(tx, ty)] = T.WATER;
          continue;
        }
        const n = fbm(tx * 0.055, ty * 0.055, s, 3);
        const n2 = fbm(tx * 0.16 + 40, ty * 0.16 + 40, s + 77, 2);
        let t = T.GRASS;
        switch (region) {
          case 0:
            t = T.GRASS;
            if (n < 0.34) t = T.WATER;
            else if (n < 0.385) t = T.MOSS;
            else if (n2 > 0.73) t = T.TREE;
            else if (n2 < 0.24) t = T.MOSS;
            break;
          case 1:
            t = T.DARKGRASS;
            if (n < 0.30) t = T.WATER;
            else if (n < 0.345) t = T.MOSS;
            else if (n2 > 0.56) t = T.TREE;
            else if (n2 > 0.50 && n2 < 0.53) t = T.MUSHROOM;
            else if (n2 < 0.18) t = T.DEADTREE;
            break;
          case 2:
            t = T.SAND;
            if (n < 0.16) t = T.WATER;
            else if (n2 > 0.74) t = T.ROCK;
            else if (n2 > 0.60 && n2 < 0.625) t = T.CACTUS;
            else if (n2 > 0.50 && n2 < 0.525) t = T.RUBBLE;
            break;
          case 3:
            t = T.SNOW;
            if (n < 0.33) t = T.ICE;
            else if (n2 > 0.70) t = T.ROCK;
            else if (n2 > 0.545 && n2 < 0.575) t = T.PINE;
            break;
          case 4:
            t = T.SCORCHED;
            if (n < 0.27) t = T.LAVA;
            else if (n < 0.315) t = T.EMBER;
            else if (n2 > 0.72) t = T.OBSIDIAN;
            break;
          case 5:
            t = T.DEADGRASS;
            if (n2 > 0.60 && n2 < 0.64) t = T.BONE;
            else if (n2 > 0.75) t = T.ROCK;
            else if (n2 > 0.50 && n2 < 0.525) t = T.DEADTREE;
            break;
          case 6:
            t = T.CLOUD;
            if (n < 0.34) t = T.CHASM;
            else if (n < 0.38) t = T.CLOUD;
            else if (n2 > 0.775) t = T.CRYSTAL;
            break;
          case 7:
            t = T.VOIDSTONE;
            if (n < 0.30) t = T.CHASM;
            else if (n < 0.34) t = T.VOIDGLASS;
            else if (n2 > 0.745) t = T.CRYSTAL;
            break;
        }
        // ---- forests: dense wooded belts threaded by trails/clearings ----
        if (t === T.GRASS || t === T.DARKGRASS || t === T.MOSS) {
          const forest = fbm(tx * 0.075 + 7, ty * 0.075 + 31, s + 913, 3);
          const trail = fbm(tx * 0.045 + 50, ty * 0.045 + 70, s + 77, 2);
          if (forest > 0.66 && trail < 0.66) t = T.TREE;
          else if (forest > 0.60 && hash2(tx, ty, s + 5) > 0.55) t = T.TREE;
        }
        this.tiles[this.idx(tx, ty)] = t;
      }
    }

    // world border
    for (let ty = 0; ty < WORLD_H; ty++) {
      for (let tx = 0; tx < WORLD_W; tx++) {
        if (tx < 2 || ty < 2 || tx >= WORLD_W - 2 || ty >= WORLD_H - 2) this.setTile(tx, ty, T.CHASM);
      }
    }

    this.buildVillage();
    this.buildDungeons();
    this.buildOutpost();
    this.buildSanctum();
    this.placeNpcs();
    this.buildTowns();
    this.worldBuildings = [];
    placeWorldBuildings(this);
  }

  buildVillage() {
    const v = this.village;
    // clear a broad safe clearing and lay it to grass
    for (let ty = v.y - 4; ty < v.y + v.h + 4; ty++) {
      for (let tx = v.x - 4; tx < v.x + v.w + 4; tx++) {
        const t = this.tileAt(tx, ty);
        if (t === T.TREE || t === T.ROCK || t === T.WATER || t === T.MOSS || t === T.PINE) {
          this.setTile(tx, ty, T.GRASS);
        }
      }
    }
    for (let ty = v.y; ty < v.y + v.h; ty++) {
      for (let tx = v.x; tx < v.x + v.w; tx++) this.setTile(tx, ty, T.GRASS);
    }
    // plaza and crossroads
    for (let ty = v.y + 6; ty <= v.y + 8; ty++) {
      for (let tx = v.x + 5; tx <= v.x + 11; tx++) this.setTile(tx, ty, T.PATH);
    }
    for (let ty = v.y; ty < v.y + v.h; ty++) {
      for (let tx = v.x + 7; tx <= v.x + 8; tx++) this.setTile(tx, ty, T.PATH);
    }
    for (let tx = v.x; tx < v.x + v.w; tx++) {
      for (let ty = v.y + 7; ty <= v.y + 8; ty++) this.setTile(tx, ty, T.PATH);
    }

    this.addBuilding('The Gilded Lantern (Inn)', v.x + 1, v.y + 2, 6, 5, 's');
    this.addBuilding('Ember & Anvil (Smithy)', v.x + 11, v.y + 1, 5, 5, 's');
    this.addBuilding('The Copper Purse (Shop)', v.x + 1, v.y + 10, 5, 4, 'n');
    this.addBuilding('Chapel of Dawn', v.x + 11, v.y + 10, 5, 4, 'n');

    // village well and shrine stone
    this.setTile(v.x + 5, v.y + 9, T.ALTAR);
    this.setTile(v.x + 12, v.y + 6, T.ALTAR);

    // flowers and grass tufts
    for (let i = 0; i < 60; i++) {
      const tx = v.x + randInt(this.rng, 0, v.w - 1);
      const ty = v.y + randInt(this.rng, 0, v.h - 1);
      if (this.tileAt(tx, ty) === T.GRASS) this.setTile(tx, ty, T.MUSHROOM);
    }
  }

  addBuilding(name, x, y, w, h, doorSide = 's') {
    for (let ty = y; ty < y + h; ty++) {
      for (let tx = x; tx < x + w; tx++) {
        const edge = tx === x || ty === y || tx === x + w - 1 || ty === y + h - 1;
        this.setTile(tx, ty, edge ? T.WALL : T.PLANK);
      }
    }
    let door;
    if (doorSide === 's') door = { x: x + Math.floor(w / 2), y: y + h - 1 };
    else if (doorSide === 'n') door = { x: x + Math.floor(w / 2), y };
    else if (doorSide === 'e') door = { x: x + w - 1, y: y + Math.floor(h / 2) };
    else door = { x, y: y + Math.floor(h / 2) };
    this.setTile(door.x, door.y, T.PATH);
    this.setTile(door.x, door.y + 1, T.PATH);
    this.buildings.push({ name, x, y, w, h, door });
    return door;
  }

  // ---------- towns ----------
  // One town per realm. Each gets a cleared footprint, a crossroads, its shops,
  // its NPCs and empty plots the player can buy and build on.
  buildTowns() {
    for (const town of TOWNS) {
      const spot = this.findTownSpot(town);
      if (!spot) continue;
      const ox = spot.x, oy = spot.y;
      const w = town.w, h = town.h;

      // flatten the footprint to grass, keep open water and lava out of it
      for (let dy = -2; dy <= h + 2; dy++) {
        for (let dx = -2; dx <= w + 2; dx++) {
          const tx = ox + dx, ty = oy + dy;
          if (!this.inBounds(tx, ty)) continue;
          const t = this.tileAt(tx, ty);
          if (t === T.WATER || t === T.LAVA || t === T.CHASM) continue;
          this.setTile(tx, ty, T.GRASS);
        }
      }
      // crossroads
      for (let dx = 0; dx < w; dx++) {
        this.setTile(ox + dx, oy + 10, T.PATH);
        this.setTile(ox + dx, oy + 11, T.PATH);
      }
      for (let dy = 0; dy < h; dy++) {
        this.setTile(ox + 10, oy + dy, T.PATH);
        this.setTile(ox + 11, oy + dy, T.PATH);
      }
      // a road out of town, south
      for (let dy = h; dy < h + 8; dy++) {
        this.setTile(ox + 10, oy + dy, T.PATH);
        this.setTile(ox + 11, oy + dy, T.PATH);
      }

      for (const b of town.buildings) {
        this.addBuilding(b.name, ox + b.x, oy + b.y, b.w, b.h, b.door);
      }

      for (const p of town.plots) {
        for (let dy = 0; dy < p.h; dy++) {
          for (let dx = 0; dx < p.w; dx++) this.setTile(ox + p.x + dx, oy + p.y + dy, T.PATH);
        }
        this.plots.push({
          id: p.id, name: p.name, price: p.price, w: p.w, h: p.h,
          x: ox + p.x, y: oy + p.y, town: town.id, townName: town.name, owned: false,
        });
      }

      for (const n of town.npcs) {
        this.npcs.push({
          ...n, town: town.id,
          x: (ox + n.x) * TILE, y: (oy + n.y) * TILE,
        });
      }

      this.towns.push({ id: town.id, name: town.name, desc: town.desc, x: ox, y: oy, w, h });
    }
  }

  findTownSpot(town) {
    const biome = BIOMES[town.region];
    const rx = biome.col * REGION_W, ry = biome.row * REGION_H;
    const w = town.w, h = town.h;
    let best = null, bestScore = -1e9;
    for (let ty = ry + 16; ty <= ry + REGION_H - 16 - h; ty += 3) {
      for (let tx = rx + 16; tx <= rx + REGION_W - 16 - w; tx += 3) {
        let solid = 0, water = 0;
        for (let dy = -1; dy <= h; dy += 2) {
          for (let dx = -1; dx <= w; dx += 2) {
            const t = this.tileAt(tx + dx, ty + dy);
            if (t === T.WATER || t === T.LAVA || t === T.CHASM) water++;
            else if (this.solidTile(tx + dx, ty + dy)) solid++;
          }
        }
        let clash = 0;
        for (const d of this.dungeons) {
          const gx = Math.max(d.x - (tx + w), tx - (d.x + d.w), 0);
          const gy = Math.max(d.y - (ty + h), ty - (d.y + d.h), 0);
          clash += Math.max(0, 16 - Math.hypot(gx, gy));
        }
        const v = this.village;
        const vd = Math.hypot(tx + w / 2 - (v.x + v.w / 2), ty + h / 2 - (v.y + v.h / 2));
        const score = -solid * 2 - water * 5 - clash * 4 + Math.min(vd, 60) * 0.5;
        if (score > bestScore) { bestScore = score; best = { x: tx, y: ty }; }
      }
    }
    return best;
  }

  // Raise a small house on a bought plot.
  buildPlotHouse(plot) {
    const door = this.addBuilding(`${plot.name} (Your House)`, plot.x, plot.y, plot.w, plot.h, 's');
    plot.house = door;
    return door;
  }

  restorePlots(ids) {
    if (!Array.isArray(ids)) return;
    for (const plot of this.plots) {
      if (ids.includes(plot.id) && !plot.owned) {
        plot.owned = true;
        this.buildPlotHouse(plot);
      }
    }
  }

  isTown(x, y) {
    for (const t of this.towns) {
      if (x > t.x * TILE - 64 && x < (t.x + t.w) * TILE + 64 &&
        y > t.y * TILE - 64 && y < (t.y + t.h) * TILE + 64) return t;
    }
    return null;
  }

  // Find a good coastal clearing and raise the Outpost: a tribal/harbour camp
  // assembled from the structure tileset (yurt, watchtower, tents, palisade,
  // palms, boats, nets). Placement is scored for shoreline + openness.
  buildOutpost() {
    const v = this.village;
    const vcx = v.x + v.w / 2, vcy = v.y + v.h / 2;
    let best = null, bestScore = -1e9;
    for (let ty = 8; ty < REGION_H - 10; ty += 2) {
      for (let tx = 12; tx < REGION_W - 28; tx += 2) {
        const t = this.tileAt(tx, ty);
        if (t !== T.GRASS && t !== T.DARKGRASS && t !== T.MOSS && t !== T.SAND) continue;
        let water = 0;
        for (let d = 2; d <= 11; d++) {
          if (this.tileAt(tx + d, ty) === T.WATER) water++;
          if (this.tileAt(tx - d, ty) === T.WATER) water++;
          if (this.tileAt(tx, ty + d) === T.WATER) water++;
        }
        if (water < 2) continue;
        let blocked = 0, land = 0;
        for (let dy = -2; dy < 18; dy += 2) {
          for (let dx = -2; dx < 26; dx += 2) {
            const q = this.tileAt(tx + dx, ty + dy);
            if (q === T.TREE || q === T.PINE || q === T.ROCK || q === T.WALL) blocked++;
            if (q !== T.WATER) land++;
          }
        }
        if (land < 110) continue;
        const distV = Math.hypot(tx - vcx, ty - vcy);
        const score = water * 6 - blocked * 1.2 - distV * 0.45;
        if (score > bestScore) { bestScore = score; best = { tx, ty }; }
      }
    }
    if (!best) return;

    const ox = best.tx - 3, oy = best.ty - 3;
    const W = 24, H = 18;

    // Flatten the clearing to beach sand (keeps open water untouched).
    for (let dy = -1; dy <= H; dy++) {
      for (let dx = -1; dx <= W; dx++) {
        const x = ox + dx, y = oy + dy;
        if (x < 2 || y < 2 || x >= WORLD_W - 2 || y >= WORLD_H - 2) continue;
        const core = dx >= 0 && dx < W && dy >= 0 && dy < H;
        if (this.tileAt(x, y) === T.WATER && !core) continue;
        this.setTile(x, y, T.SAND);
      }
    }
    // Packed-earth plaza and a short landward approach.
    for (let dy = 5; dy <= 12; dy++) {
      for (let dx = 7; dx <= 16; dx++) this.setTile(ox + dx, oy + dy, T.PATH);
    }
    for (let dx = 10; dx <= 13; dx++) {
      this.setTile(ox + dx, oy + 13, T.PATH);
      this.setTile(ox + dx, oy + 14, T.PATH);
    }

    // Fixed camp layout (tile offsets from the footprint origin).
    const L = [
      ['palisade', 1, 0.6], ['palisade', 3.6, 0.6], ['palisade', 6.2, 0.6],
      ['net', 18.8, 0.2], ['rack', 21.0, 0.4],
      ['tower', 8.4, 1.8],
      ['yurt', 2.4, 3.2],
      ['tentrow', 0.2, 6.0],
      ['tent', 0.8, 7.2],
      ['campfire', 7.4, 6.6],
      ['chair', 10.2, 6.5],
      ['fence', 14.3, 7.2], ['fence', 16.4, 7.2],
      ['palm1', 0.1, 9.0], ['palm2', 18.4, 5.2], ['palm3', 20.3, 9.2],
      ['palm4', 5.0, 10.0], ['palm1', 15.4, 10.4],
    ];

    // Put the boats on whichever side opens to water.
    let sw = 0, se = 0, ss = 0, sn = 0;
    for (let d = 1; d <= 8; d++) {
      if (this.tileAt(ox - d, oy + 9) === T.WATER) sw++;
      if (this.tileAt(ox + W + d, oy + 9) === T.WATER) se++;
      if (this.tileAt(ox + 12, oy + H + d) === T.WATER) ss++;
      if (this.tileAt(ox + 12, oy - d) === T.WATER) sn++;
    }
    const m = Math.max(sw, se, ss, sn);
    let boats;
    if (m === ss) boats = [['boat', ox + 15, oy + H], ['boat2', ox + 18, oy + H - 0.4]];
    else if (m === sw) boats = [['boat', ox - 4, oy + 9], ['boat2', ox - 4, oy + 11]];
    else if (m === se) boats = [['boat', ox + W + 0.5, oy + 9], ['boat2', ox + W + 0.2, oy + 11]];
    else boats = [['boat', ox + 15, oy - 4], ['boat2', ox + 18, oy - 4]];

    const sprites = [];
    for (const [k, dx, dy] of L) {
      sprites.push({ k, x: Math.round((ox + dx) * TILE), y: Math.round((oy + dy) * TILE) });
    }
    for (const [k, dx, dy] of boats) {
      sprites.push({ k, x: Math.round(dx * TILE), y: Math.round(dy * TILE) });
    }

    this.outpost = { name: 'Outpost', x: ox, y: oy, w: W, h: H, sprites };
    this.buildings.push({ name: 'Outpost', x: ox, y: oy, w: W, h: H, door: { x: ox + 11, y: oy + 14 } });
  }

  buildDungeons() {
    BIOMES.forEach((biome) => {
      if (!biome.dungeon) return;
      const d = biome.dungeon;
      const x = biome.col * REGION_W + d.ox;
      const y = biome.row * REGION_H + d.oy;
      const w = d.w, h = d.h;
      const cx = x + Math.floor(w / 2);
      const cy = y + Math.floor(h / 2);

      for (let ty = y; ty < y + h; ty++) {
        for (let tx = x; tx < x + w; tx++) {
          const edge = tx === x || ty === y || tx === x + w - 1 || ty === y + h - 1;
          this.setTile(tx, ty, edge ? T.WALL : T.FLOOR);
        }
      }
      // pillars
      for (let i = 2; i < w - 2; i += 5) {
        this.setTile(x + i, y + 2, T.WALL);
        this.setTile(x + i, y + h - 3, T.WALL);
      }
      // door south
      const door = { x: cx, y: y + h - 1 };
      this.setTile(door.x, door.y, T.FLOOR);
      this.setTile(door.x, door.y + 1, T.PATH);
      this.setTile(door.x, door.y + 2, T.PATH);
      this.setTile(door.x, door.y + 3, T.PATH);
      // approach road
      for (let i = 1; i <= 6; i++) {
        this.setTile(door.x, door.y + 3 + i, T.PATH);
        this.setTile(door.x - 1, door.y + 3 + i, T.PATH);
        this.setTile(door.x + 1, door.y + 3 + i, T.PATH);
      }
      // inner altar for boss arena
      this.setTile(cx, cy, T.ALTAR);

      const dungeon = { biome: biome.id, name: d.name, x, y, w, h, door, cx, cy, bossId: biome.bossId };
      this.dungeons.push(dungeon);
      if (biome.bossId) {
        this.bossSpawns.set(biome.id, {
          bossId: biome.bossId,
          x: (cx + 0.5) * TILE,
          y: (cy - 2.5) * TILE,
          dungeon,
        });
      }
    });
  }

  buildSanctum() {
    const x = 3 * REGION_W + 34;
    const y = REGION_H + 15;
    const w = 13, h = 11;
    for (let ty = y; ty < y + h; ty++) {
      for (let tx = x; tx < x + w; tx++) {
        const edge = tx === x || ty === y || tx === x + w - 1 || ty === y + h - 1;
        this.setTile(tx, ty, edge ? T.WALL : T.FLOOR);
      }
    }
    const door = { x: x + Math.floor(w / 2), y: y + h - 1 };
    this.setTile(door.x, door.y, T.WALL); // sealed until 5 fragments
    this.setTile(door.x, door.y + 1, T.PATH);
    this.setTile(door.x, door.y + 2, T.PATH);
    for (let i = 1; i <= 5; i++) {
      this.setTile(door.x - 1, door.y + 2 + i, T.PATH);
      this.setTile(door.x, door.y + 2 + i, T.PATH);
      this.setTile(door.x + 1, door.y + 2 + i, T.PATH);
    }
    this.setTile(x + Math.floor(w / 2), y + 2, T.ALTAR);
    this.sanctum = {
      x, y, w, h, door, name: 'The Eternity Sanctum',
      guardian: { x: (x + w / 2 + 0.5) * TILE, y: (y + 3.5) * TILE },
      unlocked: false,
    };
  }

  placeNpcs() {
    const v = this.village;
    const px = (tx) => (tx + 0.5) * TILE;
    const py = (ty) => (ty + 0.5) * TILE;
    this.npcs = [
      { id: 'merchant', name: 'Mira Vex', role: 'Merchant', emoji: '🧙‍♀️', x: px(v.x + 6.5), y: py(v.y + 11.5), color: '#c8a24a', shop: 'general', dialog: 'potions' },
      { id: 'smith', name: 'Bran Ember', role: 'Blacksmith', emoji: '🧔', x: px(v.x + 13.5), y: py(v.y + 7.5), color: '#a06a4a', shop: 'smith', dialog: 'smith' },
      { id: 'healer', name: 'Sister Anwen', role: 'Healer', emoji: '👩‍⚕️', x: px(v.x + 13.5), y: py(v.y + 9.5), color: '#e0dcc0', dialog: 'healer' },
      { id: 'questboard', name: 'Quest Board', role: 'Notices', emoji: '📜', x: px(v.x + 4.5), y: py(v.y + 6.5), color: '#8a7550', dialog: 'board' },
      { id: 'envoy', name: 'The Envoy', role: 'Faction Emissary', emoji: '🕵️', x: px(v.x + 10.5), y: py(v.y + 5.5), color: '#8a6fc0', dialog: 'envoy', shop: 'faction' },
      { id: 'innkeeper', name: 'Old Pell', role: 'Innkeeper', emoji: '👴', x: px(v.x + 4.5), y: py(v.y + 8.5), color: '#9a8a6a', dialog: 'inn' },
    ];
  }

  openSanctum() {
    if (!this.sanctum) return false;
    this.sanctum.unlocked = true;
    this.setTile(this.sanctum.door.x, this.sanctum.door.y, T.FLOOR);
    return true;
  }

  // ---------- queries ----------
  isVillage(x, y) {
    const v = this.village;
    return x > v.x * TILE - 64 && x < (v.x + v.w) * TILE + 64 &&
      y > v.y * TILE - 64 && y < (v.y + v.h) * TILE + 64;
  }

  isDungeon(tx, ty) {
    for (const d of this.dungeons) {
      if (tx >= d.x && tx < d.x + d.w && ty >= d.y && ty < d.y + d.h) return d;
    }
    return null;
  }

  hazardAtPx(x, y) {
    const d = TILEDEF[this.tileAtPx(x, y)];
    return d ? d.hazard || 0 : 0;
  }
  slowAtPx(x, y) {
    const d = TILEDEF[this.tileAtPx(x, y)];
    return d ? d.slow || 1 : 1;
  }

  nearestWalkable(tx, ty, maxR = 14) {
    tx = Math.floor(tx); ty = Math.floor(ty);
    if (this.inBounds(tx, ty) && !this.solidTile(tx, ty)) return { tx, ty };
    for (let r = 1; r <= maxR; r++) {
      for (let dy = -r; dy <= r; dy++) {
        for (let dx = -r; dx <= r; dx++) {
          if (Math.abs(dx) !== r && Math.abs(dy) !== r) continue;
          const nx = tx + dx, ny = ty + dy;
          if (this.inBounds(nx, ny) && !this.solidTile(nx, ny)) return { tx: nx, ty: ny };
        }
      }
    }
    return { tx: this.village.x + 8, ty: this.village.y + 7 };
  }

  randomWalkableInBiome(rng, biomeId, cx, cy, radiusTiles = 26) {
    for (let i = 0; i < 40; i++) {
      const tx = Math.floor(cx + rand(rng, -radiusTiles, radiusTiles));
      const ty = Math.floor(cy + rand(rng, -radiusTiles, radiusTiles));
      if (!this.inBounds(tx, ty)) continue;
      if (this.regionAt(tx, ty) !== biomeId) continue;
      if (this.solidTile(tx, ty)) continue;
      if (this.isVillage((tx + 0.5) * TILE, (ty + 0.5) * TILE)) continue;
      if (this.isTown((tx + 0.5) * TILE, (ty + 0.5) * TILE)) continue;
      if (this.isDungeon(tx, ty)) continue;
      return { x: (tx + 0.5) * TILE, y: (ty + 0.5) * TILE, tx, ty };
    }
    return null;
  }

  randomWalkableNear(rng, x, y, radiusTiles = 8) {
    for (let i = 0; i < 40; i++) {
      const tx = Math.floor(x / TILE + rand(rng, -radiusTiles, radiusTiles));
      const ty = Math.floor(y / TILE + rand(rng, -radiusTiles, radiusTiles));
      if (!this.inBounds(tx, ty) || this.solidTile(tx, ty)) continue;
      return { x: (tx + 0.5) * TILE, y: (ty + 0.5) * TILE, tx, ty };
    }
    return { x, y, tx: Math.floor(x / TILE), ty: Math.floor(y / TILE) };
  }

  biomeCenterPx(biomeId) {
    const b = BIOMES[biomeId];
    return { x: (b.col * REGION_W + REGION_W / 2) * TILE, y: (b.row * REGION_H + REGION_H / 2) * TILE };
  }

  playerStart() {
    const v = this.village;
    return { x: (v.x + 8.5) * TILE, y: (v.y + 9.5) * TILE };
  }

  // try to move a circle with collision, resolving axis separately
  moveCircle(ent, dx, dy, radius = 10) {
    const resolve = (nx, ny) => {
      const minTX = Math.floor((nx - radius) / TILE), maxTX = Math.floor((nx + radius) / TILE);
      const minTY = Math.floor((ny - radius) / TILE), maxTY = Math.floor((ny + radius) / TILE);
      for (let ty = minTY; ty <= maxTY; ty++) {
        for (let tx = minTX; tx <= maxTX; tx++) {
          if (!this.solidTile(tx, ty)) continue;
          const rx = tx * TILE, ry = ty * TILE;
          const closestX = clamp(nx, rx, rx + TILE);
          const closestY = clamp(ny, ry, ry + TILE);
          if ((nx - closestX) ** 2 + (ny - closestY) ** 2 < radius * radius) return true;
        }
      }
      return false;
    };
    let nx = ent.x + dx;
    if (!resolve(nx, ent.y)) ent.x = nx;
    let ny = ent.y + dy;
    if (!resolve(ent.x, ny)) ent.y = ny;
    ent.x = clamp(ent.x, TILE * 2 + radius, (WORLD_W - 2) * TILE - radius);
    ent.y = clamp(ent.y, TILE * 2 + radius, (WORLD_H - 2) * TILE - radius);
  }

  // Admin phase: move with no collision, but stay inside the map.
  moveThrough(ent, dx, dy, radius = 10) {
    ent.x = clamp(ent.x + dx, TILE * 2 + radius, (WORLD_W - 2) * TILE - radius);
    ent.y = clamp(ent.y + dy, TILE * 2 + radius, (WORLD_H - 2) * TILE - radius);
  }

  lineOfSight(x1, y1, x2, y2) {
    const steps = Math.ceil(Math.hypot(x2 - x1, y2 - y1) / (TILE * 0.6));
    for (let i = 1; i < steps; i++) {
      const t = i / steps;
      if (this.isSolidPx(x1 + (x2 - x1) * t, y1 + (y2 - y1) * t)) return false;
    }
    return true;
  }
}
