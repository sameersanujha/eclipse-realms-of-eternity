// ===========================================================================
// ECLIPSE — emissive lighting
//
// Some surfaces make their own light: lava, embers, crystals, altars, void
// glass and the glowing mushrooms of the meadows. This module makes those
// surfaces look self-lit, on top of the light they already cast through the
// ray-traced lighting pass (raytrace.js). Nothing in render.js or game.js is
// changed; the module wraps two Renderer methods.
//
// 1. EMISSIVE TILES (wrap of Renderer.prototype.drawTiles)
//    For every visible emissive tile the layer adds, in world space:
//      CORE   — a warm additive tint over the tile so the tile art itself
//               looks lit from inside (the art detail stays visible).
//      HALO   — a soft baked glow sprite (radial falloff) around the source.
//      SPILL  — a wider, dimmer glow that lights the ground near the source.
//    Every source flickers on its own phase (hash of its tile position) so a
//    lava field breathes and a crystal cluster twinkles instead of pulsing as
//    one block. Mushrooms glow mostly at night.
//
// 2. EMISSIVE HERO (wrap of Renderer.prototype.drawPlayer)
//    The hero's weapon leaves a short warm flash of light while a swing is
//    running and a softer one during a dash.
//
// Press O in game to cycle:  Full  ->  Cores only  ->  Off  ->  Full.
// The choice is saved in localStorage (key "eclipse_emissive").
// ===========================================================================
import { Renderer } from './render.js';
import { TILE, T, WORLD_W, WORLD_H } from './data.js';
import { hash2 } from './utils.js';
import { nightAmount } from './town_life.js';

// ---------------------------------------------------------------------------
// Emissive materials. Radii and alpha are in world pixels (one tile = 32 px).
//   r, g, b   glow colour
//   halo      radius of the tight glow around the source
//   spill     radius of the wide ground glow
//   alpha     strength of the tight halo
//   core      strength of the additive tint on the tile face
//   rate      flicker speed,  depth  flicker depth (0 = steady light)
//   nightOnly 1 = the glow fades by day (mushrooms)
// ---------------------------------------------------------------------------
const EMISSIVE = [
  { tile: T.LAVA, r: 255, g: 118, b: 46, halo: 46, spill: 104, alpha: 0.40, core: 0.26, rate: 3.1, depth: 0.28 },
  { tile: T.EMBER, r: 255, g: 138, b: 58, halo: 26, spill: 62, alpha: 0.36, core: 0.24, rate: 2.3, depth: 0.34 },
  { tile: T.CRYSTAL, r: 172, g: 120, b: 255, halo: 36, spill: 80, alpha: 0.44, core: 0.26, rate: 1.7, depth: 0.24 },
  { tile: T.ALTAR, r: 190, g: 158, b: 255, halo: 46, spill: 104, alpha: 0.46, core: 0.28, rate: 1.2, depth: 0.20 },
  { tile: T.VOIDGLASS, r: 108, g: 160, b: 255, halo: 34, spill: 78, alpha: 0.42, core: 0.26, rate: 1.9, depth: 0.26 },
  { tile: T.MUSHROOM, r: 196, g: 130, b: 226, halo: 18, spill: 38, alpha: 0.44, core: 0.20, rate: 1.1, depth: 0.30, nightOnly: 1 },
];
const BY_TILE = {};
for (const s of EMISSIVE) BY_TILE[s.tile] = s;

// Hero weapon flash (warm pale gold).
const HERO_GLOW = { r: 255, g: 226, b: 150 };

// ---------------------------------------------------------------------------
// Baked glow sprites: a 128 px radial falloff per colour, built once.
// ---------------------------------------------------------------------------
const sprites = new Map();
let ready = false;

