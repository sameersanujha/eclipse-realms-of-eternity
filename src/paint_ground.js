// ===========================================================================
// ECLIPSE — hand-painted ground
//
// The old ground was a flat 32px texture atlas. This module draws the ground
// again, tile by tile, in the warm colours of the painted towns: soft grass in
// olive and gold green, sunlit dirt, warm stone, deep water. Every tile is a
// small painting: a base wash, soft blotches, brush strokes, speckles and a
// light from the top left.
//
// The result is deterministic: one tile always looks the same, so the world
// does not flicker between frames.
// ===========================================================================
import { T, TILE } from './data.js';

// Warm palette, sampled from the town paintings.
const PALETTE = {
  grass: { base: '#7d9c48', dark: '#64853a', light: '#95b25a', blade: '#54722f', hi: '#b3c778' },
  darkgrass: { base: '#54703a', dark: '#445e2e', light: '#698147', blade: '#37502a', hi: '#88a05e' },
  moss: { base: '#5f7a3c', dark: '#4d662f', light: '#768f4f', blade: '#3d5326', hi: '#97ab68' },
  sand: { base: '#d5b478', dark: '#c4a163', light: '#e7ce92', blade: '#b08a4f', hi: '#f3e0b2' },
  snow: { base: '#e9eef0', dark: '#d3dee3', light: '#fbfdfd', blade: '#b9c8d1', hi: '#ffffff' },
  ice: { base: '#b0d2da', dark: '#94bfcb', light: '#d3e9ee', blade: '#7fadbb', hi: '#f0fbff' },
  scorched: { base: '#4c3427', dark: '#3b271c', light: '#5f422e', blade: '#2b1b13', hi: '#8c3f1e' },
  deadgrass: { base: '#7c7149', dark: '#675d3b', light: '#918456', blade: '#554b2f', hi: '#ab9d66' },
  cloud: { base: '#dfe8ec', dark: '#c8d6de', light: '#f5fafc', blade: '#b6c6d0', hi: '#ffffff' },
  voidstone: { base: '#382e4c', dark: '#2b233b', light: '#4a3e60', blade: '#1e1730', hi: '#9174d6' },
  rock: { base: '#7d7463', dark: '#675e4f', light: '#968d7c', blade: '#514a3c', hi: '#aca391' },
  floor: { base: '#6b6557', dark: '#585245', light: '#7f7969', blade: '#474136', hi: '#948d7a' },
  path: { base: '#c8a76f', dark: '#b28f58', light: '#dcbe88', blade: '#97784b', hi: '#ecd6a6' },
  plank: { base: '#a87e4d', dark: '#8f683c', light: '#bf9459', blade: '#6d4e2b', hi: '#d9b077' },
  water: { base: '#3f7f88', dark: '#346e7a', light: '#589ca3', blade: '#2b5c68', hi: '#aee4e0' },
  lava: { base: '#b9471c', dark: '#952f12', light: '#e37d28', blade: '#6d1e0a', hi: '#ffd98a' },
};

// Which painted wash each tile type sits on.
const STYLE = {
  [T.WATER]: 'water', [T.GRASS]: 'grass', [T.DARKGRASS]: 'darkgrass', [T.MOSS]: 'moss',
  [T.SAND]: 'sand', [T.SNOW]: 'snow', [T.ICE]: 'ice', [T.SCORCHED]: 'scorched',
  [T.DEADGRASS]: 'deadgrass', [T.CLOUD]: 'cloud', [T.VOIDSTONE]: 'voidstone', [T.ROCK]: 'rock',
  [T.TREE]: 'grass', [T.PINE]: 'darkgrass', [T.WALL]: 'floor', [T.FLOOR]: 'floor',
  [T.LAVA]: 'lava', [T.CRYSTAL]: 'voidstone', [T.BONE]: 'deadgrass', [T.PATH]: 'path',
  [T.CHASM]: 'voidstone', [T.DEADTREE]: 'deadgrass', [T.OBSIDIAN]: 'scorched',
  [T.MUSHROOM]: 'grass', [T.BRIDGE]: 'plank', [T.ALTAR]: 'floor', [T.RUBBLE]: 'sand',
  [T.LILY]: 'water', [T.CACTUS]: 'sand', [T.EMBER]: 'scorched', [T.VOIDGLASS]: 'voidstone',
  [T.PLANK]: 'plank',
};

// Small deterministic generator, seeded per tile type and variant.
function rng(seed) {
  let s = seed >>> 0;
  return () => {
    s = (s * 1664525 + 1013904223) >>> 0;
    return s / 4294967296;
  };
}

