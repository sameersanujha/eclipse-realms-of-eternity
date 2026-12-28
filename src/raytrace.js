// ===========================================================================
// ECLIPSE — ray-traced lighting and subdivided ground surface
//
// Two render passes that wrap the existing Renderer (nothing in render.js,
// game.js or ui.js is changed):
//
// 1. RAY-TRACED LIGHTS AND SHADOWS
//    Every light (the hero's torch, glowing lava / crystals / altars / embers /
//    void glass, and warm windows at night) casts rays in a full circle. Each
//    ray walks the tile grid cell by cell (DDA) until it meets a solid tile
//    (wall, tree, rock, building ...) or reaches the light radius. The hit
//    points form a visibility polygon. The polygon punches a hole in a dark
//    overlay (soft edges from a blur), a warm additive glow is drawn inside
//    it, a few light shafts (god rays) fan out from the torch, and a small
//    bounce glow appears where rays hit a wall.
//
// 2. SUBDIVIDED GROUND SURFACE
//    The visible ground is rebuilt as a smooth surface instead of flat tiles:
//    tile colours and tile heights (water low, walls and trees high) are
//    sampled on the tile lattice, then each tile is subdivided 2 levels
//    (4 x 4 sub-cells) with a Catmull-Rom interpolation rule. The surface is
//    lit by the slope of the smooth height field and blended softly over the
//    tile art, so ground, paths, water and coastlines flow into each other.
//
// Press L in game to cycle: Ray traced + Subdivided  ->  Ray traced  ->  Off.
// The choice is saved in localStorage (key "eclipse_rt").
// ===========================================================================
import { Renderer } from './render.js';
import { TILE, T, TILEDEF, WORLD_W, WORLD_H } from './data.js';
import { nightAmount } from './town_life.js';

const MODE_KEY = 'eclipse_rt';
const MODE_OFF = 0;
const MODE_RAYS = 1;
const MODE_SUBDIV = 2;
let mode = MODE_SUBDIV;
try {
  const saved = localStorage.getItem(MODE_KEY);
  if (saved !== null && [0, 1, 2].includes(+saved)) mode = +saved;
} catch { /* storage blocked: keep default */ }

// ---------- helpers ----------
function hexToRgb(hex) {
  const n = parseInt(String(hex || '#4a7c3f').slice(1), 16);
  return [(n >> 16) & 255, (n >> 8) & 255, n & 255];
}

const TILE_RGB = [];
const TILE_HEIGHT = new Float32Array(TILEDEF.length);
for (let i = 0; i < TILEDEF.length; i++) {
  const d = TILEDEF[i];
  if (d) TILE_RGB[i] = hexToRgb(d.color);
}
TILE_HEIGHT[T.WATER] = -1.1;
TILE_HEIGHT[T.LILY] = -1.0;
TILE_HEIGHT[T.LAVA] = -0.5;
TILE_HEIGHT[T.SAND] = -0.25;
TILE_HEIGHT[T.ICE] = -0.1;
TILE_HEIGHT[T.PATH] = -0.08;
TILE_HEIGHT[T.SNOW] = 0.1;
TILE_HEIGHT[T.BONE] = 0.05;
TILE_HEIGHT[T.FLOOR] = 0.15;
TILE_HEIGHT[T.PLANK] = 0.15;
TILE_HEIGHT[T.BRIDGE] = 0.15;
TILE_HEIGHT[T.RUBBLE] = 0.5;
TILE_HEIGHT[T.CACTUS] = 0.8;
TILE_HEIGHT[T.ALTAR] = 0.9;
TILE_HEIGHT[T.CRYSTAL] = 1.1;
TILE_HEIGHT[T.DEADTREE] = 1.2;
TILE_HEIGHT[T.OBSIDIAN] = 1.2;
TILE_HEIGHT[T.TREE] = 1.3;
TILE_HEIGHT[T.PINE] = 1.3;
TILE_HEIGHT[T.ROCK] = 1.5;
TILE_HEIGHT[T.WALL] = 1.7;
TILE_HEIGHT[T.CHASM] = -2.0;

function tileNoise(tx, ty) {
  const s = Math.sin(tx * 127.1 + ty * 311.7) * 43758.5453;
  return s - Math.floor(s);
}

// ===========================================================================
// 1. RAY TRACING
// ===========================================================================

