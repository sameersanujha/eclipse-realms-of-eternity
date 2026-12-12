// ===========================================================================
// ECLIPSE - door lore for the buildings in the open world
//
// When the hero stands at the door of one of the world buildings, a small
// panel shows the building's name and two lines about it. Walk away and the
// panel fades. Nothing is shown for towns, the village or the outpost.
//
// The panel is built here in script, so no HTML change is needed.
// ===========================================================================
import { TILE } from './data.js';

const REACH = 1.6; // tiles from the door, about 51 px

let panel = null;
let title = null;
let body = null;
let closeAt = 0; // wall time when the panel should fade out
let held = null; // the building the panel is showing

function build() {
  if (panel) return panel;
  panel = document.createElement('div');
  panel.id = 'doorLore';
  panel.style.cssText = [
    'position:fixed', 'left:50%', 'bottom:96px', 'transform:translateX(-50%)',
    'max-width:min(560px,86vw)', 'padding:10px 14px 12px',
    'background:rgba(12,10,18,0.86)', 'border:1px solid rgba(232,214,168,0.5)',
    'border-radius:10px', 'color:#efe6d0', 'font-family:inherit',
    'font-size:14px', 'line-height:1.35', 'text-align:center',
    'box-shadow:0 8px 24px rgba(0,0,0,0.45)', 'pointer-events:none',
    'opacity:0', 'transition:opacity 160ms ease', 'z-index:40',
  ].join(';');
  title = document.createElement('div');
  title.style.cssText = 'font-weight:700;letter-spacing:.02em;color:#f3d9a0;margin-bottom:3px';
  body = document.createElement('div');
  body.style.cssText = 'opacity:.92';
  panel.appendChild(title);
  panel.appendChild(body);
  document.body.appendChild(panel);
  return panel;
}

function show(b) {
  build();
  if (held !== b) {
    title.textContent = b.name;
    body.textContent = b.lore || '';
    held = b;
  }
  closeAt = performance.now() + 400;
  panel.style.opacity = '1';
}

function hide() {
  if (!panel) return;
  if (performance.now() > closeAt) {
    panel.style.opacity = '0';
    held = null;
  }
}

function nearestDoor(world, px, py) {
  const bs = world.buildings;
  if (!bs || !bs.length) return null;
  let best = null;
  let bestD = REACH * TILE;
  const reach2 = bestD * bestD;
  for (const b of bs) {
    if (!b.world || !b.door) continue;
    // the door tile centre, plus the tile just in front of it
    const dx = (b.door.x + 0.5) * TILE;
    const dy = (b.door.y + 0.5) * TILE;
    const d2 = (px - dx) * (px - dx) + (py - dy) * (py - dy);
    if (d2 < reach2) { bestD = Math.sqrt(d2); best = b; }
  }
  return best;
}

// Called once per frame from the main loop.
export function updateDoorLore(game) {
  if (!game || !game.world || !game.player) { hide(); return; }
  const p = game.player;
  const b = nearestDoor(game.world, p.x, p.y);
  if (b) show(b);
  else hide();
}