function wash(g, pal, rnd) {
  g.fillStyle = pal.base;
  g.fillRect(0, 0, TILE, TILE);
  // Soft blotches: the uneven colour of a painted surface. Keep them faint,
  // so two neighbouring tiles do not read as two different shades.
  for (let i = 0; i < 12; i++) {
    const x = rnd() * TILE, y = rnd() * TILE, r = 3 + rnd() * 9;
    g.globalAlpha = 0.02 + rnd() * 0.04;
    g.fillStyle = rnd() > 0.5 ? pal.dark : pal.light;
    g.beginPath();
    g.ellipse(x, y, r, r * (0.55 + rnd() * 0.6), rnd() * Math.PI, 0, Math.PI * 2);
    g.fill();
  }
  g.globalAlpha = 1;
}

function speckle(g, pal, rnd, count) {
  for (let i = 0; i < count; i++) {
    g.globalAlpha = 0.18 + rnd() * 0.32;
    g.fillStyle = rnd() > 0.5 ? pal.dark : pal.light;
    const s = rnd() > 0.85 ? 2 : 1;
    g.fillRect(Math.floor(rnd() * TILE), Math.floor(rnd() * TILE), s, s);
  }
  g.globalAlpha = 1;
}

function blades(g, pal, rnd, count) {
  for (let i = 0; i < count; i++) {
    const x = 1 + rnd() * (TILE - 3), y = 3 + rnd() * (TILE - 5);
    g.globalAlpha = 0.35 + rnd() * 0.4;
    g.strokeStyle = rnd() > 0.6 ? pal.hi : pal.blade;
    g.lineWidth = 1;
    g.beginPath();
    g.moveTo(x, y + 3);
    g.lineTo(x + (rnd() - 0.5) * 2, y - 1 - rnd() * 2);
    g.stroke();
  }
  g.globalAlpha = 1;
}

// The sun comes from the game's own light pass, so the tile itself stays even.
// Any per-tile gradient here would draw a 32px grid across the whole world.
function light(g) {
  g.fillStyle = 'rgba(255,246,214,0.03)';
  g.fillRect(0, 0, TILE, TILE);
}

function drawWater(g, pal, rnd) {
  wash(g, pal, rnd);
  for (let i = 0; i < 4; i++) {
    const y = 4 + i * 7 + rnd() * 2;
    g.globalAlpha = 0.18 + rnd() * 0.14;
    g.strokeStyle = i % 2 ? pal.hi : pal.light;
    g.lineWidth = 1.2;
    g.beginPath();
    g.moveTo(1 + rnd() * 6, y);
    g.quadraticCurveTo(TILE / 2, y - 1.6, TILE - 1 - rnd() * 6, y);
    g.stroke();
  }
  g.globalAlpha = 1;
}

function drawLava(g, pal, rnd) {
  wash(g, pal, rnd);
  for (let i = 0; i < 3; i++) {
    g.globalAlpha = 0.5 + rnd() * 0.3;
    g.strokeStyle = i === 0 ? pal.hi : pal.light;
    g.lineWidth = 1 + rnd();
    g.beginPath();
    let x = rnd() * TILE, y = rnd() * TILE;
    g.moveTo(x, y);
    for (let k = 0; k < 3; k++) {
      x += (rnd() - 0.5) * 14;
      y += (rnd() - 0.5) * 14;
      g.lineTo(x, y);
    }
    g.stroke();
  }
  g.globalAlpha = 1;
}

// Warm flagstones with dark joints, so floors and roads read as painted stone.
function drawStone(g, pal, rnd) {
  g.fillStyle = pal.blade;
  g.fillRect(0, 0, TILE, TILE);
  const rows = 2;
  const rh = TILE / rows;
  for (let r = 0; r < rows; r++) {
    let x = -rnd() * 8;
    while (x < TILE) {
      const w = 9 + rnd() * 10;
      const tone = rnd();
      g.fillStyle = tone > 0.66 ? pal.light : tone > 0.33 ? pal.base : pal.dark;
      g.fillRect(x + 1, r * rh + 1, w - 2, rh - 2);
      g.globalAlpha = 0.35;
      g.fillStyle = pal.hi;
      g.fillRect(x + 1, r * rh + 1, w - 2, 1.5);
      g.globalAlpha = 1;
      x += w;
    }
  }
  speckle(g, pal, rnd, 14);
}

function drawPath(g, pal, rnd) {
  wash(g, pal, rnd);
  speckle(g, pal, rnd, 26);
  for (let i = 0; i < 4; i++) {
    g.globalAlpha = 0.35 + rnd() * 0.25;
    g.fillStyle = pal.blade;
    const x = rnd() * (TILE - 3), y = rnd() * (TILE - 2);
    g.fillRect(x, y, 1 + rnd() * 2, 1 + rnd());
  }
  g.globalAlpha = 1;
}