// One ray in the tile grid (DDA). Returns distance to the first solid cell
// boundary (or maxDist) and the face normal of the wall it hit.
function castRay(world, ox, oy, dx, dy, maxDist) {
  let tx = Math.floor(ox / TILE), ty = Math.floor(oy / TILE);
  if (tx < 0 || ty < 0 || tx >= WORLD_W || ty >= WORLD_H || world.solidTile(tx, ty)) {
    return { dist: 0, hit: true, nx: -dx, ny: -dy };
  }
  const stepX = dx > 0 ? 1 : -1;
  const stepY = dy > 0 ? 1 : -1;
  const adx = Math.abs(dx), ady = Math.abs(dy);
  const tDeltaX = adx > 1e-9 ? TILE / adx : Infinity;
  const tDeltaY = ady > 1e-9 ? TILE / ady : Infinity;
  let tMaxX = adx > 1e-9 ? ((dx > 0 ? (tx + 1) * TILE - ox : ox - tx * TILE) / adx) : Infinity;
  let tMaxY = ady > 1e-9 ? ((dy > 0 ? (ty + 1) * TILE - oy : oy - ty * TILE) / ady) : Infinity;
  let dist = 0, side = 0;
  for (let guard = 0; guard < 64; guard++) {
    if (tMaxX < tMaxY) {
      dist = tMaxX; tMaxX += tDeltaX; tx += stepX; side = 0;
    } else {
      dist = tMaxY; tMaxY += tDeltaY; ty += stepY; side = 1;
    }
    if (dist >= maxDist) break;
    if (tx < 0 || ty < 0 || tx >= WORLD_W || ty >= WORLD_H || world.solidTile(tx, ty)) {
      return {
        dist, hit: true,
        nx: side === 0 ? -stepX : 0,
        ny: side === 1 ? -stepY : 0,
      };
    }
  }
  return { dist: maxDist, hit: false, nx: 0, ny: 0 };
}

// Cast a full circle of rays and build the visibility polygon (world coords).
// Also collects a few hit points for the soft bounce glow.
function traceLight(world, x, y, radius, rays, bounceEvery) {
  const points = [];
  const bounces = [];
  for (let i = 0; i < rays; i++) {
    const a = (i / rays) * Math.PI * 2;
    const dx = Math.cos(a), dy = Math.sin(a);
    const r = castRay(world, x, y, dx, dy, radius);
    const reach = r.hit ? Math.min(radius, r.dist + 0.5) : radius;
    points.push(x + dx * reach, y + dy * reach);
    if (r.hit && bounceEvery && i % bounceEvery === 0 && r.dist > 8) {
      bounces.push([x + dx * (r.dist - 1), y + dy * (r.dist - 1)]);
    }
  }
  return { points, bounces };
}

