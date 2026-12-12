// ===========================================================================
// ECLIPSE - buildings in the open world
//
// Towns already have their own shops and houses. This puts 30 to 49 more
// buildings across the wilds: hamlets on the road, lone farms, watchtowers,
// shrines and ruins. Placement is seeded, so the same world seed always
// builds the same layout.
//
// Every building is a real part of the world: its outline is made of solid
// wall tiles, its door is a walkable path tile, and its picture (one of the
// seven painted building images the game already ships) is drawn on top by
// town_art.js. Each one also carries a name and a short piece of lore, which
// door_lore.js shows when the hero stands at the door.
// ===========================================================================
import { WORLD_W, WORLD_H, T } from './data.js';
import { mulberry32 } from './utils.js';

// Ground a building may stand on. Anything solid, wet, hot or already built on
// is refused.
const GROUND_OK = new Set([
  T.GRASS, T.DARKGRASS, T.DEADGRASS, T.MOSS,
  T.SAND, T.SNOW, T.SCORCHED, T.ICE, T.BONE, T.RUBBLE, T.CLOUD, T.VOIDSTONE,
]);
// Small margin, in tiles, that must be clear ground around every building, so
// the hero can always walk around it and never gets stuck.
const MARGIN = 1;
// A building may not sit closer than this to a town edge.
const TOWN_CLEAR = 4;
// Two buildings keep at least this many tiles between them.
const SPACING = 3;

const ART = ['b1', 'b2', 'b3', 'b4', 'b5', 'b6', 'b7'];

// Footprint sizes in tiles.
const SIZES = [
  [3, 3], [4, 3], [4, 4], [5, 4], [3, 4], [5, 5], [6, 4], [4, 5],
];

// Kinds of building. Each kind has names and lore lines that share one voice:
// the world broke at the Eclipse, the three factions still argue over it, and
// every ruin or farm remembers that.
const KINDS = [
  { kind: 'cottage', names: ['Hazel Cottage', 'Bramble Rest', 'Stonebrook House', 'Fern Hollow'],
    lore: 'A farm family lives here. They keep a lantern in the window for travellers who lost the road at dusk.' },
  { kind: 'farmstead', names: ['Wheatward Farm', 'Old Marrow Farm', 'Longfurrow', 'Greenbarrow Stead'],
    lore: 'The fields are fenced and the well is deep. Grain from this stead fed Oakhaven through the last hard winter.' },
  { kind: 'barn', names: ['The Red Barn', 'Hollowbeam Barn', 'Rye Loft', 'Threshers Barn'],
    lore: 'Big enough for a cart and four horses. The Riverwardens use it as a waystation when the floods come.' },
  { kind: 'watchtower', names: ['Eastwatch Tower', 'The Grey Spire', 'Hilmoor Watch', 'The Long Sight'],
    lore: 'Built after the Eclipse to watch the roads. The beacon on top has been cold for years, but the stair still holds.' },
  { kind: 'mill', names: ['The Water Mill', 'Ashford Mill', 'Turnwheel Mill'],
    lore: 'The wheel still turns when the stream is high. Its miller swears the water runs warmer since the Eclipse.' },
  { kind: 'shrine', names: ['Shrine of the Quiet Dawn', 'The Wayside Shrine', 'Altar of Lost Names', 'The Stone Prayer'],
    lore: 'Travellers leave a coin or a ribbon here. Nobody agrees which god listens, but the road feels shorter after.' },
  { kind: 'smithy', names: ['Emberhand Smithy', 'The Hammer and Nail', 'Cinder Forge'],
    lore: 'The Emberhand took this forge during the faction wars and never gave it back. The coals have not gone out since.' },
  { kind: 'ruin', names: ['The Fallen Hall', 'Broken Bastion', 'The Sunken Court', 'Old Wall Ruin'],
    lore: 'This stood before the Eclipse. Whatever lived here walked out one morning and never came back.' },
  { kind: 'hermit', names: ['The Hermits Hut', 'Moss Roof Hut', 'The Quiet Cabin'],
    lore: 'A hermit reads the sky here and writes down what it says. The pages are nailed to the walls, out of order.' },
  { kind: 'hamlet', names: ['Three Chimneys', 'Wellhollow', 'Bramble Cross', 'Little Mirefall'],
    lore: 'A handful of houses around one well. They share a fire, a bull and a very old argument about the boundary.' },
  { kind: 'tavern', names: ['The Drowned Lantern', 'The Copper Kettle', 'The Broken Wheel', 'The Last Mile'],
    lore: 'Ale, stew and news from four roads. The Ashen Covenant recruit here, and the innkeeper charges them double.' },
  { kind: 'chapel', names: ['Chapel of the Dim Star', 'The Small Chapel', 'Starfall Chapel'],
    lore: 'The bell is cracked, so it is rung with a hammer. Services happen when the sky is clear, which is rare now.' },
  { kind: 'lodge', names: ['Hunters Lodge', 'The Pine Lodge', 'Trapline Lodge'],
    lore: 'Pelts, arrows and a map of the good trails. The hunters here do not go north of the ridge after dark.' },
  { kind: 'storehouse', names: ['The Long Store', 'Salt House', 'Winter Hold'],
    lore: 'Salt, grain and iron, kept dry for a siege that never came. The key is held by three families, each with one part.' },
  { kind: 'beekeeper', names: ['Clover Hives', 'The Bee Yard', 'Honey Down'],
    lore: 'The hives are painted with the old signs. The bees are calm here, even when the sky turns the colour of rust.' },
];

