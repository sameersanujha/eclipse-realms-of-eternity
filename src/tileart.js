// ===========================================================================
// ECLIPSE — painted tileset ground + nature
// Ground tiles come from assets/ground_tiles.webp (256x256 atlas: 32 tile types
// x 2 variants, 32px cells, 8 columns). Trees come from assets/nature_trees.webp
// (4 x 32px transparent sprites: green, dark, autumn, bush).
// Props keep their shapes; the ground and the forests become the new artwork.
// ===========================================================================
import { T, TILE } from './data.js';
import { Renderer } from './render.js';
import { OUTPOST_ATLAS, OUTPOST_RECTS } from './outpost_art.js';
import { CAVE_ATLAS, CAVE_TILE_RECTS, CAVE_PROP_RECTS } from './cave_art.js';
import { hash2 } from './utils.js';

export const GROUND_ATLAS = 'assets/ground_tiles.webp';
export const NATURE_ATLAS = 'assets/nature_trees.webp';
const COLS = 8;
const VARIANTS = 2;

let groundReady = false;
let natureReady = false;
const groundImg = new Image();
groundImg.onload = () => { groundReady = true; };
groundImg.onerror = () => { groundReady = false; };
groundImg.src = GROUND_ATLAS;
const natureImg = new Image();
natureImg.onload = () => { natureReady = true; };
natureImg.onerror = () => { natureReady = false; };
natureImg.src = NATURE_ATLAS;

let outReady = false;
const outImg = new Image();
outImg.onload = () => { outReady = true; };
outImg.onerror = () => { outReady = false; };
outImg.src = OUTPOST_ATLAS;

let caveReady = false;
const caveImg = new Image();
caveImg.onload = () => { caveReady = true; };
caveImg.onerror = () => { caveReady = false; };
caveImg.src = CAVE_ATLAS;

// props chosen per biome palette: [boulder, spike]
const CAVE_PROP_FOR = [
  ['boulder_grey', 'spike_crystal'],
  ['boulder_grey', 'spike_dark'],
  ['fossil', 'spike_dark'],
  ['boulder_ice', 'spike_ice'],
  ['boulder_lava', 'spike_lava'],
  ['fossil2', 'spike_dark'],
  ['crystal_rock', 'spike_crystal'],
  ['crystal_rock', 'spike_crystal'],
];

// Re-skin every dungeon as a cave in its biome's rock palette, with stalagmites,
// boulders and a cave mouth. Runs before the outpost overlay, drawn under actors.
function drawCaves(ctx, game, viewX, viewY, halfW, halfH) {
  if (!caveReady || !ctx || !game || !game.world) return;
  const world = game.world;
  const ds = world.dungeons;
  if (!ds || !ds.length) return;
  const vx0 = Math.floor(viewX / TILE) - 1, vx1 = Math.ceil((viewX + halfW * 2) / TILE) + 1;
  const vy0 = Math.floor(viewY / TILE) - 1, vy1 = Math.ceil((viewY + halfH * 2) / TILE) + 1;
  const smooth = ctx.imageSmoothingEnabled;
  ctx.imageSmoothingEnabled = false;
  for (const d of ds) {
    const p = ((d.biome | 0) & 7);
    const x0 = Math.max(d.x, vx0), x1 = Math.min(d.x + d.w - 1, vx1);
    const y0 = Math.max(d.y, vy0), y1 = Math.min(d.y + d.h - 1, vy1);
    if (x0 > x1 || y0 > y1) continue;
    const props = CAVE_PROP_FOR[p] || CAVE_PROP_FOR[0];
    for (let ty = y0; ty <= y1; ty++) {
      for (let tx = x0; tx <= x1; tx++) {
        const t = world.tileAt(tx, ty);
        const h = hash2(tx, ty, world.seed + 911);
        let idx = -1;
        if (t === T.WALL) idx = p * 4 + 2 + (h > 0.5 ? 1 : 0);
        else if (t === T.FLOOR) idx = p * 4 + (h > 0.5 ? 1 : 0);
        if (idx < 0) continue;
        const r = CAVE_TILE_RECTS[idx];
        ctx.drawImage(caveImg, r[0], r[1], r[2], r[3], tx * TILE, ty * TILE, TILE, TILE);
      }
    }
    for (let ty = y0; ty <= y1; ty++) {
      for (let tx = x0; tx <= x1; tx++) {
        if (world.tileAt(tx, ty) !== T.FLOOR) continue;
        const h = hash2(tx, ty, world.seed + 733);
        if (h > 0.085) continue;
        const key = (h < 0.04) ? props[1] : props[0];
        const r = CAVE_PROP_RECTS[key];
        if (!r) continue;
        ctx.drawImage(caveImg, r[0], r[1], r[2], r[3],
          tx * TILE + TILE / 2 - r[2] / 2, ty * TILE + TILE - r[3] + 4, r[2], r[3]);
      }
    }
    if (d.door) {
      const r = CAVE_PROP_RECTS.mouth;
      if (r) {
        ctx.drawImage(caveImg, r[0], r[1], r[2], r[3],
          d.door.x * TILE + TILE / 2 - r[2] / 2, d.door.y * TILE + TILE - r[3] + 8, r[2], r[3]);
      }
    }
  }
  ctx.imageSmoothingEnabled = smooth;
}