// Nearby natural lights (glowing tiles) and warm door lights at night.
function collectLights(game, viewX, viewY, viewW, viewH, night) {
  const world = game.world;
  const lights = [];
  const p = game.player;
  // --- hero torch ---
  if (p && !p.dead) {
    lights.push({
      x: p.x, y: p.y - 6, r: 255, g: 190, b: 112,
      radius: 300, intensity: 1.0, rays: 150, bounceEvery: 14, torch: true,
    });
  }
  // --- glowing tiles, grouped into small clusters ---
  const tx0 = Math.floor(viewX / TILE) - 2, ty0 = Math.floor(viewY / TILE) - 2;
  const tx1 = Math.floor((viewX + viewW) / TILE) + 2, ty1 = Math.floor((viewY + viewH) / TILE) + 2;
  const clusters = new Map();
  for (let ty = Math.max(0, ty0); ty <= Math.min(WORLD_H - 1, ty1); ty++) {
    for (let tx = Math.max(0, tx0); tx <= Math.min(WORLD_W - 1, tx1); tx++) {
      const t = world.tileAt(tx, ty);
      const def = TILEDEF[t];
      if (!def || !def.glow) continue;
      const key = Math.floor(tx / 3) + ',' + Math.floor(ty / 3);
      let c = clusters.get(key);
      if (!c) {
        c = { sx: 0, sy: 0, n: 0, t };
        clusters.set(key, c);
      }
      c.sx += (tx + 0.5) * TILE; c.sy += (ty + 0.5) * TILE; c.n++;
    }
  }
  const glowColor = (t) => {
    if (t === T.LAVA || t === T.EMBER) return [255, 130, 60];
    if (t === T.CRYSTAL || t === T.ALTAR) return [170, 130, 255];
    if (t === T.VOIDGLASS) return [120, 170, 255];
    return [255, 190, 110];
  };
  for (const c of clusters.values()) {
    if (lights.length >= 8) break;
    const col = glowColor(c.t);
    lights.push({
      x: c.sx / c.n, y: c.sy / c.n, r: col[0], g: col[1], b: col[2],
      radius: 130 + Math.min(60, c.n * 10), intensity: 0.65,
      rays: 44, bounceEvery: 0, torch: false,
    });
  }
  // --- warm lights at building doors during dusk and night ---
  if (night > 0.15 && game.world.buildings && game.world.buildings.length) {
    const cx = viewX + viewW / 2, cy = viewY + viewH / 2;
    const near = game.world.buildings
      .filter((b) => b.door)
      .map((b) => {
        const dx = (b.door.x + 0.5) * TILE;
        const dy = (b.door.y + 0.5) * TILE;
        return { x: dx, y: dy, d: Math.hypot(dx - cx, dy - cy) };
      })
      .filter((l) => l.d < Math.max(viewW, viewH) * 0.75)
      .sort((a, b) => a.d - b.d)
      .slice(0, 5);
    for (const l of near) {
      if (lights.length >= 10) break;
      lights.push({
        x: l.x, y: l.y, r: 255, g: 196, b: 116,
        radius: 120, intensity: 0.55 * night, rays: 36, bounceEvery: 0,
        torch: false,
      });
    }
  }
  return lights;
}

// Offscreen mask used to cut light holes out of the darkness overlay.
let maskCanvas = null, maskCtx = null;

