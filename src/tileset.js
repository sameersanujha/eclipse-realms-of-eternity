import { T, TILE, WORLD_W, WORLD_H } from './data.js';
import { hash2 } from './utils.js';

// ===========================================================================
// ECLIPSE — tile atlas
// `assets/tiles.png` is a 256x256 sheet of 32px cells (8 columns x 8 rows),
// laid out after the reference tileset sheet:
//
//   row 0 ground  : grass, grass w/ flowers, dark grass, moss, dirt,
//                   scorched earth, dead grass, cloud
//   row 1 ground  : sand, snow, ice, water (a/b), lava (a/b), void stone
//   row 2 ground  : stone, rubble, bone field, village path, planks,
//                   brick floor, marble floor, void glass
//   row 3 props   : oak, pine, dead tree, dark tree, mushroom, crystal,
//                   cactus, rock
//   row 4 props   : obsidian, chasm, lily, flowers, grass tuft, bone pile,
//                   reeds, embers
//   row 5 built   : brick wall, dungeon wall, pillar, bridge, stairs,
//                   grass platform, stone platform, altar
//   row 6 special : obelisk, statue, torch, chest, barrel, lantern,
//                   portal, waystone
//   row 7 effects : spark tints (unused by the tile layer)
// ===========================================================================
// atlas image is shipped as 4 text chunks of base64 (assets/tiles.b64.1..4)
export const ATLAS_PARTS = ['assets/tiles.b64.1', 'assets/tiles.b64.2', 'assets/tiles.b64.3', 'assets/tiles.b64.4'];
export const CELL = 32;
export const ATLAS_COLS = 8;
export const ATLAS_ROWS = 8;

// ground cells per tile type; extra entries are extra variants
export const TILE_CELLS = {};
TILE_CELLS[T.GRASS] = [[0, 0], [1, 0]];
TILE_CELLS[T.DARKGRASS] = [[2, 0], [3, 0]];
TILE_CELLS[T.MOSS] = [[3, 0], [2, 0]];
TILE_CELLS[T.SCORCHED] = [[5, 0]];
TILE_CELLS[T.DEADGRASS] = [[6, 0]];
TILE_CELLS[T.CLOUD] = [[7, 0]];
TILE_CELLS[T.SAND] = [[0, 1]];
TILE_CELLS[T.SNOW] = [[1, 1]];
TILE_CELLS[T.ICE] = [[2, 1]];
TILE_CELLS[T.WATER] = [[3, 1], [4, 1]];
TILE_CELLS[T.LAVA] = [[5, 1], [6, 1]];
TILE_CELLS[T.VOIDSTONE] = [[7, 1]];
TILE_CELLS[T.ROCK] = [[0, 2]];
TILE_CELLS[T.RUBBLE] = [[1, 2]];
TILE_CELLS[T.BONE] = [[2, 2]];
TILE_CELLS[T.PATH] = [[3, 2]];
TILE_CELLS[T.PLANK] = [[4, 2]];
TILE_CELLS[T.FLOOR] = [[5, 2], [6, 2]];
TILE_CELLS[T.VOIDGLASS] = [[7, 2]];
TILE_CELLS[T.CHASM] = [[1, 4]];
TILE_CELLS[T.EMBER] = [[7, 4]];
TILE_CELLS[T.BRIDGE] = [[3, 5]];

// prop cells drawn on top of their base ground (transparent cells)
export const PROP_CELLS = {};
PROP_CELLS[T.TREE] = [0, 3];
PROP_CELLS[T.PINE] = [1, 3];
PROP_CELLS[T.DEADTREE] = [2, 3];
PROP_CELLS[T.MUSHROOM] = [4, 3];
PROP_CELLS[T.CRYSTAL] = [5, 3];
PROP_CELLS[T.CACTUS] = [6, 3];
PROP_CELLS[T.ROCK] = [7, 3];
PROP_CELLS[T.OBSIDIAN] = [0, 4];
PROP_CELLS[T.LILY] = [2, 4];
PROP_CELLS[T.WALL] = [1, 5];
PROP_CELLS[T.ALTAR] = [7, 5];

// cells that cycle over time (water frames, lava frames)
export const ANIMATED_TILES = new Set([T.WATER, T.LAVA, T.EMBER]);

let atlas = null;
let atlasReady = false;

async function atlasDataUrl() {
  const parts = await Promise.all(ATLAS_PARTS.map(p =>
    fetch(p).then(r => (r.ok ? r.text() : Promise.reject(new Error(p)))));
  const b64 = parts.join('').replace(/\s+/g, '');
  if (!b64.startsWith('iVBOR')) throw new Error('bad atlas payload');
  return 'data:image/png;base64,' + b64;
}

function loadAtlas() {
  atlasDataUrl().then(url => {
    const img = new Image();
    img.decoding = 'async';
    img.onload = () => { atlas = img; atlasReady = true; };
    img.onerror = () => { atlasReady = false; };
    img.src = url;
  }).catch(() => { atlasReady = false; });
}

function groundCell(tile, variant, time, tx, ty) {
  const cells = TILE_CELLS[tile] || TILE_CELLS[T.GRASS];
  if (ANIMATED_TILES.has(tile)) {
    const n = cells.length;
    return cells[(Math.floor(time * 1.6 + (tx + ty) * 0.21) % n + n) % n];
  }
  return cells[variant % cells.length];
}

function drawCell(ctx, cell, px, py) {
  ctx.drawImage(atlas, cell[0] * CELL, cell[1] * CELL, CELL, CELL, px, py, TILE, TILE);
}

function drawAtlasTiles(ctx, game, viewX, viewY, halfW, halfH) {
  const world = game.world;
  const x0 = Math.floor(viewX / TILE) - 1, x1 = Math.ceil((viewX + halfW * 2) / TILE) + 1;
  const y0 = Math.floor(viewY / TILE) - 1, y1 = Math.ceil((viewY + halfH * 2) / TILE) + 1;
  const time = game.time;
  const smooth = ctx.imageSmoothingEnabled;
  ctx.imageSmoothingEnabled = false;
  for (let ty = y0; ty <= y1; ty++) {
    for (let tx = x0; tx <= x1; tx++) {
      if (tx < 0 || ty < 0 || tx >= WORLD_W || ty >= WORLD_H) continue;
      const tile = world.tileAt(tx, ty);
      const variant = Math.floor(hash2(tx, ty, world.seed) * 4) % 4;
      const px = tx * TILE, py = ty * TILE;
      const prop = PROP_CELLS[tile];
      const groundTile = prop ? this.groundForProp(tile, tx, ty, world) : tile;
      drawCell(ctx, groundCell(groundTile, variant, time, tx, ty), px, py);
      if (prop) drawCell(ctx, prop, px, py);
    }
  }
  ctx.imageSmoothingEnabled = smooth;
}

// Install atlas tile rendering on top of the procedural renderer; until the atlas
// image has loaded (or if it never does) the original painter keeps drawing.
async function install() {
  const { Renderer } = await import('./render.js');
  const proto = Renderer.prototype;
  if (proto.__eclipseAtlas) return;
  proto.__eclipseAtlas = true;
  const original = proto.drawTiles;
  proto.drawTiles = function drawTiles(ctx, game, viewX, viewY, halfW, halfH) {
    if (!atlasReady) return original.call(this, ctx, game, viewX, viewY, halfW, halfH);
    drawAtlasTiles.call(this, ctx, game, viewX, viewY, halfW, halfH);
  };
}

loadAtlas();
install();