// Draw the named outpost camp as a y-sorted overlay above the ground tiles but
// below the entities (called from inside drawTiles, which runs before actors).
function drawOutpost(ctx, game) {
  if (!outReady || !ctx || !game || !game.world) return;
  const o = game.world.outpost;
  if (!o || !o.sprites) return;
  const list = o.sprites.slice().sort((a, b) => {
    const ra = OUTPOST_RECTS[a.k], rb = OUTPOST_RECTS[b.k];
    return (a.y + (ra ? ra[3] : 0)) - (b.y + (rb ? rb[3] : 0));
  });
  const smooth = ctx.imageSmoothingEnabled;
  ctx.imageSmoothingEnabled = true;
  for (const s of list) {
    const r = OUTPOST_RECTS[s.k];
    if (!r) continue;
    ctx.drawImage(outImg, r[0], r[1], r[2], r[3], s.x, s.y, r[2], r[3]);
  }
  ctx.imageSmoothingEnabled = smooth;

  const cx = o.x * TILE + (o.w * TILE) / 2;
  const cy = (o.y + 2.2) * TILE;
  ctx.save();
  ctx.font = 'bold 15px Georgia, serif';
  ctx.textAlign = 'center';
  ctx.lineWidth = 4;
  ctx.strokeStyle = 'rgba(20,14,8,0.85)';
  ctx.fillStyle = '#f3e3b3';
  ctx.strokeText('OUTPOST', cx, cy);
  ctx.fillText('OUTPOST', cx, cy);
  ctx.restore();
}

function groundCanvas(tile, variant) {
  const c = document.createElement('canvas');
  c.width = c.height = TILE;
  const g = c.getContext('2d');
  const ci = tile * VARIANTS + (variant % VARIANTS);
  g.imageSmoothingEnabled = false;
  g.drawImage(groundImg, (ci % COLS) * TILE, Math.floor(ci / COLS) * TILE, TILE, TILE, 0, 0, TILE, TILE);
  return c;
}

function natureCanvas(index) {
  const c = document.createElement('canvas');
  c.width = c.height = TILE;
  const g = c.getContext('2d');
  g.imageSmoothingEnabled = true;
  g.drawImage(natureImg, index * TILE, 0, TILE, TILE, 0, 0, TILE, TILE);
  return c;
}

function rebuild(renderer) {
  const map = new Map();
  for (let tile = 0; tile < 32; tile++) {
    const variants = [];
    for (let v = 0; v < 4; v++) variants.push(groundCanvas(tile, v));
    map.set(tile, variants);
  }
  renderer.tileCache = map;

  if (natureReady && renderer.propCache) {
    const green = [natureCanvas(0), natureCanvas(1), natureCanvas(0), natureCanvas(3)];
    const dark = [natureCanvas(1), natureCanvas(0), natureCanvas(1), natureCanvas(1)];
    const autumn = [natureCanvas(2), natureCanvas(2), natureCanvas(3), natureCanvas(2)];
    renderer.propCache.set(T.TREE, green);
    renderer.propCache.set(T.PINE, dark);
    if (renderer.propCache.has(T.DEADTREE)) renderer.propCache.set(T.DEADTREE, autumn);
  }
}

// Wrap drawTiles: once the artwork has decoded, swap in the painted ground + trees.
const original = Renderer.prototype.drawTiles;
Renderer.prototype.drawTiles = function drawTilesPainted(...args) {
  if (!this.__tileart && groundReady && natureReady) {
    rebuild(this);
    this.__tileart = true;
  }
  const r = original.apply(this, args);
  drawCaves(args[0], args[1], args[2], args[3], args[4], args[5]);
  drawOutpost(args[0], args[1]);
  return r;
};
