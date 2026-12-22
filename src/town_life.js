// ===========================================================================
// ECLIPSE — town life
// A few townsfolk walk short random routes in every town, windows light up at
// night, and a soft colour tint follows the existing day state.
// Nothing here changes building placement: the planner in world_buildings.js
// still owns every footprint.
// ===========================================================================
import { TILE, T } from './data.js';
import { World } from './world.js';
import { Game } from './game.js';
import { Renderer } from './render.js';
import { mulberry32 } from './utils.js';

// ---------- day / night helpers ----------
// 0 = full day, 1 = full night, smooth through dusk and dawn.
// Follows the same clock as Game.isNight(): night is after 0.62 and before 0.08.
export function nightAmount(t) {
  t = ((t % 1) + 1) % 1;
  if (t < 0.08) return 1;
  if (t < 0.2) {
    const k = (t - 0.08) / 0.12;
    return 1 - k * k * (3 - 2 * k);
  }
  if (t < 0.62) return 0;
  const k = Math.min(1, (t - 0.62) / 0.10);
  return k * k * (3 - 2 * k);
}

export function buildingSeed(x, y) {
  return (((Math.round(x) + 4096) * 73856093) ^ ((Math.round(y) + 4096) * 19349663)) >>> 0;
}

// Warm windows drawn on a finished house picture while it is dark.
export function drawLitWindows(ctx, game, x, y, w, h, seed) {
  const n = game ? nightAmount(game.timeOfDay) : 0;
  if (n < 0.08 || !ctx) return;
  const rnd = mulberry32((seed >>> 0) || 1);
  const cols = 2 + Math.floor(rnd() * 2); // 2 or 3 windows across
  const colPos = cols === 2 ? [0.32, 0.66] : [0.26, 0.5, 0.74];
  const rows = h > w * 0.95 ? 2 : 1;
  const rowPos = rows === 1 ? [0.42] : [0.3, 0.56];
  const ww = Math.max(4, w * 0.085), wh = Math.max(5, h * 0.085);
  const time = game.time || 0;
  ctx.save();
  let i = 0;
  for (const fy of rowPos) {
    for (const fx of colPos) {
      i++;
      if (rnd() < 0.22) continue; // some rooms stay dark
      const cx = x + w * fx, cy = y + h * fy;
      const flick = 0.86 + 0.14 * Math.sin(time * 2.2 + i * 1.7 + (seed % 97));
      const a = n * flick;
      // soft halo
      ctx.globalCompositeOperation = 'lighter';
      const glow = ctx.createRadialGradient(cx, cy, 1, cx, cy, ww * 3.2);
      glow.addColorStop(0, `rgba(255,196,96,${0.34 * a})`);
      glow.addColorStop(1, 'rgba(255,196,96,0)');
      ctx.fillStyle = glow;
      ctx.fillRect(cx - ww * 3.2, cy - ww * 3.2, ww * 6.4, ww * 6.4);
      ctx.globalCompositeOperation = 'source-over';
      // warm pane and a dark mullion
      ctx.fillStyle = `rgba(255,216,124,${0.92 * a})`;
      ctx.fillRect(cx - ww / 2, cy - wh / 2, ww, wh);
      ctx.fillStyle = `rgba(86,52,22,${0.6 * a})`;
      ctx.fillRect(cx - 0.5, cy - wh / 2, 1, wh);
      ctx.fillRect(cx - ww / 2, cy - 0.5, ww, 1);
    }
  }
  ctx.restore();
}

// ---------- townsfolk who walk short random routes ----------
const NAMES = [
  'Tilly', 'Bram', 'Nell', 'Pip', 'Hollis', 'Ada', 'Corin', 'Maud', 'Fenn', 'Rue',
  'Edda', 'Odo', 'Sena', 'Wynn', 'Lark', 'Dory', 'Tam', 'Isolde', 'Gell', 'Marlo',
];
const ROLES = ['Townsperson', 'Trader', 'Pilgrim', 'Idler', 'Fieldhand'];
const COLORS = ['#9a8a6a', '#7f8a6a', '#a08060', '#8a7f9a', '#b09a70'];
const ROAM_RADIUS = 3; // tiles from home

function doorTiles(world) {
  const set = new Set();
  for (const b of world.buildings || []) {
    const d = b.door;
    if (!d) continue;
    set.add(`${d.x},${d.y}`);
    set.add(`${d.x + 1},${d.y}`);
    set.add(`${d.x - 1},${d.y}`);
    set.add(`${d.x},${d.y + 1}`);
    set.add(`${d.x},${d.y - 1}`);
  }
  return set;
}