function bakeHalo(r, g, b) {
  const c = document.createElement('canvas');
  c.width = 128; c.height = 128;
  const x = c.getContext('2d');
  const grd = x.createRadialGradient(64, 64, 0, 64, 64, 64);
  grd.addColorStop(0, `rgba(${r},${g},${b},1)`);
  grd.addColorStop(0.18, `rgba(${r},${g},${b},0.72)`);
  grd.addColorStop(0.45, `rgba(${r},${g},${b},0.28)`);
  grd.addColorStop(0.75, `rgba(${r},${g},${b},0.07)`);
  grd.addColorStop(1, `rgba(${r},${g},${b},0)`);
  x.fillStyle = grd;
  x.fillRect(0, 0, 128, 128);
  return c;
}

function ensureSprites() {
  if (ready) return;
  for (const s of EMISSIVE) {
    if (!sprites.has(s.tile)) sprites.set(s.tile, bakeHalo(s.r, s.g, s.b));
  }
  sprites.set('hero', bakeHalo(HERO_GLOW.r, HERO_GLOW.g, HERO_GLOW.b));
  ready = true;
}

// ---------------------------------------------------------------------------
// Mode state
// ---------------------------------------------------------------------------
const KEY = 'eclipse_emissive';
const MODE_OFF = 0, MODE_CORE = 1, MODE_FULL = 2;
const MODE_NAMES = ['Off', 'Cores only', 'Full: cores + halos + ground spill'];
let mode = MODE_FULL;
try {
  const saved = localStorage.getItem(KEY);
  if (saved !== null && [0, 1, 2].includes(+saved)) mode = +saved;
} catch { /* storage blocked: keep default */ }

const stats = { tiles: 0, lastMs: 0 };

// ---------------------------------------------------------------------------
// 1. EMISSIVE TILES
// ---------------------------------------------------------------------------
function drawEmissiveTiles(ctx, game, vx, vy, vw, vh) {
  ensureSprites();
  const t0 = performance.now();
  const world = game.world;
  const time = game.time || 0;
  const night = nightAmount ? nightAmount(game.timeOfDay || 0) : 0;
  const seed = (world.seed >>> 0) || 1;

  const tx0 = Math.max(0, Math.floor(vx / TILE));
  const ty0 = Math.max(0, Math.floor(vy / TILE));
  const tx1 = Math.min(WORLD_W - 1, Math.floor((vx + vw) / TILE));
  const ty1 = Math.min(WORLD_H - 1, Math.floor((vy + vh) / TILE));
  let count = 0;

  ctx.save();
  ctx.beginPath();
  ctx.rect(vx, vy, vw, vh);
  ctx.clip();
  ctx.globalCompositeOperation = 'lighter';

  for (let ty = ty0; ty <= ty1; ty++) {
    for (let tx = tx0; tx <= tx1; tx++) {
      const tile = world.tileAt(tx, ty);
      const spec = BY_TILE[tile];
      if (!spec) continue;
      count++;

      // each source breathes on its own phase (two slow waves per tile)
      const rnd = hash2(tx, ty, seed + 77 + tile * 13);
      const wob = Math.sin(time * spec.rate + rnd * 6.283)
        + 0.5 * Math.sin(time * spec.rate * 0.37 + rnd * 17.3);
      let pulse = 1 + spec.depth * wob;          // about 0.4 .. 1.6
      if (pulse < 0.25) pulse = 0.25;
      // mushrooms glow mostly at night
      const mood = spec.nightOnly ? (0.35 + 0.65 * night) : 1;

      // Overlap control: the more glowing neighbours a tile has, the less each
      // one adds, so a whole lava field glows as one hot mass instead of
      // burning out to white.
      let n = 0;
      for (let dy = -1; dy <= 1; dy++) {
        for (let dx = -1; dx <= 1; dx++) {
          if (!dx && !dy) continue;
          if (BY_TILE[world.tileAt(tx + dx, ty + dy)]) n++;
        }
      }
      const dens = 1 / (1 + 0.8 * n);
      const k = mood * pulse * dens;

      // SPILL: wide, dim light on the ground around the source
      if (mode === MODE_FULL) {
        const R = spec.spill;
        ctx.globalAlpha = Math.min(1, spec.alpha * 0.34 * k);
        ctx.drawImage(sprites.get(tile), tx * TILE + 16 - R, ty * TILE + 16 - R, R * 2, R * 2);
      }
      // HALO: tight bright glow around the source
      if (mode === MODE_FULL) {
        const R = spec.halo * (0.86 + 0.14 * pulse);
        ctx.globalAlpha = Math.min(1, spec.alpha * k);
        ctx.drawImage(sprites.get(tile), tx * TILE + 16 - R, ty * TILE + 16 - R, R * 2, R * 2);
      }
      // CORE: additive tint on the tile face (art detail stays visible)
      ctx.globalAlpha = Math.min(0.4, spec.core * mood * pulse * Math.min(1, dens * 2.2));
      ctx.fillStyle = `rgb(${spec.r},${spec.g},${spec.b})`;
      ctx.fillRect(tx * TILE, ty * TILE, TILE, TILE);
    }
  }

  ctx.restore();
  stats.tiles = count;
  stats.lastMs = performance.now() - t0;
}

