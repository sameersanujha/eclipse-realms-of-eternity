// Checks the buildings placed in the open world. Run: node tools/check_world_buildings.mjs
import { World } from '../src/world.js';
import { planWorldBuildings, worldBuildings, WORLD_BUILDING_RANGE, BUILDING_SIZES } from '../src/world_buildings.js';
import { WORLD_W, WORLD_H, T } from '../src/data.js';

const SIZE_SET = new Set(BUILDING_SIZES.map(([w, h]) => `${w}x${h}`));
const ART = new Set(['b1', 'b2', 'b3', 'b4', 'b5', 'b6', 'b7']);
const fail = [];
const say = (ok, msg) => { console.log(`${ok ? 'ok  ' : 'FAIL'} ${msg}`); if (!ok) fail.push(msg); };

const world = new World(1);
planWorldBuildings(world); // the game does this right after the world is built
const list = worldBuildings(world);

say(list.length >= WORLD_BUILDING_RANGE[0] && list.length <= WORLD_BUILDING_RANGE[1],
  `building count ${list.length} is inside 30..49`);

// inside bounds, size legal, name and lore present
let sizesOk = true, namesOk = true, boundsOk = true;
for (const b of list) {
  if (!SIZE_SET.has(`${b.w}x${b.h}`)) sizesOk = false;
  if (!b.name || !b.lore || b.lore.length < 20) namesOk = false;
  if (!ART.has(b.art)) namesOk = false;
  if (b.x < 1 || b.y < 1 || b.x + b.w > WORLD_W - 1 || b.y + b.h > WORLD_H - 1) boundsOk = false;
}
say(sizesOk, 'every footprint is one of the allowed sizes');
say(namesOk, 'every building has a name, lore and a valid art id');
say(boundsOk, 'every building is inside the world bounds with a margin');

// solid walls, walkable door
let wallOk = true, doorOk = true;
for (const b of list) {
  for (let ty = b.y; ty < b.y + b.h; ty++) {
    for (let tx = b.x; tx < b.x + b.w; tx++) {
      const edge = tx === b.x || ty === b.y || tx === b.x + b.w - 1 || ty === b.y + b.h - 1;
      const isDoor = b.door && tx === b.door.x && ty === b.door.y;
      const front = b.door && ty === b.door.y + 1 && tx === b.door.x;
      if (edge && !isDoor && !front && !world.solidTile(tx, ty)) wallOk = false;
    }
  }
  const d = b.door;
  if (!d || !world.inBounds(d.x, d.y) || world.solidTile(d.x, d.y)) doorOk = false;
  const t = world.tileAt(d.x, d.y);
  if (t === T.WATER || t === T.LAVA || t === T.CHASM) doorOk = false;
}
say(wallOk, 'every building is ringed by solid wall tiles (real collision)');
say(doorOk, 'every door is a walkable tile that is not water, lava or chasm');

// no two buildings overlap, and a walk gap between them
let overlap = 0, gapOk = true;
for (let i = 0; i < list.length; i++) {
  for (let j = i + 1; j < list.length; j++) {
    const a = list[i], b = list[j];
    if (a.x < b.x + b.w && a.x + a.w > b.x && a.y < b.y + b.h && a.y + a.h > b.y) overlap++;
    if (a.x - 2 < b.x + b.w && a.x + a.w + 2 > b.x && a.y - 2 < b.y + b.h && a.y + a.h + 2 > b.y) gapOk = false;
  }
}
say(overlap === 0, `no two buildings overlap (${overlap} overlaps)`);
say(gapOk, 'every pair of buildings keeps at least a 2 tile gap');

// not inside or touching a town
let townOk = true;
for (const b of list) {
  for (const t of world.towns) {
    if (b.x < t.x + t.w + 3 && b.x + b.w > t.x - 3 && b.y < t.y + t.h + 3 && b.y + b.h > t.y - 3) townOk = false;
  }
}
say(townOk, 'no building is inside or on top of a town');

// same seed, same layout
const again = new World(1);
planWorldBuildings(again);
const same = JSON.stringify(worldBuildings(again).map((b) => [b.x, b.y, b.name, b.art]))
  === JSON.stringify(list.map((b) => [b.x, b.y, b.name, b.art]));
say(same, 'the same seed builds the same layout every time');

// spread: buildings in several parts of the map, not one clump
const cols = new Set(list.map((b) => Math.floor(b.x / (WORLD_W / 4))));
const rows = new Set(list.map((b) => Math.floor(b.y / (WORLD_H / 2))));
say(cols.size >= 3 && rows.size === 2, `buildings spread across ${cols.size}/4 quarters and ${rows.size}/2 halves`);

console.log(`\n${list.length} buildings, ${fail.length} failed checks`);
console.log(list.map((b) => `${b.name} (${b.kind}) at ${b.x},${b.y} ${b.w}x${b.h} art ${b.art}`).join('\n'));
if (fail.length) process.exitCode = 1;