function blockedTile(world, tx, ty, doors) {
  if (!world.inBounds(tx, ty)) return true;
  if (world.solidTile(tx, ty)) return true;
  const t = world.tileAt(tx, ty);
  if (t === T.WATER || t === T.LAVA || t === T.CHASM) return true;
  return doors.has(`${tx},${ty}`);
}

// Shortest walkable path inside the roamer's box around home. 4-way steps,
// so a walker never cuts a corner into a wall.
function findPath(world, sx, sy, gx, gy, doors, homeTx, homeTy) {
  const key = (x, y) => `${x},${y}`;
  const minX = homeTx - ROAM_RADIUS, maxX = homeTx + ROAM_RADIUS;
  const minY = homeTy - ROAM_RADIUS, maxY = homeTy + ROAM_RADIUS;
  if (gx < minX || gx > maxX || gy < minY || gy > maxY) return null;
  const came = new Map([[key(sx, sy), null]]);
  const queue = [[sx, sy]];
  for (let qi = 0; qi < queue.length; qi++) {
    const [cx, cy] = queue[qi];
    if (cx === gx && cy === gy) {
      const out = [];
      let cur = [cx, cy];
      while (cur) {
        out.push({ tx: cur[0], ty: cur[1] });
        cur = came.get(key(cur[0], cur[1]));
      }
      out.reverse();
      out.shift(); // drop the start tile
      return out;
    }
    for (const [dx, dy] of [[1, 0], [-1, 0], [0, 1], [0, -1]]) {
      const nx = cx + dx, ny = cy + dy;
      if (nx < minX || nx > maxX || ny < minY || ny > maxY) continue;
      if (came.has(key(nx, ny))) continue;
      if (blockedTile(world, nx, ny, doors)) continue;
      came.set(key(nx, ny), [cx, cy]);
      queue.push([nx, ny]);
    }
  }
  return null;
}

function addTownsfolk(world) {
  if (!world || !world.towns || !world.towns.length) return;
  const rnd = mulberry32((world.seed ^ 0x70a1f00d) >>> 0);
  const doors = doorTiles(world);
  const taken = (world.npcs || []).map((n) => ({ x: n.x, y: n.y }));
  let nameIdx = Math.floor(rnd() * NAMES.length);
  let colorIdx = Math.floor(rnd() * COLORS.length);
  for (const t of world.towns) {
    const placed = [];
    let made = 0, tries = 0;
    while (made < 3 && tries < 500) {
      tries++;
      const tx = t.x + 2 + Math.floor(rnd() * Math.max(1, t.w - 4));
      const ty = t.y + 2 + Math.floor(rnd() * Math.max(1, t.h - 4));
      if (blockedTile(world, tx, ty, doors)) continue;
      const cx = (tx + 0.5) * TILE, cy = (ty + 0.5) * TILE;
      if (placed.some((p) => Math.hypot(p.x - cx, p.y - cy) < TILE * 4)) continue;
      if (taken.some((p) => Math.hypot(p.x - cx, p.y - cy) < TILE * 2)) continue;
      placed.push({ x: cx, y: cy });
      world.npcs.push({
        id: `townsfolk_${t.id}_${made}`,
        name: NAMES[nameIdx++ % NAMES.length],
        role: ROLES[Math.floor(rnd() * ROLES.length)],
        emoji: '🧑',
        color: COLORS[colorIdx++ % COLORS.length],
        x: cx, y: cy, town: t.id,
        roam: true, homeTx: tx, homeTy: ty,
        path: null, wait: 0.4 + rnd() * 2.4,
        speed: 24 + rnd() * 10,
      });
      made++;
    }
  }
}

// Runs after town_art's wrapper, so the world (and its buildings) is complete.
const originalGenerate = World.prototype.generate;
World.prototype.generate = function generateWithTownsfolk(...args) {
  const r = originalGenerate.apply(this, args);
  addTownsfolk(this);
  return r;
};

