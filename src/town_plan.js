// ===========================================================================
// ECLIPSE — where the loose buildings go in a town
// Pure maths, no drawing: the same town always gives the same list.
// A building first looks for free space inside the town footprint. Only when
// the town is full does it fall back to a ring just outside the wall.
// Roads and the painted shop footprints always stay clear.
// ===========================================================================

export const BUILDING_IDS = ['b1', 'b2', 'b3', 'b4', 'b5', 'b6', 'b7'];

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

// Roads plus the four shop footprints and the two build plots.
export function busyRects(def, townW, townH) {
  const rects = [];
  if (def && def.buildings) {
    for (const b of def.buildings) {
      rects.push({ x: b.x - 0.4, y: b.y - 0.4, w: b.w + 0.8, h: b.h + 0.8 });
    }
  }
  if (def && def.plots) {
    for (const p of def.plots) {
      rects.push({ x: p.x - 0.3, y: p.y - 0.3, w: p.w + 0.6, h: p.h + 0.6 });
    }
  }
  rects.push({ x: 0, y: 9.8, w: townW, h: 2.6 }); // east-west road
  rects.push({ x: 9.8, y: 0, w: 2.6, h: townH }); // north-south road
  return rects;
}

function overlaps(a, b) {
  return a.x < b.x + b.w && a.x + a.w > b.x && a.y < b.y + b.h && a.y + a.h > b.y;
}

export function planTown(town, def) {
  const key = `${town.id}:${town.x},${town.y}`;
  const rnd = { n: seedFrom(key) };
  const blockers = busyRects(def, town.w, town.h);
  const list = [];
  const want = 10 + Math.floor(nextRand(rnd) * 3); // 10 to 12 pictures per town

  const free = (rect) =>
    !blockers.some((b) => overlaps(rect, b)) &&
    !list.some((p) => overlaps(rect, p.rect));

  // A grid of centre points inside the town. Scanning it finds the small
  // grass pockets between the shops far better than blind guessing.
  const slots = [];
  for (let sy = 0.6; sy <= town.h - 0.6; sy += 0.4) {
    for (let sx = 0.6; sx <= town.w - 0.6; sx += 0.4) slots.push([sx, sy]);
  }

  for (let i = 0; i < want; i++) {
    const id = BUILDING_IDS[Math.floor(nextRand(rnd) * BUILDING_IDS.length)];
    let spot = null;

    // 1) Free space inside the town, between the shops and the roads.
    const wTiles = 2.0 + nextRand(rnd) * 0.9; // 2.0 to 2.9 tiles wide
    const hTiles = wTiles * (0.9 + nextRand(rnd) * 0.2);
    const start = Math.floor(nextRand(rnd) * slots.length);
    for (let k = 0; k < slots.length && !spot; k++) {
      const [sx, sy] = slots[(start + k) % slots.length];
      const x = sx + (nextRand(rnd) - 0.5) * 0.3;
      const y = sy + (nextRand(rnd) - 0.5) * 0.3;
      const rect = { x: x - wTiles / 2 - 0.2, y: y - hTiles / 2 - 0.2, w: wTiles + 0.4, h: hTiles + 0.4 };
      // the whole picture must stay inside the town footprint
      if (rect.x < 0.05 || rect.y < 0.05) continue;
      if (rect.x + rect.w > town.w - 0.05 || rect.y + rect.h > town.h - 0.05) continue;
      if (!free(rect)) continue;
      spot = { id, x, y, w: wTiles, h: hTiles, rect, inside: true };
    }

    // 2) No room left: a few houses just outside the wall, as outskirts.
    const outside = list.filter((p) => !p.inside).length;
    for (let tryN = 0; tryN < 160 && !spot && outside < 3; tryN++) {
      const wTiles = 3.6 + nextRand(rnd) * 1.8;
      const hTiles = wTiles * (0.95 + nextRand(rnd) * 0.25);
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
      if (!free(rect)) continue;
      // keep the road out of town clear
      if (y > town.h && x + wTiles / 2 > 9.4 && x - wTiles / 2 < 12.6) continue;
      spot = { id, x, y, w: wTiles, h: hTiles, rect, inside: false };
    }

    if (spot) list.push(spot);
  }

  // Draw far things first, so a lower building covers the one behind it.
  list.sort((a, b) => a.y + a.h - (b.y + b.h));
  return list;
}