const originalDrawTiles = Renderer.prototype.drawTiles;
Renderer.prototype.drawTiles = function drawTilesWithEmissive(ctx, game, viewX, viewY, halfW, halfH) {
  const base = originalDrawTiles.apply(this, arguments);
  if (mode === MODE_OFF || !ctx || !game || !game.world) return base;
  try {
    drawEmissiveTiles(ctx, game, viewX, viewY, halfW * 2, halfH * 2);
  } catch { /* never let the emissive pass break drawing */ }
  return base;
};

// ---------------------------------------------------------------------------
// 2. EMISSIVE HERO: weapon flash on a swing and a soft one on a dash
// ---------------------------------------------------------------------------
const originalDrawPlayer = Renderer.prototype.drawPlayer;
Renderer.prototype.drawPlayer = function drawPlayerWithEmissive(ctx, p) {
  const base = originalDrawPlayer.apply(this, arguments);
  if (mode === MODE_OFF || !ctx || !p) return base;
  try {
    const a = Math.max(0, Math.min(1, (p.attackAnim || 0) / 0.4));
    const d = Math.max(0, Math.min(1, (p.dashTime || 0) / 0.25));
    const k = Math.max(a, d * 0.55);
    if (k > 0.02) {
      ensureSprites();
      const time = (this.game && this.game.time) || 0;
      const halo = sprites.get('hero');
      const R = 30 + 12 * k + 3 * Math.sin(time * 11);
      ctx.save();
      ctx.globalCompositeOperation = 'lighter';
      ctx.globalAlpha = Math.min(0.6, 0.55 * k);
      ctx.drawImage(halo, p.x - R, p.y - 12 - R, R * 2, R * 2);
      ctx.restore();
    }
  } catch { /* ignore */ }
  return base;
};

// ---------------------------------------------------------------------------
// Mode toggle: press O
// ---------------------------------------------------------------------------
window.addEventListener('keydown', (e) => {
  if (e.key !== 'o' && e.key !== 'O') return;
  if (e.ctrlKey || e.metaKey || e.altKey) return;
  const E = window.ECLIPSE;
  if (!E || !E.game || !E.game.player) return;
  mode = (mode + 1) % 3; // Full -> Cores only -> Off -> Full
  try { localStorage.setItem(KEY, String(mode)); } catch { /* ignore */ }
  if (E.ui && E.ui.toast) E.ui.toast(`Emissive glow: <b>${MODE_NAMES[mode]}</b>`, 'good');
});

window.ECLIPSE_EMISSIVE = {
  get mode() { return mode; },
  set mode(v) { mode = Math.max(0, Math.min(2, v | 0)); },
  MODE_NAMES,
  specs: EMISSIVE,
  stats,
  get ready() { return ready; },
};