function updateRoamers(game, dt) {
  const world = game.world;
  if (!world) return;
  const doors = doorTiles(world);
  for (const n of game.npcs) {
    if (!n.roam) continue;
    if (n.wait > 0) { n.wait -= dt; continue; }
    const tx = Math.floor(n.x / TILE), ty = Math.floor(n.y / TILE);
    if (!n.path || !n.path.length) {
      const gx = n.homeTx + Math.floor(Math.random() * (ROAM_RADIUS * 2 + 1)) - ROAM_RADIUS;
      const gy = n.homeTy + Math.floor(Math.random() * (ROAM_RADIUS * 2 + 1)) - ROAM_RADIUS;
      if (gx === tx && gy === ty) { n.wait = 0.5 + Math.random() * 1.5; n.path = null; continue; }
      if (blockedTile(world, gx, gy, doors)) { n.wait = 0.3; continue; }
      const p = findPath(world, tx, ty, gx, gy, doors, n.homeTx, n.homeTy);
      if (!p) { n.wait = 0.4; continue; }
      n.path = p;
      if (!n.path.length) { n.wait = 0.5 + Math.random() * 1.5; n.path = null; continue; }
    }
    const wpt = n.path[0];
    const wx = (wpt.tx + 0.5) * TILE, wy = (wpt.ty + 0.5) * TILE;
    const dx = wx - n.x, dy = wy - n.y;
    const d = Math.hypot(dx, dy);
    const step = n.speed * dt;
    if (d <= step) {
      n.x = wx; n.y = wy;
      n.path.shift();
      if (!n.path.length) { n.wait = 0.8 + Math.random() * 2.2; n.path = null; }
    } else {
      n.x += (dx / d) * step;
      n.y += (dy / d) * step;
    }
  }
}

// Walk the townsfolk while the game runs. Wraps Game.update, so game.js stays
// as imported.
const originalUpdate = Game.prototype.update;
Game.prototype.update = function updateWithTownsfolk(dt, input) {
  const r = originalUpdate.apply(this, arguments);
  if (this.world && this.player && !this.paused && !this.player.dead) {
    updateRoamers(this, dt);
  }
  return r;
};

// ---------- F-key lore panel at an open-world building door ----------
// The auto door panel (door_lore.js) is unchanged; this only gives the hero
// something to interact with at the door, so the F panel opens too.
const KIND_LABEL = {
  cottage: 'Cottage', farmstead: 'Farmstead', barn: 'Barn', watchtower: 'Watchtower',
  mill: 'Mill', shrine: 'Shrine', smithy: 'Smithy', ruin: 'Ruin', hermit: 'Hermit Hut',
  hamlet: 'Hamlet', tavern: 'Tavern', chapel: 'Chapel', lodge: 'Hunters Lodge',
  storehouse: 'Storehouse', beekeeper: 'Bee Yard',
};
const originalInteractUpdate = Game.prototype.updateInteract;
Game.prototype.updateInteract = function updateInteractWithBuildingLore() {
  const r = originalInteractUpdate.apply(this, arguments);
  if (this.interactTarget || !this.world || !this.player) return r;
  const p = this.player;
  let best = null, bestD = 78;
  for (const b of this.world.buildings || []) {
    if (!b.world || !b.door) continue;
    const dx = (b.door.x + 0.5) * TILE, dy = (b.door.y + 0.5) * TILE;
    const d = Math.hypot(p.x - dx, p.y - dy);
    if (d < bestD) { bestD = d; best = b; }
  }
  if (!best) return r;
  const label = KIND_LABEL[best.kind] || 'Building';
  this.interactTarget = {
    id: 'building:' + best.name,
    name: best.name,
    role: label,
    emoji: '\u{1F3E0}',
    x: (best.door.x + 0.5) * TILE,
    y: (best.door.y + 0.5) * TILE,
    dialog: 'lore',
    building: {
      name: best.name, lore: best.lore,
      type: best.kind, typeLabel: label, group: false,
    },
  };
  this.ui.prompt(`Press F — ${best.name}`);
  return r;
};

// ---------- soft day / night colour tint ----------
const originalLighting = Renderer.prototype.drawLighting;
Renderer.prototype.drawLighting = function drawLightingWithDayTint(ctx, game, w, h) {
  const r = originalLighting.apply(this, arguments);
  if (!ctx || !game || !w || !h) return r;
  const t = game.timeOfDay;
  const n = nightAmount(t);
  let warm = 0;
  if (t >= 0.62 && t < 0.72) warm = Math.sin(((t - 0.62) / 0.10) * Math.PI);
  else if (t >= 0.08 && t < 0.2) warm = Math.sin(((t - 0.08) / 0.12) * Math.PI);
  if (n > 0.01) {
    ctx.fillStyle = `rgba(22,32,78,${(0.28 * n).toFixed(3)})`;
    ctx.fillRect(0, 0, w, h);
  }
  if (warm > 0.01) {
    ctx.fillStyle = `rgba(255,148,84,${(0.10 * warm).toFixed(3)})`;
    ctx.fillRect(0, 0, w, h);
  }
  return r;
};
