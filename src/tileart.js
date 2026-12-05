// ===========================================================================
// ECLIPSE — painted tileset ground
// Replaces the procedural ground tiles in Renderer.tileCache with real
// textures sliced from the provided tilesets, baked into assets/ground_tiles.webp
// (a 256x256 atlas: 32 tile types x 2 variants, 32px cells, 8 columns).
// Props (trees, walls, crystals, altars, chasms...) keep their shapes; only the
// *ground* the world is painted on becomes the new artwork.
// ===========================================================================
import { TILE } from './data.js';
import { Renderer } from './render.js';

export const GROUND_ATLAS = 'assets/ground_tiles.webp';
const COLS = 8;
const VARIANTS = 2;

const atlas = new Image();
let atlasReady = false;
atlas.onload = () => { atlasReady = true; };
atlas.onerror = () => { atlasReady = false; };
atlas.src = GROUND_ATLAS;

function cellCanvas(tile, variant) {
  const c = document.createElement('canvas');
  c.width = c.height = TILE;
  const g = c.getContext('2d');
  const ci = tile * VARIANTS + (variant % VARIANTS);
  const sx = (ci % COLS) * TILE;
  const sy = Math.floor(ci / COLS) * TILE;
  g.imageSmoothingEnabled = false;
  g.drawImage(atlas, sx, sy, TILE, TILE, 0, 0, TILE, TILE);
  return c;
}

function rebuild(renderer) {
  const map = new Map();
  for (let tile = 0; tile < 32; tile++) {
    const variants = [];
    for (let v = 0; v < 4; v++) variants.push(cellCanvas(tile, v));
    map.set(tile, variants);
  }
  renderer.tileCache = map;
}

// Wrap drawTiles: as soon as the atlas has decoded, swap in the painted ground.
const original = Renderer.prototype.drawTiles;
Renderer.prototype.drawTiles = function drawTilesPainted(...args) {
  if (!this.__tileart && atlasReady) {
    rebuild(this);
    this.__tileart = true;
  }
  return original.apply(this, args);
};