const originalDrawLighting = Renderer.prototype.drawLighting;
Renderer.prototype.drawLighting = function drawLightingWithRayTracing(ctx, game, w, h, zoom) {
  const base = originalDrawLighting.apply(this, arguments);
  if (mode === MODE_OFF || !ctx || !game || !game.world || !w || !h) return base;

  const cam = game.camera || { x: 0, y: 0 };
  const offX = cam.sx || 0, offY = cam.sy || 0;
  const night = nightAmount(game.timeOfDay || 0);
  const viewX = cam.x - w / (2 * zoom), viewY = cam.y - h / (2 * zoom);
  const viewW = w / zoom, viewH = h / zoom;
  const toSX = (x) => w / 2 + (x - cam.x) * zoom + offX;
  const toSY = (y) => h / 2 + (y - cam.y) * zoom + offY;

  // ---------- trace every light ----------
  const lights = collectLights(game, viewX, viewY, viewW, viewH, night);
  for (const L of lights) {
    const tr = traceLight(game.world, L.x, L.y, L.radius, L.rays, L.bounceEvery);
    L.points = tr.points;
    L.bounces = tr.bounces;
    L.sx = toSX(L.x); L.sy = toSY(L.y);
  }

  const darkAlpha = 0.14 + 0.42 * night; // subtle by day, deep at night
  const boost = 0.55 + 0.55 * night;     // lights glow stronger after dusk

  // ---------- darkness mask with light holes ----------
  // The mask is drawn at half resolution: darkness is smooth, so this looks the
  // same, gives a softer penumbra for free and costs a quarter of the fill.
  if (!maskCanvas) { maskCanvas = document.createElement('canvas'); maskCtx = maskCanvas.getContext('2d'); }
  const MS = 0.5;
  const mw = Math.max(1, Math.round(w * MS)), mh = Math.max(1, Math.round(h * MS));
  if (maskCanvas.width !== mw || maskCanvas.height !== mh) { maskCanvas.width = mw; maskCanvas.height = mh; }
  const m = maskCtx;
  m.setTransform(1, 0, 0, 1, 0, 0);
  m.clearRect(0, 0, mw, mh);
  m.fillStyle = `rgba(5,7,20,${darkAlpha.toFixed(3)})`;
  m.fillRect(0, 0, mw, mh);
  m.globalCompositeOperation = 'destination-out';
  for (const L of lights) {
    const pts = L.points;
    m.save();
    m.beginPath();
    m.moveTo(toSX(pts[0]) * MS, toSY(pts[1]) * MS);
    for (let i = 2; i < pts.length; i += 2) m.lineTo(toSX(pts[i]) * MS, toSY(pts[i + 1]) * MS);
    m.closePath();
    m.clip();
    // Soft penumbra: blur the hole edge a little.
    m.filter = `blur(${L.torch ? 3 : 2}px)`;
    const rad = L.radius * zoom * MS;
    const lx = L.sx * MS, ly = L.sy * MS;
    const grad = m.createRadialGradient(lx, ly, 0, lx, ly, rad);
    grad.addColorStop(0, `rgba(0,0,0,${(0.97 * L.intensity).toFixed(3)})`);
    grad.addColorStop(0.62, `rgba(0,0,0,${(0.62 * L.intensity).toFixed(3)})`);
    grad.addColorStop(1, 'rgba(0,0,0,0)');
    m.fillStyle = grad;
    m.fillRect(lx - rad, ly - rad, rad * 2, rad * 2);
    m.restore();
  }
  m.filter = 'none';
  m.globalCompositeOperation = 'source-over';
  ctx.save();
  ctx.imageSmoothingEnabled = true;
  ctx.drawImage(maskCanvas, 0, 0, w, h);
  ctx.restore();

  // ---------- additive light pools, rays and bounce glow ----------
  ctx.save();
  for (const L of lights) {
    const pts = L.points;
    const rad = L.radius * zoom;
    ctx.save();
    ctx.beginPath();
    ctx.moveTo(toSX(pts[0]), toSY(pts[1]));
    for (let i = 2; i < pts.length; i += 2) ctx.lineTo(toSX(pts[i]), toSY(pts[i + 1]));
    ctx.closePath();
    ctx.clip();
    ctx.globalCompositeOperation = 'lighter';
    const a0 = 0.26 * L.intensity * boost;
    const grad = ctx.createRadialGradient(L.sx, L.sy, 0, L.sx, L.sy, rad);
    grad.addColorStop(0, `rgba(${L.r},${L.g},${L.b},${a0.toFixed(3)})`);
    grad.addColorStop(0.5, `rgba(${L.r},${L.g},${L.b},${(a0 * 0.45).toFixed(3)})`);
    grad.addColorStop(1, `rgba(${L.r},${L.g},${L.b},0)`);
    ctx.fillStyle = grad;
    ctx.fillRect(L.sx - rad, L.sy - rad, rad * 2, rad * 2);

    if (L.torch) {
      // light shafts (god rays) fanning out from the torch
      const t = game.time || 0;
      const nRays = 9;
      for (let k = 0; k < nRays; k++) {
        const ang = (k / nRays) * Math.PI * 2 + 0.45 * Math.sin(t * 0.35 + k * 2.1);
        const spread = 0.06 + 0.02 * Math.sin(t * 0.9 + k);
        const len = L.radius * afterHit(L.points, L.x, L.y, ang) * 0.92;
        ctx.beginPath();
        ctx.moveTo(L.sx, L.sy);
        ctx.lineTo(toSX(L.x + Math.cos(ang - spread) * len), toSY(L.y + Math.sin(ang - spread) * len));
        ctx.lineTo(toSX(L.x + Math.cos(ang + spread) * len), toSY(L.y + Math.sin(ang + spread) * len));
        ctx.closePath();
        ctx.fillStyle = `rgba(${L.r},${L.g},${L.b},${(0.045 * boost).toFixed(3)})`;
        ctx.fill();
      }
      // 1-bounce glow where the torch rays strike a wall
      for (const b of L.bounces) {
        const bx = toSX(b[0]), by = toSY(b[1]);
        const br = 44 * zoom;
        const bg = ctx.createRadialGradient(bx, by, 0, bx, by, br);
        bg.addColorStop(0, `rgba(255,176,104,${(0.10 * boost).toFixed(3)})`);
        bg.addColorStop(1, 'rgba(255,176,104,0)');
        ctx.fillStyle = bg;
        ctx.fillRect(bx - br, by - br, br * 2, br * 2);
      }
    }
    ctx.restore();
  }
  ctx.restore();
  return base;
};

