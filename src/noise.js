// ===========================================================================
// ECLIPSE — procedural noise
//
// A small gradient-noise (Perlin) toolkit plus a noise layer drawn over the
// ground. Nothing in render.js, game.js or world.js is changed: the layer
// wraps Renderer.prototype.drawTiles, so it sits above the tile art and the
// subdivided ground surface from raytrace.js.
//
// 1. NOISE CORE
//    perlin2   — gradient noise, about -1..1, deterministic from a seed
//    fbm2      — fractal sum of 4 octaves (soft, natural shapes)
//    ridged2   — folded octaves (sharp mountain ridges)
//    tileableFbm — seamless variant used to bake repeating textures
//
// 2. NOISE LAYER (drawn in world space, so it sticks to the ground)
//    GRAIN   — a seamless fine-noise texture blended over all ground (grass
//              tufts, sand grain, snow sparkle, rock roughness).
//    PATCHES — a seamless low-frequency texture drifting slowly across the
//              map like cloud shadows: wide soft light and dark areas.
//    WATER   — animated noise ripples: short bright wave lines on water.
//
// Press K in game to cycle:  Full  ->  Grain only  ->  Off  ->  Full.
// The choice is saved in localStorage (key "eclipse_noise").
// ===========================================================================
import { Renderer } from './render.js';
import { TILE, T, WORLD_W, WORLD_H } from './data.js';
import { hash2 } from './utils.js';
import { nightAmount } from './town_life.js';

// ===========================================================================
// 1. NOISE CORE
// ===========================================================================
const GX = new Float32Array(256), GY = new Float32Array(256);
for (let i = 0; i < 256; i++) {
  const a = (i / 256) * Math.PI * 2;
  GX[i] = Math.cos(a); GY[i] = Math.sin(a);
}

function gradIndex(ix, iy, seed) {
  let h = Math.imul(ix, 374761393) + Math.imul(iy, 668265263) + Math.imul(seed, 1442695040);
  h = Math.imul(h ^ (h >>> 13), 1274126177);
  h ^= h >>> 16;
  return h & 255;
}

// Gradient noise on an integer lattice. wrapX / wrapY > 0 repeat the lattice
// after that many cells, which is what makes the baked textures seamless.
function perlin2(x, y, seed = 1, wrapX = 0, wrapY = 0) {
  const x0 = Math.floor(x), y0 = Math.floor(y);
  const xf = x - x0, yf = y - y0;
  const u = xf * xf * xf * (xf * (xf * 6 - 15) + 10);
  const v = yf * yf * yf * (yf * (yf * 6 - 15) + 10);
  let xa = x0, xb = x0 + 1, ya = y0, yb = y0 + 1;
  if (wrapX > 0) { xa = ((xa % wrapX) + wrapX) % wrapX; xb = ((xb % wrapX) + wrapX) % wrapX; }
  if (wrapY > 0) { ya = ((ya % wrapY) + wrapY) % wrapY; yb = ((yb % wrapY) + wrapY) % wrapY; }
  const g00 = gradIndex(xa, ya, seed), g10 = gradIndex(xb, ya, seed);
  const g01 = gradIndex(xa, yb, seed), g11 = gradIndex(xb, yb, seed);
  const n00 = GX[g00] * xf + GY[g00] * yf;
  const n10 = GX[g10] * (xf - 1) + GY[g10] * yf;
  const n01 = GX[g01] * xf + GY[g01] * (yf - 1);
  const n11 = GX[g11] * (xf - 1) + GY[g11] * (yf - 1);
  const a = n00 + (n10 - n00) * u;
  const b = n01 + (n11 - n01) * u;
  return (a + (b - a) * v) * 1.41; // about -1..1
}

// Fractal Brownian motion: octaves of gradient noise, about -1..1.
export function fbm2(x, y, seed = 1, oct = 4, lac = 2, gain = 0.5) {
  let sum = 0, amp = 1, norm = 0, fx = x, fy = y;
  for (let i = 0; i < oct; i++) {
    sum += perlin2(fx, fy, seed + i * 131) * amp;
    norm += amp; amp *= gain; fx *= lac; fy *= lac;
  }
  return sum / norm;
}

