// ===========================================================================
// ECLIPSE — painted towns + scattered buildings
// Each town can carry one painted top-down map at assets/towns/<id>.webp
// (or .png). When the picture is ready it is drawn over the town footprint,
// under the actors, so the painted buildings replace the plain tile blocks.
// A missing or broken file changes nothing: the drawn town stays.
//
// Seven loose building pictures live in assets/buildings/b1..b7. Every town
// gets a fixed random handful of them, placed off the roads and shops, and
// the same picture can appear more than once.
// ===========================================================================
import { TILE, T } from './data.js';
import { Renderer } from './render.js';
import { TOWN_BY_ID } from './d_towns.js';

const TOWN_IDS = ['oakhaven', 'mirefall', 'sunspire', 'winterhearth', 'cinderhold'];
const BUILDING_IDS = ['b1', 'b2', 'b3', 'b4', 'b5', 'b6', 'b7'];
const FADE = 16; // soft border in pixels, so the picture blends into the world
const images = new Map(); // id -> { img, ready }

function loadTownImage(id) {
  const img = new Image();
  const rec = { img, ready: false };
  let triedPng = false;
  img.onload = () => { rec.ready = true; };
  img.onerror = () => {
    if (triedPng) { rec.ready = false; return; }
    triedPng = true;
    img.src = `assets/towns/${id}.png`;
  };
  img.src = `assets/towns/${id}.webp`;
  images.set(id, rec);
}

TOWN_IDS.forEach(loadTownImage);

// ---------- loose buildings ----------
const buildingImages = new Map();
function loadBuildingImage(id) {
  const img = new Image();
  const rec = { img, ready: false };
  let triedPng = false;
  img.onload = () => { rec.ready = true; };
  img.onerror = () => {
    if (triedPng) { rec.ready = false; return; }
    triedPng = true;
    img.src = `assets/buildings/${id}.png`;
  };
  img.src = `assets/buildings/${id}.webp`;
  buildingImages.set(id, rec);
}

BUILDING_IDS.forEach(loadBuildingImage);

// Small seeded generator, so a town looks the same on every visit.
function seedFrom(text) {
  let h = 2166136261;
  for (let i = 0; i < text.length; i++) {
    h ^= text.charCodeAt(i);
    h = Math.imul(h, 16777619);
  }
  return h >>> 0;
}
function nextRand(state) {
  state.n = (state.n + 0x6d2b79f5) >>> 0;
  let t = state.n;
  t = Math.imul(t ^ (t >>> 15), t | 1);
  t ^= t + Math.imul(t ^ (t >>> 7), t | 61);
  return ((t ^ (t >>> 14)) >>> 0) / 4294967296;
}

const placements = new Map();

// Keep the crossroads and the four shop footprints clear. Buildings sit in
// the free bands between them, like market stalls around a painted square.
function busyRects(town) {
  const rects = [];
  const def = TOWN_BY_ID[town.id];
  if (def) {
    for (const b of def.buildings) {
      rects.push({ x: b.x - 0.4, y: b.y - 0.4, w: b.w + 0.8, h: b.h + 0.8 });
    }
  }
  rects.push({ x: 0, y: 9.8, w: 22, h: 2.6 }); // east-west road
  rects.push({ x: 9.8, y: 0, w: 2.6, h: 18 }); // north-south road
  return rects;
}

function overlaps(a, b) {
  return a.x < b.x + b.w && a.x + a.w > b.x && a.y < b.y + b.h && a.y + a.h > b.y;
}

function townPlacements(town) {
  const key = `${town.id}:${town.x},${town.y}`;
  const cached = placements.get(key);
  if (cached) return cached;

  const rnd = { n: seedFrom(key) };
  const blockers = busyRects(town);
  const list = [];
  const want = 10 + Math.floor(nextRand(rnd) * 3); // 10 to 12 pictures per town

  for (let i = 0; i < want; i++) {
    const id = BUILDING_IDS[Math.floor(nextRand(rnd) * BUILDING_IDS.length)];
    const wTiles = 4.0 + nextRand(rnd) * 1.6; // 4.0 to 5.6 tiles wide
    const hTiles = wTiles * (1.0 + nextRand(rnd) * 0.25);
    let spot = null;
    for (let tryN = 0; tryN < 200 && !spot; tryN++) {
      // a ring of new houses around the painted town, like a growing district
      const side = Math.floor(nextRand(rnd) * 4);
      const out = 0.2 + nextRand(rnd) * 1.8;
      let x, y;
      if (side === 0 || side === 1) {
        x = -0.8 + wTiles / 2 + nextRand(rnd) * Math.max(0.5, town.w + 1.6 - wTiles);
        y = side === 0 ? -out - hTiles : town.h + out;
      } else {
        y = -0.8 + nextRand(rnd) * Math.max(0.5, town.h + 1.6 - hTiles);
        x = side === 2 ? -out - wTiles / 2 : town.w + out + wTiles / 2;
      }
      const rect = { x: x - wTiles / 2 - 0.3, y, w: wTiles + 0.6, h: hTiles };
      if (blockers.some((b) => overlaps(rect, b))) continue;
      if (list.some((p) => overlaps(rect, p.rect))) continue;
      // keep the road out of town clear
      if (y > town.h && x + wTiles / 2 > 9.4 && x - wTiles / 2 < 12.6) continue;
      spot = { id, x, y, w: wTiles, h: hTiles, rect };
    }
    if (spot) list.push(spot);
  }

  // Draw far things first, so a lower building covers the one behind it.
  list.sort((a, b) => a.y + a.h - (b.y + b.h));
  placements.set(key, list);
  return list;
}

