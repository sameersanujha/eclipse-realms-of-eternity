// Animated monster sheets, installed without editing the minified renderer.
//
// Each state is one spritecanvas.com export: a fixed 8-column grid, cell size
// read from the image itself, pivot at the feet (0.4966 / 0.8797 of the cell).
// Art lives at assets/characters/enemies/<name>/<state>.webp. Anything missing
// falls through to the single still sprite the game already draws, so a monster
// without a sheet folder looks exactly as it did before.
//
// Renderer.prototype.drawEnemy records the frame it wants, then drawSprite
// (called by drawEnemy inside the same transform) paints that frame instead of
// the still image. The frame is cleared on every enemy draw so nothing leaks
// into the next sprite.
//
// Per-state sheet metadata is copied from the export JSON:
//   idle 21f @5fps loop, walk 21f @12fps loop, attack 26f @16fps,
//   hurt 10f @18fps, death 19f @14fps; cell 298x291, pivot (148, 256).

import { Renderer } from './render.js';

const COLS = 8;
const PIVOT_Y = 0.8797;
const FEET = 2; // drawSprite's baseline: the sprite's bottom edge sits at y + 2

// The game's own attackAnim runs out in ~0.3s, which would cut a one-shot sheet
// short, so attack/hurt hold for a minimum time once started.
const HOLD = { attack: 560, hurt: 300 };

const SHEETS = {
  // scale makes up for the sheet's cell headroom: the figure fills ~59% of its
  // cell, so this draws the goblin at the height of the old static sprite.
  goblin: {
    scale: 1.45,
    idle: { frames: 21, fps: 5, loop: true },
    walk: { frames: 21, fps: 12, loop: true },
    attack: { frames: 26, fps: 16, loop: false },
    hurt: { frames: 10, fps: 18, loop: false },
    death: { frames: 19, fps: 14, loop: false },
  },
};

const cache = new Map(); // "<name>/<state>" -> { img, ready }

function sheetImg(name, state) {
  const key = `${name}/${state}`;
  let slot = cache.get(key);
  if (!slot) {
    const img = new Image();
    img.decoding = 'async';
    img.alt = '';
    slot = { img, ready: false };
    img.onload = () => { slot.ready = img.naturalWidth > 0; };
    img.src = `assets/characters/enemies/${name}/${state}.webp`;
    cache.set(key, slot);
  }
  return slot.ready ? slot.img : null;
}

export function preloadMonsterArt() {
  for (const name of Object.keys(SHEETS)) {
    for (const state of Object.keys(SHEETS[name])) sheetImg(name, state);
  }
}

// Which animation an enemy is in, using flags the entity already carries.
function monsterState(e, now) {
  if (e.dead) return 'death';
  if (e._monState && HOLD[e._monState] && now - e._monT < HOLD[e._monState]) {
    return e._monState;
  }
  if (e.hitFlash > 0) return 'hurt';
  if (e.attackAnim > 0) return 'attack';
  if (Math.abs(e.vx || 0) + Math.abs(e.vy || 0) > 1) return 'walk';
  return 'idle';
}

function currentFrame(e, name, now) {
  const spec = SHEETS[name];
  if (!spec) return null;
  const state = monsterState(e, now);
  const anim = spec[state];
  if (!anim) return null;
  if (e._monState !== state) { e._monState = state; e._monT = now; }
  const img = sheetImg(name, state);
  if (!img) return null;

  const rows = Math.ceil(anim.frames / COLS);
  const sw = img.naturalWidth / COLS;
  const sh = img.naturalHeight / rows;
  if (e._monPhase === undefined) {
    // stagger the goblins so a crowd does not march in lockstep
    e._monPhase = Math.abs(Math.round(e.x * 3 + e.y * 7)) % 6;
  }
  let f = Math.floor(((now - e._monT) * anim.fps) / 1000) + e._monPhase;
  f = anim.loop
    ? ((f % anim.frames) + anim.frames) % anim.frames
    : Math.min(f, anim.frames - 1);
  return {
    img, name, state,
    sx: (f % COLS) * sw,
    sy: Math.floor(f / COLS) * sh,
    sw, sh,
  };
}

// Same transform contract as Renderer.drawSprite: (x, y) is the translate
// point, h the drawn height, o the same options (facing, flash, rare, ghost).
function drawFrame(ctx, fr, x, y, h, o) {
  const mult = (SHEETS[fr.name] && SHEETS[fr.name].scale) || 1;
  const hh = h * mult;
  const scale = hh / (PIVOT_Y * fr.sh);
  const w = fr.sw * scale;
  const cellH = fr.sh * scale;
  ctx.save();
  ctx.translate(x + (o.lunge || 0) * (o.facing || 1), y);
  // These sheets are authored facing left, while the game's facing = +1 means
  // "facing right", so mirror once to line up with the static art.
  ctx.scale(-1, 1);
  if (o.facing === -1) ctx.scale(-1, 1);
  ctx.globalAlpha = o.alpha === undefined ? 1 : o.alpha;
  if (o.flash) ctx.filter = 'brightness(2.3) saturate(0.25)';
  else if (o.rare) ctx.filter = 'sepia(.7) saturate(2.4) brightness(1.16)';
  else if (o.ghost) ctx.globalAlpha *= 0.82;
  ctx.drawImage(fr.img, fr.sx, fr.sy, fr.sw, fr.sh, -w / 2, FEET - hh, w, cellH);
  ctx.filter = 'none';
  ctx.restore();
}

const proto = Renderer.prototype;
if (!proto.monsterAnim) {
  const drawEnemy = proto.drawEnemy;
  const drawSprite = proto.drawSprite;

  proto.drawEnemy = function (ctx, e) {
    this._monFrame = null;
    if (e && !e.isBoss) {
      const name = this.enemySprite(e);
      if (name && SHEETS[name]) this._monFrame = currentFrame(e, name, performance.now());
    }
    return drawEnemy.call(this, ctx, e);
  };

  proto.drawSprite = function (ctx, name, x, y, h, o) {
    const fr = this._monFrame;
    this._monFrame = null;
    if (fr && fr.name === name) {
      drawFrame(ctx, fr, x, y, h, o || {});
      return true;
    }
    return drawSprite.call(this, ctx, name, x, y, h, o);
  };

  proto.monsterAnim = true;
}

preloadMonsterArt();
