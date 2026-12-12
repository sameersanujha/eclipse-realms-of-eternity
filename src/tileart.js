// ===========================================================================
// ECLIPSE — painted ground + nature
// The ground is painted in src/paint_ground.js, tile by tile, in the warm
// colours of the town paintings. The old ground atlas is no longer used.
// Trees come from assets/nature_trees.webp (4 x 32px transparent sprites:
// green, dark, autumn, bush). Props keep their shapes and get the same warmth.
// ===========================================================================
import { T, TILE } from './data.js';
import { Renderer } from './render.js';
import { OUTPOST_ATLAS, OUTPOST_RECTS } from './outpost_art.js';
import { CAVE_ATLAS, CAVE_TILE_RECTS, CAVE_PROP_RECTS } from './cave_art.js';
import { hash2 } from './utils.js';
import { paintedGround } from './paint_ground.js';

export const NATURE_ATLAS = 'assets/nature_trees.webp';

let natureReady = false;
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

// Props chosen per biome palette: [wall spike, floor boulder, rare specimen].
const CAVE_PROP_FOR = [
  ['spike_dark', 'boulder_grey', 'boulder_grey'],
  ['spike_dark', 'boulder_grey', 'boulder_grey'],
  ['spike_dark', 'boulder_grey', 'fossil'],
  ['spike_dark', 'boulder_grey', 'fossil2'],
  ['spike_lava', 'boulder_lava', 'fossil'],
  ['spike_dark', 'boulder_grey', 'fossil2'],
  ['spike_ice', 'boulder_ice', 'crystal_rock'],
  ['spike_crystal', 'boulder_grey', 'crystal_rock'],
];

// Rotated/flipped copies of each 32px cave tile, built once after the atlas
// decodes, so a palette does not repeat the exact same stamp every 2 tiles.
let caveVariants = null;
function buildCaveVariants() {
  if (caveVariants) return caveVariants;
  const out = new Array(CAVE_TILE_RECTS.length);
  for (let i = 0; i < CAVE_TILE_RECTS.length; i++) {
    const r = CAVE_TILE_RECTS[i];
    const base = document.createElement('canvas');
    base.width = base.height = TILE;
    const g = base.getContext('2d');
    g.imageSmoothingEnabled = false;
    g.drawImage(caveImg, r[0], r[1], r[2], r[3], 0, 0, TILE, TILE);
    const variants = [base];
    for (const [fx, fy] of [[1, 0], [0, 1], [1, 1]]) {
      const c = document.createElement('canvas');
      c.width = c.height = TILE;
      const gc = c.getContext('2d');
      gc.imageSmoothingEnabled = false;
      gc.translate(fx ? TILE : 0, fy ? TILE : 0);
      gc.scale(fx ? -1 : 1, fy ? -1 : 1);
      gc.drawImage(base, 0, 0);
      variants.push(c);
    }
    out[i] = variants;
  }
  caveVariants = out;
  return out;
}

// Soft contact shadow, one canvas per direction, so cave floors sit under the
// rock instead of meeting it with a hard seam.
const caveShadows = {};
function caveShadow(dir) {
  if (caveShadows[dir]) return caveShadows[dir];
  const c = document.createElement('canvas');
  c.width = c.height = TILE;
  const g = c.getContext('2d');
  const depth = Math.max(5, TILE * 0.34);
  let x0 = 0, y0 = 0, x1 = 0, y1 = 0;
  if (dir === 'top') y1 = depth;
  else if (dir === 'bottom') { y0 = TILE; y1 = TILE - depth; }
  else if (dir === 'left') x1 = depth;
  else { x0 = TILE; x1 = TILE - depth; }
  const grad = g.createLinearGradient(x0, y0, x1, y1);
  grad.addColorStop(0, 'rgba(6,5,8,0.55)');
  grad.addColorStop(1, 'rgba(6,5,8,0)');
  g.fillStyle = grad;
  g.fillRect(0, 0, TILE, TILE);
  caveShadows[dir] = c;
  return c;
}