function drawPlank(g, pal, rnd) {
  wash(g, pal, rnd);
  for (let i = 1; i < 4; i++) {
    g.globalAlpha = 0.35;
    g.fillStyle = pal.blade;
    g.fillRect(0, i * 8 - 1, TILE, 1);
  }
  g.globalAlpha = 0.2;
  g.fillStyle = pal.hi;
  for (let i = 0; i < 4; i++) g.fillRect(0, i * 8 + 1, TILE, 1);
  g.globalAlpha = 1;
  speckle(g, pal, rnd, 8);
}

function drawIce(g, pal, rnd) {
  wash(g, pal, rnd);
  g.globalAlpha = 0.4;
  g.strokeStyle = pal.hi;
  g.lineWidth = 1;
  g.beginPath();
  g.moveTo(3 + rnd() * 4, TILE - 4);
  g.lineTo(TILE / 2, 6 + rnd() * 4);
  g.lineTo(TILE - 4, TILE - 6);
  g.stroke();
  g.globalAlpha = 1;
}

function drawSnow(g, pal, rnd) {
  wash(g, pal, rnd);
  speckle(g, pal, rnd, 12);
  g.globalAlpha = 0.25;
  g.fillStyle = '#ffffff';
  for (let i = 0; i < 3; i++) {
    const x = rnd() * (TILE - 8), y = rnd() * (TILE - 5);
    g.beginPath();
    g.ellipse(x + 4, y + 2, 4 + rnd() * 3, 2 + rnd() * 2, 0, 0, Math.PI * 2);
    g.fill();
  }
  g.globalAlpha = 1;
}

function drawCloud(g, pal, rnd) {
  wash(g, pal, rnd);
  g.globalAlpha = 0.4;
  g.fillStyle = '#ffffff';
  g.beginPath();
  g.arc(9, 12, 6, 0, Math.PI * 2);
  g.arc(19, 15, 7, 0, Math.PI * 2);
  g.arc(24, 9, 4, 0, Math.PI * 2);
  g.fill();
  g.globalAlpha = 1;
}

function drawVoid(g, pal, rnd) {
  wash(g, pal, rnd);
  for (let i = 0; i < 6; i++) {
    g.globalAlpha = 0.2 + rnd() * 0.3;
    g.fillStyle = pal.hi;
    const x = rnd() * TILE, y = rnd() * TILE;
    g.fillRect(x, y, 1, 1 + rnd() * 2);
  }
  g.globalAlpha = 1;
}

function drawScorched(g, pal, rnd) {
  wash(g, pal, rnd);
  speckle(g, pal, rnd, 14);
  for (let i = 0; i < 3; i++) {
    g.globalAlpha = 0.35 + rnd() * 0.3;
    g.fillStyle = pal.hi;
    g.fillRect(rnd() * TILE, rnd() * TILE, 1 + rnd(), 1);
  }
  g.globalAlpha = 1;
}

const cache = new Map();

/**
 * One painted 32px ground tile.
 * @param {number} tile tile type from T
 * @param {number} variant 0..3
 */
export function paintedGround(tile, variant) {
  const key = `${tile}:${variant}`;
  const hit = cache.get(key);
  if (hit) return hit;
  const c = document.createElement('canvas');
  c.width = c.height = TILE;
  const g = c.getContext('2d');
  const name = STYLE[tile] || 'grass';
  const pal = PALETTE[name];
  const rnd = rng(tile * 7919 + variant * 104729 + 13);
  g.imageSmoothingEnabled = true;

  switch (name) {
    case 'water': drawWater(g, pal, rnd); break;
    case 'lava': drawLava(g, pal, rnd); break;
    case 'rock':
    case 'floor': drawStone(g, pal, rnd); break;
    case 'path': drawPath(g, pal, rnd); break;
    case 'plank': drawPlank(g, pal, rnd); break;
    case 'ice': drawIce(g, pal, rnd); break;
    case 'snow': drawSnow(g, pal, rnd); break;
    case 'cloud': drawCloud(g, pal, rnd); break;
    case 'voidstone': drawVoid(g, pal, rnd); break;
    case 'scorched': drawScorched(g, pal, rnd); break;
    default:
      wash(g, pal, rnd);
      speckle(g, pal, rnd, 16);
      if (name === 'grass' || name === 'darkgrass' || name === 'moss' || name === 'deadgrass') {
        blades(g, pal, rnd, 9);
        if (variant % 3 === 0) {
          // A few pale flowers, as in the town paintings.
          for (let i = 0; i < 2; i++) {
            g.globalAlpha = 0.7;
            g.fillStyle = name === 'grass' ? '#f2e8b6' : '#e6d9a2';
            g.fillRect(4 + rnd() * (TILE - 8), 4 + rnd() * (TILE - 8), 2, 2);
          }
          g.globalAlpha = 1;
        }
      }
      break;
  }

  light(g);
  cache.set(key, c);
  return c;
}
