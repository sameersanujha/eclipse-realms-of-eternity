import {
  TILE, WORLD_W, WORLD_H, REGION_W, REGION_H, T, TILEDEF, BIOMES,
} from './data.js';
import { mulberry32, fbm, hash2, clamp, randInt, rand, pick } from './utils.js';

const VILLAGE = { x: 17, y: 24, w: 17, h: 14 };

export class World {
  constructor(seed = 1) {
    this.seed = (seed >>> 0) || 1;
    this.rng = mulberry32(this.seed);
    this.tiles = new Uint8Array(WORLD_W * WORLD_H);
    this.village = { ...VILLAGE, cx: (VILLAGE.x + VILLAGE.w / 2) * TILE, cy: (VILLAGE.y + VILLAGE.h / 2) * TILE };
    this.buildings = [];
    this.dungeons = [];
    this.npcs = [];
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
    this.buildSanctum();
    this.placeNpcs();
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

    const addBuilding = (name, x, y, w, h, doorSide = 's') => {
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
    };

    addBuilding('The Gilded Lantern (Inn)', v.x + 1, v.y + 2, 6, 5, 's');
    addBuilding('Ember & Anvil (Smithy)', v.x + 11, v.y + 1, 5, 5, 's');
    addBuilding('The Copper Purse (Shop)', v.x + 1, v.y + 10, 5, 4, 'n');
    addBuilding('Chapel of Dawn', v.x + 11, v.y + 10, 5, 4, 'n');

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

  lineOfSight(x1, y1, x2, y2) {
    const steps = Math.ceil(Math.hypot(x2 - x1, y2 - y1) / (TILE * 0.6));
    for (let i = 1; i < steps; i++) {
      const t = i / steps;
      if (this.isSolidPx(x1 + (x2 - x1) * t, y1 + (y2 - y1) * t)) return false;
    }
    return true;
  }
}