// How far a light shaft can travel along an angle before it hits an occluder.
// Uses the traced polygon: the nearest traced vertex on that angle is the wall.
function afterHit(points, x, y, ang) {
  // Walk the visibility polygon vertices and find the largest reach near ang.
  const n = points.length / 2;
  if (!n) return 1;
  const dx = Math.cos(ang), dy = Math.sin(ang);
  let best = 0;
  for (let i = 0; i < n; i += 1) {
    const px = points[i * 2] - x, py = points[i * 2 + 1] - y;
    const d = Math.hypot(px, py);
    if (d < 1) continue;
    const dot = (px * dx + py * dy) / d;
    if (dot > 0.985) { best = Math.max(best, d); }
  }
  if (best < 1) {
    // no vertex exactly on this angle: use the nearest vertex by angle
    let bestDot = -1;
    for (let i = 0; i < n; i += 1) {
      const px = points[i * 2] - x, py = points[i * 2 + 1] - y;
      const d = Math.hypot(px, py);
      if (d < 1) continue;
      const dot = (px * dx + py * dy) / d;
      if (dot > bestDot) { bestDot = dot; best = d; }
    }
  }
  return best;
}

// ===========================================================================
// 2. SUBDIVIDED GROUND SURFACE
// ===========================================================================
let surfCanvas = null, surfCtx = null, surfKey = '';

function crWeights(f) {
  const f2 = f * f, f3 = f2 * f;
  return [
    -0.5 * f3 + f2 - 0.5 * f,
    1.5 * f3 - 2.5 * f2 + 1,
    -1.5 * f3 + 2 * f2 + 0.5 * f,
    0.5 * f3 - 0.5 * f2,
  ];
}

function buildGroundSurface(world, x0, y0, nx, ny) {
  // 2 levels of subdivision: every tile becomes 4 x 4 smooth sub-cells.
  const S = nx * ny > 700 ? 3 : 4;
  const W = nx * S, H = ny * S;
  if (!surfCanvas) {
    surfCanvas = document.createElement('canvas');
    surfCtx = surfCanvas.getContext('2d');
  }
  if (surfCanvas.width !== W || surfCanvas.height !== H) {
    surfCanvas.width = W; surfCanvas.height = H;
  }

  // Coarse lattice with a 2-tile border so the interpolation has neighbours.
  const B = 2;
  const gw = nx + B * 2, gh = ny + B * 2;
  const R = new Float32Array(gw * gh);
  const G = new Float32Array(gw * gh);
  const Bc = new Float32Array(gw * gh);
  const Hh = new Float32Array(gw * gh);
  for (let j = 0; j < gh; j++) {
    const ty = y0 + j - B;
    for (let i = 0; i < gw; i++) {
      const tx = x0 + i - B;
      const t = world.tileAt(tx, ty);
      const rgb = TILE_RGB[t] || TILE_RGB[T.GRASS] || [74, 124, 63];
      const k = j * gw + i;
      R[k] = rgb[0]; G[k] = rgb[1]; Bc[k] = rgb[2];
      Hh[k] = (TILE_HEIGHT[t] || 0) + (tileNoise(tx, ty) - 0.5) * 0.3;
    }
  }
  const idx = (i, j) => {
    const ci = Math.min(gw - 1, Math.max(0, i));
    const cj = Math.min(gh - 1, Math.max(0, j));
    return cj * gw + ci;
  };

  // Pass 1: smooth height field on the subdivided grid.
  const fineH = new Float32Array(W * H);
  for (let py = 0; py < H; py++) {
    const v = (py + 0.5) / S - 0.5;
    const iv = Math.floor(v);
    const wv = crWeights(v - iv);
    for (let px = 0; px < W; px++) {
      const u = (px + 0.5) / S - 0.5;
      const iu = Math.floor(u);
      const wu = crWeights(u - iu);
      let h = 0;
      for (let a = 0; a < 4; a++) {
        const row = B + iv + a - 1;
        let s = 0;
        for (let b = 0; b < 4; b++) s += wu[b] * Hh[idx(B + iu + b - 1, row)];
        h += wv[a] * s;
      }
      fineH[py * W + px] = h;
    }
  }

  // Pass 2: smooth colour + slope lighting from the height field.
  const img = surfCtx.createImageData(W, H);
  const data = img.data;
  const lx = -0.6, ly = -0.8;
  for (let py = 0; py < H; py++) {
    const v = (py + 0.5) / S - 0.5;
    const iv = Math.floor(v);
    const wv = crWeights(v - iv);
    for (let px = 0; px < W; px++) {
      const u = (px + 0.5) / S - 0.5;
      const iu = Math.floor(u);
      const wu = crWeights(u - iu);
      let r = 0, g = 0, bl = 0;
      for (let a = 0; a < 4; a++) {
        const row = B + iv + a - 1;
        let sr = 0, sg = 0, sb = 0;
        for (let b = 0; b < 4; b++) {
          const k = idx(B + iu + b - 1, row);
          sr += wu[b] * R[k]; sg += wu[b] * G[k]; sb += wu[b] * Bc[k];
        }
        r += wv[a] * sr; g += wv[a] * sg; bl += wv[a] * sb;
      }
      // slope lighting: faces turned to the upper-left light get brighter
      const i = py * W + px;
      const hl = fineH[i - (px > 0 ? 1 : 0)];
      const hr = fineH[i + (px < W - 1 ? 1 : 0)];
      const hu = fineH[i - (py > 0 ? W : 0)];
      const hd = fineH[i + (py < H - 1 ? W : 0)];
      const dhx = (hr - hl) * 0.5, dhy = (hd - hu) * 0.5;
      let shade = 1 - (dhx * lx + dhy * ly) * 1.15;
      shade = Math.min(1.3, Math.max(0.7, shade));
      const o = i * 4;
      data[o] = Math.min(255, r * shade);
      data[o + 1] = Math.min(255, g * shade);
      data[o + 2] = Math.min(255, bl * shade);
      data[o + 3] = 255;
    }
  }
  surfCtx.putImageData(img, 0, 0);
  return { canvas: surfCanvas, tileSize: S };
}