// How many buildings the plan tries to place. The owner asked for 30 to 49.
const TARGET = 45;
// How many random spots to try before giving up.
const ATTEMPTS = 20000;

function openSide(world, x, y, w, h) {
  // Which side of the footprint has open ground right in front of it. The door
  // goes there, so the hero walks in from the open side and never into a wall.
  const sides = [
    ['s', x + (w >> 1), y + h],
    ['n', x + (w >> 1), y - 1],
    ['e', x + w, y + (h >> 1)],
    ['w', x - 1, y + (h >> 1)],
  ];
  let best = 's';
  let bestCount = -1;
  for (const [side, tx, ty] of sides) {
    let count = 0;
    for (let d = 0; d < 3; d++) {
      const cx = side === 'e' ? tx + d : side === 'w' ? tx - d : tx;
      const cy = side === 's' ? ty + d : side === 'n' ? ty - d : ty;
      if (!world.inBounds(cx, cy)) break;
      if (world.solidTile(cx, cy)) break;
      const t = world.tileAt(cx, cy);
      if (t === T.WATER || t === T.LAVA || t === T.CHASM) break;
      count++;
    }
    if (count > bestCount) { bestCount = count; best = side; }
  }
  return best;
}

function nearTown(world, x, y, w, h) {
  const towns = world.towns || [];
  for (const t of towns) {
    if (x < t.x + t.w + TOWN_CLEAR && x + w > t.x - TOWN_CLEAR
      && y < t.y + t.h + TOWN_CLEAR && y + h > t.y - TOWN_CLEAR) return true;
  }
  return false;
}

function hitsBuilding(world, x, y, w, h) {
  for (const b of world.buildings) {
    if (x - SPACING < b.x + b.w && x + w + SPACING > b.x
      && y - SPACING < b.y + b.h && y + h + SPACING > b.y) return true;
  }
  return false;
}

function groundClear(world, x, y, w, h) {
  // The footprint plus the margin. Every tile must be plain walkable ground.
  for (let ty = y - MARGIN; ty < y + h + MARGIN; ty++) {
    for (let tx = x - MARGIN; tx < x + w + MARGIN; tx++) {
      if (!world.inBounds(tx, ty)) return false;
      if (!GROUND_OK.has(world.tileAt(tx, ty))) return false;
      if (world.solidTile(tx, ty)) return false;
    }
  }
  return true;
}

export function planWorldBuildings(world, target = TARGET) {
  const rnd = mulberry32((world.seed ^ 0x5eed1e55) >>> 0);
  const placed = [];
  let tries = 0;
  while (placed.length < target && tries < ATTEMPTS) {
    tries++;
    const [w, h] = SIZES[Math.floor(rnd() * SIZES.length)];
    const x = 2 + Math.floor(rnd() * (WORLD_W - w - 4));
    const y = 2 + Math.floor(rnd() * (WORLD_H - h - 4));
    if (nearTown(world, x, y, w, h)) continue;
    if (hitsBuilding(world, x, y, w, h)) continue;
    if (!groundClear(world, x, y, w, h)) continue;

    const side = openSide(world, x, y, w, h);
    const kind = KINDS[placed.length % KINDS.length];
    const name = kind.names[(placed.length * 7 + 3) % kind.names.length];
    const art = ART[Math.floor(rnd() * ART.length)];
    const door = world.addBuilding(name, x, y, w, h, side);
    const rec = world.buildings[world.buildings.length - 1];
    rec.kind = kind.kind;
    rec.art = art;
    rec.lore = kind.lore;
    rec.world = true;
    rec.door = door;
    placed.push(rec);
  }
  return placed;
}

// world.js calls this once, right after the world is generated. Placement is
// owned by town_art.js, which runs the planner as the world is built, so this
// stays empty: a second plan here would only sit on top of the first.
export function placeWorldBuildings() {}

// The buildings the lore panel and the check script read, without touching the
// rest of world.buildings (towns and the outpost live there too).
export function worldBuildings(world) {
  return (world.buildings || []).filter((b) => b.world);
}

// A short entry for each town, shown the first time the hero walks in. game.js
// reads this at the town banner.
export const TOWN_LORE = {
  oakhaven: { short: 'The green heart of the world. All three factions still sit at one table here.' },
  mirefall: { short: 'Half on stilts above the marsh. The Riverwardens keep their records here.' },
  sunspire: { short: 'Stone and shade around a well that never runs dry.' },
  winterhearth: { short: 'Long houses and one fire that has not gone out in living memory.' },
  cinderhold: { short: 'Burnt ground and cold iron. The Emberhand will not give this town up.' },
};

export const WORLD_BUILDING_TARGET = TARGET;
export const WORLD_BUILDING_RANGE = [30, 49];
export { SIZES as BUILDING_SIZES, KINDS as BUILDING_KINDS };