// Re-skin every dungeon as a cave in its biome's rock palette: varied rock,
// lit wall tops, contact shadows, stalagmites along the walls, boulders and the
// odd fossil/crystal on the floor, plus the cave mouth at the entrance.
// Runs before the outpost overlay, drawn under actors.
function drawCaves(ctx, game, viewX, viewY, halfW, halfH) {
  if (!caveReady || !ctx || !game || !game.world) return;
  const world = game.world;
  const ds = world.dungeons;
  if (!ds || !ds.length) return;
  const variants = buildCaveVariants();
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

    // pass 1: rock, with a lit top edge on walls that face the cave floor
    for (let ty = y0; ty <= y1; ty++) {
      for (let tx = x0; tx <= x1; tx++) {
        const t = world.tileAt(tx, ty);
        if (t !== T.WALL && t !== T.FLOOR) continue;
        const h = hash2(tx, ty, world.seed + 911);
        const idx = t === T.WALL
          ? p * 4 + 2 + (h > 0.5 ? 1 : 0)
          : p * 4 + (h > 0.5 ? 1 : 0);
        const set = variants[idx];
        const v = set[Math.floor(h * 997) & 3];
        ctx.drawImage(v, tx * TILE, ty * TILE);
        if (t === T.WALL && world.tileAt(tx, ty + 1) === T.FLOOR) {
          ctx.fillStyle = 'rgba(255,246,222,0.10)';
          ctx.fillRect(tx * TILE, ty * TILE, TILE, 5);
          ctx.fillStyle = 'rgba(255,250,236,0.16)';
          ctx.fillRect(tx * TILE, ty * TILE + 5, TILE, 1);
        }
      }
    }

    // pass 2: shadow where the floor meets rock
    for (let ty = y0; ty <= y1; ty++) {
      for (let tx = x0; tx <= x1; tx++) {
        if (world.tileAt(tx, ty) !== T.FLOOR) continue;
        const px = tx * TILE, py = ty * TILE;
        if (world.tileAt(tx, ty - 1) === T.WALL) ctx.drawImage(caveShadow('top'), px, py);
        if (world.tileAt(tx, ty + 1) === T.WALL) ctx.drawImage(caveShadow('bottom'), px, py);
        if (world.tileAt(tx - 1, ty) === T.WALL) ctx.drawImage(caveShadow('left'), px, py);
        if (world.tileAt(tx + 1, ty) === T.WALL) ctx.drawImage(caveShadow('right'), px, py);
      }
    }

    // pass 3: props. Stalagmites hug the rock, boulders sit in the open, and a
    // rare specimen (fossil, crystal outcrop) breaks up the middle.
    for (let ty = y0; ty <= y1; ty++) {
      for (let tx = x0; tx <= x1; tx++) {
        if (world.tileAt(tx, ty) !== T.FLOOR) continue;
        const nearWall = world.tileAt(tx, ty - 1) === T.WALL || world.tileAt(tx, ty - 2) === T.WALL
          || world.tileAt(tx - 1, ty) === T.WALL || world.tileAt(tx + 1, ty) === T.WALL;
        const h = hash2(tx, ty, world.seed + 733);
        let key = null, scale = 1;
        if (nearWall && h < 0.15) { key = props[0]; scale = 0.55 + (h * 120) % 0.28; }
        else if (h > 0.15 && h < 0.20) { key = props[1]; scale = 0.45 + (h * 400) % 0.2; }
        else if (h > 0.988) { key = props[2]; scale = 0.5; }
        if (!key) continue;
        const r = CAVE_PROP_RECTS[key];
        if (!r) continue;
        const bw = r[2] * scale, bh = r[3] * scale;
        const bx = tx * TILE + TILE / 2 - bw / 2;
        const by = ty * TILE + TILE - bh + 3;
        ctx.drawImage(caveImg, r[0], r[1], r[2], r[3], bx, by, bw, bh);
        // a smaller companion picks up the silhouette of bigger clusters
        if (key === props[0] && h < 0.05) {
          const s2 = 0.42;
          ctx.drawImage(caveImg, r[0], r[1], r[2], r[3],
            bx + (h < 0.03 ? -bw * 0.45 : bw * 0.45), by + bh * 0.35, r[2] * s2, r[3] * s2);
        }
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

// The ground is painted in paint_ground.js, not copied from the old atlas.
// The atlas file is no longer read; only the tree sheet is still a picture.
const TREE_SIZE = 44; // a little bigger than a tile, so woods read as lush

function natureCanvas(index) {
  const c = document.createElement('canvas');
  c.width = c.height = TREE_SIZE;
  const g = c.getContext('2d');
  g.imageSmoothingEnabled = true;
  // Soft shadow under the canopy, then the sprite, then a warm sunlit tint.
  g.globalAlpha = 0.22;
  g.fillStyle = '#241a0c';
  g.beginPath();
  g.ellipse(TREE_SIZE / 2, TREE_SIZE - 5, 10, 3.5, 0, 0, Math.PI * 2);
  g.fill();
  g.globalAlpha = 1;
  g.drawImage(natureImg, index * TILE, 0, TILE, TILE, 2, 8, TREE_SIZE - 4, TREE_SIZE - 8);
  g.globalCompositeOperation = 'source-atop';
  g.fillStyle = 'rgba(255,214,132,0.16)';
  g.fillRect(0, 0, TREE_SIZE, TREE_SIZE);
  g.fillStyle = 'rgba(96,70,28,0.10)';
  g.fillRect(0, 0, TREE_SIZE, TREE_SIZE);
  g.globalCompositeOperation = 'source-over';
  return c;
}

// Warm every prop that the base renderer painted in the old cool colours.
function warmCanvas(c) {
  const g = c.getContext('2d');
  g.globalCompositeOperation = 'source-atop';
  g.fillStyle = 'rgba(255,198,120,0.16)';
  g.fillRect(0, 0, c.width, c.height);
  g.fillStyle = 'rgba(120,78,30,0.10)';
  g.fillRect(0, 0, c.width, c.height);
  g.globalCompositeOperation = 'source-over';
  return c;
}

// A warm stone wall: courses of tan blocks, cream mortar, sun on the top edge.
function wallCanvas(variant) {
  const c = document.createElement('canvas');
  c.width = c.height = TILE;
  const g = c.getContext('2d');
  const tones = ['#b3956a', '#a3855a', '#c4a678', '#96794f'];
  g.fillStyle = '#5d4a30';
  g.fillRect(0, 0, TILE, TILE);
  const rows = 4;
  const rh = TILE / rows;
  for (let r = 0; r < rows; r++) {
    const off = (r % 2) * 6 + variant * 2;
    for (let x = -off; x < TILE; x += 11) {
      const tone = tones[(r * 3 + Math.abs(x) + variant) % tones.length];
      g.fillStyle = tone;
      g.fillRect(x + 1, r * rh + 1, 9, rh - 2);
      g.fillStyle = 'rgba(255,238,200,0.30)';
      g.fillRect(x + 1, r * rh + 1, 9, 1);
      g.fillStyle = 'rgba(60,42,22,0.28)';
      g.fillRect(x + 1, r * rh + rh - 2, 9, 1);
    }
  }
  return c;
}

function rebuild(renderer) {
  const map = new Map();
  for (let tile = 0; tile < 32; tile++) {
    const variants = [];
    for (let v = 0; v < 4; v++) variants.push(paintedGround(tile, v));
    map.set(tile, variants);
  }
  renderer.tileCache = map;

  if (renderer.propCache) {
    const green = [natureCanvas(0), natureCanvas(1), natureCanvas(0), natureCanvas(3)];
    const dark = [natureCanvas(1), natureCanvas(0), natureCanvas(1), natureCanvas(1)];
    const autumn = [natureCanvas(2), natureCanvas(2), natureCanvas(3), natureCanvas(2)];
    renderer.propCache.set(T.TREE, green);
    renderer.propCache.set(T.PINE, dark);
    if (renderer.propCache.has(T.DEADTREE)) renderer.propCache.set(T.DEADTREE, autumn);

    // Walls and the other baked props join the same warm palette.
    if (renderer.propCache.has(T.WALL)) {
      renderer.propCache.set(T.WALL, [wallCanvas(0), wallCanvas(1), wallCanvas(2), wallCanvas(3)]);
    }
    for (const [key, list] of renderer.propCache) {
      if (key === T.TREE || key === T.PINE || key === T.DEADTREE || key === T.WALL) continue;
      for (const c of list) warmCanvas(c);
    }
  }
}

// Trees and rocks are taller than one tile. The base renderer draws them in
// the same row loop as the ground, so the next row covers their lower half.
// This second pass puts every prop back on top and keeps the canopies whole.
function drawPropsAgain(ctx, renderer, game, viewX, viewY, halfW, halfH) {
  if (!renderer.propCache || !renderer.propCache.size || !game.world) return;
  const world = game.world;
  const x0 = Math.floor(viewX / TILE) - 1, x1 = Math.ceil((viewX + halfW * 2) / TILE) + 1;
  const y0 = Math.floor(viewY / TILE) - 1, y1 = Math.ceil((viewY + halfH * 2) / TILE) + 1;
  for (let ty = y0; ty <= y1; ty++) {
    for (let tx = x0; tx <= x1; tx++) {
      if (tx < 0 || ty < 0 || tx >= 2000 || ty >= 1200) continue;
      const t = world.tileAt(tx, ty);
      const list = renderer.propCache.get(t);
      if (!list) continue;
      const v = Math.floor(4 * hash2(tx, ty, world.seed)) % 4;
      ctx.drawImage(list[v], tx * TILE, ty * TILE);
    }
  }
}

// Wrap drawTiles: once the tree sheet has decoded, swap in the painted ground + trees.
const original = Renderer.prototype.drawTiles;
Renderer.prototype.drawTiles = function drawTilesPainted(...args) {
  if (!this.__tileart && natureReady) {
    rebuild(this);
    this.__tileart = true;
  }
  const r = original.apply(this, args);
  drawPropsAgain(args[0], this, args[1], args[2], args[3], args[4], args[5]);
  drawCaves(args[0], args[1], args[2], args[3], args[4], args[5]);
  drawOutpost(args[0], args[1]);
  return r;
};

