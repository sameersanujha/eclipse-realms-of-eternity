// ===========================================================================
// ECLIPSE — painted towns + scattered buildings
// Each town can carry one painted top-down map at assets/towns/<id>.webp
// (or .png). When the picture is ready it is drawn over the town footprint,
// under the actors, so the painted buildings replace the plain tile blocks.
// A missing or broken file changes nothing: the drawn town stays.
//
// Seven loose building pictures live in assets/buildings/b1..b7. Every town
// gets a fixed random handful of them, placed in the free space inside the
// town and off the roads and shops, and the same picture can appear more
// than once.
// ===========================================================================
import { TILE, T } from './data.js';
import { Renderer } from './render.js';
import { TOWN_BY_ID } from './d_towns.js';
import { BUILDING_IDS, planTown } from './town_plan.js';
import { World } from './world.js';
import { planWorldBuildings } from './world_buildings.js';
import { updateDoorLore } from './door_lore.js';
import { drawLitWindows, buildingSeed } from './town_life.js';
import { hash2 } from './utils.js';

// ---------- buildings in the open world ----------
// world.js builds the towns, the village and the outpost. A few dozen more
// houses, farms and ruins stand in the wilds, so the map is not empty between
// the towns. The planner runs once per world, straight after the world is
// built, and it is seeded, so the layout is the same on every visit.
const originalGenerate = World.prototype.generate;
World.prototype.generate = function generateWithWorldBuildings(...args) {
  const r = originalGenerate.apply(this, args);
  this.worldBuildings = planWorldBuildings(this);
  return r;
};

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

const placements = new Map();

function townPlacements(town) {
  const key = `${town.id}:${town.x},${town.y}`;
  const cached = placements.get(key);
  if (cached) return cached;
  const list = planTown(town, TOWN_BY_ID[town.id]);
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
    drawLitWindows(ctx, game, x - w / 2, y, w, h, buildingSeed(x, y));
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


// ---------- buildings in the open world ----------
// world_buildings.js places them and gives each one an art id (b1..b7). They
// are drawn the same way as the town houses: a soft shadow, then the picture,
// so a lone farm in the wilds looks like the houses inside a town.
const GROUND_BY_REGION = [T.GRASS, T.DARKGRASS, T.SAND, T.SNOW, T.SCORCHED, T.DEADGRASS, T.CLOUD, T.VOIDSTONE];

function drawWorldBuildingArt(ctx, game, viewX, viewY, halfW, halfH, renderer) {
  const world = game && game.world;
  const list = world && world.buildings;
  if (!ctx || !list || !list.length) return;
  const vx0 = viewX - TILE, vy0 = viewY - TILE;
  const vx1 = viewX + (halfW || 0) * 2 + TILE, vy1 = viewY + (halfH || 0) * 2 + TILE;
  const smooth = ctx.imageSmoothingEnabled;
  ctx.imageSmoothingEnabled = true;
  for (const b of list) {
    if (!b.world || !b.art) continue;
    const rec = buildingImages.get(b.art);
    if (!rec || !rec.ready) continue;
    const w = b.w * TILE, h = b.h * TILE;
    const x = b.x * TILE + w / 2, y = b.y * TILE;
    if (vx1 && (x - w > vx1 || x + w < vx0 || y + h < vy0 || y > vy1)) continue;
    // paint out the wall-tile bricks under the footprint before the picture
    if (renderer && renderer.tileCache) {
      const ground = GROUND_BY_REGION[world.regionAt(b.x, b.y)] || T.GRASS;
      const tiles = renderer.tileCache.get(ground);
      if (tiles) {
        for (let ty = b.y; ty < b.y + b.h; ty++) {
          for (let tx = b.x; tx < b.x + b.w; tx++) {
            if (b.door && tx === b.door.x && ty === b.door.y) continue;
            const img = tiles[Math.floor(4 * hash2(tx, ty, world.seed)) % 4];
            if (img) ctx.drawImage(img, tx * TILE, ty * TILE);
          }
        }
      }
    }
    ctx.save();
    ctx.globalAlpha = 0.22;
    ctx.fillStyle = '#000';
    ctx.beginPath();
    ctx.ellipse(x, y + h - 2, w * 0.44, Math.max(4, h * 0.07), 0, 0, Math.PI * 2);
    ctx.fill();
    ctx.restore();
    ctx.drawImage(rec.img, x - w / 2, y, w, h);
    drawLitWindows(ctx, game, x - w / 2, y, w, h, buildingSeed(b.x, b.y));
  }
  ctx.imageSmoothingEnabled = smooth;
}

const original = Renderer.prototype.drawTiles;
Renderer.prototype.drawTiles = function drawTilesWithTowns(...args) {
  const r = original.apply(this, args);
  drawTownArt(args[0], args[1], args[2], args[3], args[4], args[5]);
  drawWorldBuildingArt(args[0], args[1], args[2], args[3], args[4], args[5], this);
  updateDoorLore(args[1]);
  return r;
};