// Ridged noise: each octave is folded at zero, so crests become thin ridges.
export function ridged2(x, y, seed = 1, oct = 4) {
  let sum = 0, amp = 1, norm = 0, fx = x, fy = y;
  for (let i = 0; i < oct; i++) {
    const n = 1 - Math.abs(perlin2(fx, fy, seed + i * 197));
    sum += n * n * amp;
    norm += amp; amp *= 0.5; fx *= 2; fy *= 2;
  }
  return sum / norm; // about 0..1
}

// Seamless fbm for a square tile of `size` pixels with `cells` lattice cells
// across it: value at (size, y) equals value at (0, y), so the tile repeats.
export function tileableFbm(px, py, size, cells, seed, oct = 3, gain = 0.5) {
  let sum = 0, amp = 1, norm = 0, freq = cells, wx = cells, wy = cells;
  for (let i = 0; i < oct; i++) {
    const k = freq / size;
    sum += perlin2(px * k, py * k, seed + i * 131, wx, wy) * amp;
    norm += amp; amp *= gain; freq *= 2; wx *= 2; wy *= 2;
  }
  return sum / norm; // about -1..1
}

// ===========================================================================
// 2. BAKED SEAMLESS TEXTURES
// ===========================================================================
function bakeNoise(size, cells, seed, oct, contrast, gain = 0.5) {
  const c = document.createElement('canvas');
  c.width = size; c.height = size;
  const g = c.getContext('2d');
  const img = g.createImageData(size, size);
  const d = img.data;
  for (let y = 0; y < size; y++) {
    for (let x = 0; x < size; x++) {
      let v = tileableFbm(x, y, size, cells, seed, oct, gain) * contrast;
      v = v < -1 ? -1 : v > 1 ? 1 : v;
      // 128 is neutral for the "overlay" blend: lighter / darker only
      const g8 = Math.round(127.5 + v * 127.5);
      const o = (y * size + x) * 4;
      d[o] = g8; d[o + 1] = g8; d[o + 2] = g8; d[o + 3] = 255;
    }
  }
  g.putImageData(img, 0, 0);
  return c;
}

let grainPat = null, cloudPat = null, bakeMs = 0;
function ensurePatterns(ctx) {
  if (grainPat && cloudPat) return;
  const t0 = performance.now();
  // GRAIN: fine and mottled — 48 cells across 256 px, 3 octaves.
  grainPat = ctx.createPattern(bakeNoise(256, 48, 9001, 3, 1.55), 'repeat');
  // PATCHES: wide soft blobs — 2 cells across 256 px (≈ 4 tiles per blob).
  cloudPat = ctx.createPattern(bakeNoise(256, 2, 4242, 4, 2.1, 0.55), 'repeat');
  bakeMs = performance.now() - t0;
}

// ===========================================================================
// 3. NOISE LAYER (world space)
// ===========================================================================
const KEY = 'eclipse_noise';
const MODE_OFF = 0, MODE_GRAIN = 1, MODE_FULL = 2;
const MODE_NAMES = ['Off', 'Grain only', 'Full: grain + drifting patches + water ripples'];
let mode = MODE_FULL;
try {
  const saved = localStorage.getItem(KEY);
  if (saved !== null && [0, 1, 2].includes(+saved)) mode = +saved;
} catch { /* storage blocked: keep default */ }