// The picture is drawn once into a canvas with a soft alpha border, so the
// painted town melts into the ground tiles instead of ending on a hard line.
const faded = new Map();
function fadedImage(id, img) {
  let c = faded.get(id);
  if (c) return c;
  c = document.createElement('canvas');
  c.width = img.naturalWidth;
  c.height = img.naturalHeight;
  const g = c.getContext('2d');
  g.drawImage(img, 0, 0);
  const w = c.width, h = c.height;
  const data = g.getImageData(0, 0, w, h);
  const px = data.data;
  for (let y = 0; y < h; y++) {
    const fy = Math.min(1, y / FADE, (h - 1 - y) / FADE);
    for (let x = 0; x < w; x++) {
      const fx = Math.min(1, x / FADE, (w - 1 - x) / FADE);
      const a = Math.min(fx, fy);
      if (a >= 1) continue;
      px[(y * w + x) * 4 + 3] = Math.round(px[(y * w + x) * 4 + 3] * a);
    }
  }
  g.putImageData(data, 0, 0);
  faded.set(id, c);
  return c;
}

function drawBuildingArt(ctx, game, t, vx0, vy0, vx1, vy1) {
  const parts = townPlacements(t);
  if (!parts.length) return;
  const ox = t.x * TILE, oy = t.y * TILE;
  const world = game && game.world;
  for (const p of parts) {
    const rec = buildingImages.get(p.id);
    if (!rec || !rec.ready) continue;
    const w = p.w * TILE, h = p.h * TILE;
    const x = ox + p.x * TILE, y = oy + p.y * TILE;
    if (vx1 && (x - w > vx1 || x + w < vx0 || y + h < vy0 || y > vy1)) continue;
    if (world) {
      const base = world.tileAtPx(x, y + h - 6);
      if (base === T.WATER || base === T.LAVA || base === T.CHASM) continue;
    }
    // soft ground shadow, so the picture sits on the ground
    ctx.save();
    ctx.globalAlpha = 0.22;
    ctx.fillStyle = '#000';
    ctx.beginPath();
    ctx.ellipse(x, y + h - 2, w * 0.45, Math.max(4, h * 0.07), 0, 0, Math.PI * 2);
    ctx.fill();
    ctx.restore();
    ctx.drawImage(rec.img, x - w / 2, y, w, h);
  }
}

function drawTownArt(ctx, game, viewX, viewY, halfW, halfH) {
  const towns = game && game.world ? game.world.towns : null;
  if (!ctx || !towns || !towns.length) return;
  const vx0 = viewX - TILE, vy0 = viewY - TILE;
  const vx1 = viewX + (halfW || 0) * 2 + TILE, vy1 = viewY + (halfH || 0) * 2 + TILE;
  const smooth = ctx.imageSmoothingEnabled;
  ctx.imageSmoothingEnabled = true;
  for (const t of towns) {
    const rec = images.get(t.id);
    const x = t.x * TILE, y = t.y * TILE, w = t.w * TILE, h = t.h * TILE;
    if (vx1 && (x > vx1 || x + w < vx0 || y > vy1 || y + h < vy0)) continue;
    if (rec && rec.ready) ctx.drawImage(fadedImage(t.id, rec.img), x, y, w, h);
    drawBuildingArt(ctx, game, t, vx0, vy0, vx1, vy1);
  }
  ctx.imageSmoothingEnabled = smooth;
}

const original = Renderer.prototype.drawTiles;
Renderer.prototype.drawTiles = function drawTilesWithTowns(...args) {
  const r = original.apply(this, args);
  drawTownArt(args[0], args[1], args[2], args[3], args[4], args[5]);
  return r;
};
