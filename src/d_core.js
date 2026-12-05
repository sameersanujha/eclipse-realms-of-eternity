// ECLIPSE — Realms of Eternity: content module (split for reliable publishing)
export const TILE = 32;
export const WORLD_W = 1100;
export const WORLD_H = 660;
export const REGION_W = 275;
export const REGION_H = 330;
export const SAVE_KEY = 'eclipse_save_v1';
export const META_KEY = 'eclipse_meta_v1';

// ---------------- TILES ----------------
export const T = {
  WATER: 0, GRASS: 1, DARKGRASS: 2, MOSS: 3, SAND: 4, SNOW: 5, ICE: 6, SCORCHED: 7,
  DEADGRASS: 8, CLOUD: 9, VOIDSTONE: 10, ROCK: 11, TREE: 12, PINE: 13, WALL: 14,
  FLOOR: 15, LAVA: 16, CRYSTAL: 17, BONE: 18, PATH: 19, CHASM: 20, DEADTREE: 21,
  OBSIDIAN: 22, MUSHROOM: 23, BRIDGE: 24, ALTAR: 25, RUBBLE: 26, LILY: 27, CACTUS: 28,
  EMBER: 29, VOIDGLASS: 30, PLANK: 31,
};

// solid (blocks), slow (<1 = slower), hazard (dps)
export const TILEDEF = [];
TILEDEF[T.WATER] = { name: 'Water', color: '#2c5d80', color2: '#3b7ba4', solid: false, slow: 0.5, hazard: 0, water: true };
TILEDEF[T.GRASS] = { name: 'Grass', color: '#4a7c3f', color2: '#5d9450', solid: false };
TILEDEF[T.DARKGRASS] = { name: 'Dark Grass', color: '#2c4a2f', color2: '#3a5f3d', solid: false };
TILEDEF[T.MOSS] = { name: 'Moss', color: '#3d5a3a', color2: '#4d6d47', solid: false };
TILEDEF[T.SAND] = { name: 'Sand', color: '#c9b075', color2: '#dcc48a', solid: false, slow: 0.9 };
TILEDEF[T.SNOW] = { name: 'Snow', color: '#dfe9f2', color2: '#eef5fa', solid: false, slow: 0.85 };
TILEDEF[T.ICE] = { name: 'Ice', color: '#a8d8ea', color2: '#c8ecf8', solid: false, slow: 1.12 };
TILEDEF[T.SCORCHED] = { name: 'Scorched Earth', color: '#4a3030', color2: '#5d3a34', solid: false };
TILEDEF[T.DEADGRASS] = { name: 'Dead Grass', color: '#57503c', color2: '#6a6248', solid: false };
TILEDEF[T.CLOUD] = { name: 'Cloud Walk', color: '#cddcec', color2: '#e4eefa', solid: false };
TILEDEF[T.VOIDSTONE] = { name: 'Void Stone', color: '#2a2038', color2: '#3a2c50', solid: false };
TILEDEF[T.ROCK] = { name: 'Rock', color: '#5b5b66', color2: '#6e6e7a', solid: true };
TILEDEF[T.TREE] = { name: 'Tree', color: '#244a2c', color2: '#2f5d36', solid: true };
TILEDEF[T.PINE] = { name: 'Pine', color: '#2e5544', color2: '#3a6a54', solid: true };
TILEDEF[T.WALL] = { name: 'Dungeon Wall', color: '#4a4636', color2: '#5c5744', solid: true };
TILEDEF[T.FLOOR] = { name: 'Dungeon Floor', color: '#3a3a44', color2: '#474753', solid: false };
TILEDEF[T.LAVA] = { name: 'Lava', color: '#d1452a', color2: '#f27a3a', solid: false, slow: 0.6, hazard: 18, glow: true };
TILEDEF[T.CRYSTAL] = { name: 'Crystal', color: '#6a4fc0', color2: '#a07ce8', solid: true, glow: true };
TILEDEF[T.BONE] = { name: 'Bone Field', color: '#cfc9a8', color2: '#e0dcc0', solid: false };
TILEDEF[T.PATH] = { name: 'Village Path', color: '#8a7550', color2: '#9d8760', solid: false };
TILEDEF[T.CHASM] = { name: 'Chasm', color: '#12101a', color2: '#1b1826', solid: true };
TILEDEF[T.DEADTREE] = { name: 'Dead Tree', color: '#3b3226', color2: '#4a4030', solid: true };
TILEDEF[T.OBSIDIAN] = { name: 'Obsidian', color: '#241a26', color2: '#33243a', solid: true };
TILEDEF[T.MUSHROOM] = { name: 'Mushrooms', color: '#8a4b6b', color2: '#a86284', solid: false };
TILEDEF[T.BRIDGE] = { name: 'Bridge', color: '#6b5334', color2: '#82663f', solid: false };
TILEDEF[T.ALTAR] = { name: 'Altar', color: '#6a5acd', color2: '#9c8cf0', solid: true, glow: true };
TILEDEF[T.RUBBLE] = { name: 'Rubble', color: '#46424a', color2: '#565261', solid: false };
TILEDEF[T.LILY] = { name: 'Lilies', color: '#3a7a5a', color2: '#4f9a72', solid: false, water: true };
TILEDEF[T.CACTUS] = { name: 'Cactus', color: '#4f7a4a', color2: '#648f5c', solid: true };
TILEDEF[T.EMBER] = { name: 'Embers', color: '#7a3524', color2: '#a04a30', solid: false, glow: true };
TILEDEF[T.VOIDGLASS] = { name: 'Void Glass', color: '#4a3a70', color2: '#6a54a0', solid: false, glow: true };
TILEDEF[T.PLANK] = { name: 'Wooden Floor', color: '#6b5334', color2: '#82663f', solid: false };