const originalDrawTiles = Renderer.prototype.drawTiles;
Renderer.prototype.drawTiles = function drawTilesWithSubdividedSurface(ctx, game, viewX, viewY, halfW, halfH) {
  const base = originalDrawTiles.apply(this, arguments);
  if (mode !== MODE_SUBDIV || !ctx || !game || !game.world) return base;
  try {
    const x0 = Math.floor(viewX / TILE) - 1;
    const y0 = Math.floor(viewY / TILE) - 1;
    const x1 = Math.floor((viewX + 2 * halfW) / TILE) + 1;
    const y1 = Math.floor((viewY + 2 * halfH) / TILE) + 1;
    const nx = x1 - x0 + 1, ny = y1 - y0 + 1;
    if (nx <= 0 || ny <= 0 || nx > 400 || ny > 400) return base;
    const key = `${game.world.seed || ''}:${x0},${y0},${nx},${ny}`;
    let surf = null;
    if (key === surfKey && !buildGroundSurface.force) {
      if (surfCanvas) surf = { canvas: surfCanvas, tileSize: buildGroundSurface.lastS || 4 };
    }
    if (!surf) {
      surf = buildGroundSurface(game.world, x0, y0, nx, ny);
      buildGroundSurface.lastS = surf.tileSize;
      surfKey = key;
    }
    ctx.save();
    ctx.imageSmoothingEnabled = true;
    ctx.imageSmoothingQuality = 'high';
    ctx.globalAlpha = 0.26;
    ctx.drawImage(surf.canvas, x0 * TILE, y0 * TILE, nx * TILE, ny * TILE);
    ctx.restore();
  } catch { /* never let the surface pass break drawing */ }
  return base;
};

// ===========================================================================
// Mode toggle: press L
// ===========================================================================
const MODE_NAMES = ['Off', 'Ray traced lighting', 'Ray traced + Subdivided surface'];
window.addEventListener('keydown', (e) => {
  if (e.key !== 'l' && e.key !== 'L') return;
  if (e.ctrlKey || e.metaKey || e.altKey) return;
  const E = window.ECLIPSE;
  if (!E || !E.game || !E.game.player) return;
  mode = (mode + 2) % 3; // Subdivided -> Rays -> Off -> Subdivided
  try { localStorage.setItem(MODE_KEY, String(mode)); } catch { /* ignore */ }
  if (E.ui && E.ui.toast) E.ui.toast(`Lighting: <b>${MODE_NAMES[mode]}</b>`, 'good');
});

window.ECLIPSE_RT = {
  get mode() { return mode; },
  set mode(v) { mode = v; },
  castRay,
  traceLight,
};