function drawNoiseLayer(ctx, game, vx, vy, vw, vh) {
  ensurePatterns(ctx);
  const world = game.world;
  const seed = (world.seed >>> 0) || 1;
  const time = game.time || 0;
  const night = nightAmount ? nightAmount(game.timeOfDay || 0) : 0;

  ctx.save();
  ctx.beginPath();
  ctx.rect(vx, vy, vw, vh);
  ctx.clip();

  // --- GRAIN: fine texture over every ground tile, locked to the world ---
  ctx.globalCompositeOperation = 'overlay';
  ctx.globalAlpha = 0.34;
  ctx.fillStyle = grainPat;
  ctx.fillRect(vx, vy, vw, vh);

  if (mode === MODE_FULL) {
    // --- PATCHES: soft light/dark areas drifting like cloud shadows ---
    // The texture is anchored to the world and shifted by (dx, dy); both wrap
    // at 256 world px (one texture tile), so the drift never jumps.
    const dx = ((time * 9) % 256 + 256) % 256;
    const dy = ((time * 3.5) % 256 + 256) % 256;
    ctx.globalCompositeOperation = 'overlay';
    ctx.globalAlpha = 0.24 * (1 - 0.65 * night);
    ctx.save();
    ctx.translate(dx, dy);
    ctx.fillStyle = cloudPat;
    ctx.fillRect(vx - dx, vy - dy, vw, vh);
    ctx.restore();

    // --- WATER: animated noise ripples on water tiles ---
    ctx.globalCompositeOperation = 'lighter';
    ctx.globalAlpha = 1;
    const tx0 = Math.max(0, Math.floor(vx / TILE));
    const ty0 = Math.max(0, Math.floor(vy / TILE));
    const tx1 = Math.min(WORLD_W - 1, Math.floor((vx + vw) / TILE));
    const ty1 = Math.min(WORLD_H - 1, Math.floor((vy + vh) / TILE));
    ctx.lineCap = 'round';
    ctx.lineWidth = 1.25;
    for (let ty = ty0; ty <= ty1; ty++) {
      for (let tx = tx0; tx <= tx1; tx++) {
        const tile = world.tileAt(tx, ty);
        if (tile !== T.WATER && tile !== T.LILY) continue;
        // ripple phase comes from position, time and a per-tile noise value
        const r0 = hash2(tx, ty, seed + 211);
        const ph = time * 1.1 + r0 * 6.283 + tx * 0.31 + ty * 0.47;
        for (let k = 0; k < 2; k++) {
          const s = Math.sin(ph + k * 2.3);
          if (s < 0.15) continue;
          const rx = hash2(tx, ty, seed + 301 + k * 17);
          const ry = hash2(tx, ty, seed + 401 + k * 19);
          const cx = tx * TILE + 5 + rx * 22;
          const cy = ty * TILE + 6 + ry * 20;
          const len = 5 + 5 * rx + 4 * s;
          ctx.strokeStyle = `rgba(195,228,255,${(0.10 * s).toFixed(3)})`;
          ctx.beginPath();
          ctx.moveTo(cx - len, cy);
          ctx.quadraticCurveTo(cx, cy - 1.8 - s, cx + len, cy);
          ctx.stroke();
        }
      }
    }
  }
  ctx.restore();
}

const originalDrawTiles = Renderer.prototype.drawTiles;
Renderer.prototype.drawTiles = function drawTilesWithNoise(ctx, game, viewX, viewY, halfW, halfH) {
  const base = originalDrawTiles.apply(this, arguments);
  if (mode === MODE_OFF || !ctx || !game || !game.world) return base;
  try {
    drawNoiseLayer(ctx, game, viewX, viewY, halfW * 2, halfH * 2);
  } catch { /* never let the noise layer break drawing */ }
  return base;
};

// ===========================================================================
// Mode toggle: press K
// ===========================================================================
window.addEventListener('keydown', (e) => {
  if (e.key !== 'k' && e.key !== 'K') return;
  if (e.ctrlKey || e.metaKey || e.altKey) return;
  const E = window.ECLIPSE;
  if (!E || !E.game || !E.game.player) return;
  mode = (mode + 1) % 3; // Full -> Grain only -> Off -> Full
  try { localStorage.setItem(KEY, String(mode)); } catch { /* ignore */ }
  if (E.ui && E.ui.toast) E.ui.toast(`Noise: <b>${MODE_NAMES[mode]}</b>`, 'good');
});

window.ECLIPSE_NOISE = {
  get mode() { return mode; },
  set mode(v) { mode = Math.max(0, Math.min(2, v | 0)); },
  MODE_NAMES,
  perlin2,
  fbm2,
  ridged2,
  tileableFbm,
  get bakeMs() { return bakeMs; },
  get ready() { return !!(grainPat && cloudPat); },
};
