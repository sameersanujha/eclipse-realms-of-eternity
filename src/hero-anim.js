// Hero animation frames.
//
// Drop state art at assets/characters/heroes/<heroId>/<state>.png and the
// renderer uses it automatically. Any state that has no file falls back to the
// hero's static sprite (assets/sprites/<heroId>.png), so the game keeps
// rendering exactly as before until frames are added. Nothing is requested
// until a state is first drawn, and a miss is remembered so each missing file
// is only fetched once.
//
// heroId is the class id used everywhere else in the game (mage, druid,
// soldier, skeleton, necromancer, demon, spearman, archer, healer, assassin,
// immortal, ...).

export const HERO_STATES = [
  'idle', 'walk', 'run', 'jump', 'attack', 'special', 'ultimate', 'hurt', 'death',
];

const frames = new Map(); // "<heroId>/<state>" -> { img, status }

function entry(heroId, state) {
  const key = `${heroId}/${state}`;
  let slot = frames.get(key);
  if (!slot) {
    const img = new Image();
    img.decoding = 'async';
    img.alt = '';
    slot = { img, status: 'loading' };
    img.onload = () => { slot.status = img.naturalWidth ? 'ready' : 'missing'; };
    img.onerror = () => { slot.status = 'missing'; };
    img.src = `assets/characters/heroes/${heroId}/${state}.png`;
    frames.set(key, slot);
  }
  return slot;
}

// The Image for this hero state, or null when it is missing or still loading
// (the caller then draws the static sprite instead).
export function heroFrame(heroId, state) {
  if (!heroId) return null;
  const wanted = HERO_STATES.includes(state) ? state : 'idle';
  const slot = entry(heroId, wanted);
  if (slot.status === 'ready') return slot.img;
  if (wanted === 'idle' || slot.status === 'loading') return null;
  const idle = entry(heroId, 'idle');
  return idle.status === 'ready' ? idle.img : null;
}

// Which frame a player entity is in right now. Uses state the game already
// tracks, so no game logic has to change.
export function heroAnimState(p) {
  if (!p) return 'idle';
  if (p.dead) return 'death';
  if (p.hitFlash > 0) return 'hurt';
  if (p.attackAnim > 0) return 'attack';
  if (p.dashTime > 0) return 'run';
  if (Math.abs(p.vx || 0) + Math.abs(p.vy || 0) > 1) return 'walk';
  return 'idle';
}
