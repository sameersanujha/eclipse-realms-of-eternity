// ===========================================================================
// ECLIPSE — painted towns
// Each town can carry one painted top-down map at assets/towns/<id>.webp
// (or .png). When the picture is ready it is drawn over the town footprint,
// under the actors, so the painted buildings replace the plain tile blocks.
// A missing or broken file changes nothing: the drawn town stays.
// ===========================================================================
import { TILE } from './data.js';
import { Renderer } from './render.js';

const TOWN_IDS = ['oakhaven', 'mirefall', 'sunspire', 'winterhearth', 'cinderhold'];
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

function drawTownArt(ctx, game, viewX, viewY, halfW, halfH) {
  const towns = game && game.world ? game.world.towns : null;
  if (!ctx || !towns || !towns.length) return;
  const vx0 = viewX - TILE, vy0 = viewY - TILE;
  const vx1 = viewX + (halfW || 0) * 2 + TILE, vy1 = viewY + (halfH || 0) * 2 + TILE;
  const smooth = ctx.imageSmoothingEnabled;
  ctx.imageSmoothingEnabled = true;
  for (const t of towns) {
    const rec = images.get(t.id);
    if (!rec || !rec.ready) continue;
    const x = t.x * TILE, y = t.y * TILE, w = t.w * TILE, h = t.h * TILE;
    if (vx1 && (x > vx1 || x + w < vx0 || y > vy1 || y + h < vy0)) continue;
    ctx.drawImage(fadedImage(t.id, rec.img), x, y, w, h);
  }
  ctx.imageSmoothingEnabled = smooth;
}

const original = Renderer.prototype.drawTiles;
Renderer.prototype.drawTiles = function drawTilesWithTowns(...args) {
  const r = original.apply(this, args);
  drawTownArt(args[0], args[1], args[2], args[3], args[4], args[5]);
  return r;
};
