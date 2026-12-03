// THE IMMORTAL — god-tier tuning (see README note in the class definition)
//  hp 10000 · atk 1000 · def 1000 · mana 10000 · luck 1000
//  5% max health and mana per second · revive every 2 minutes
//  V = flight · click the world map (M) = teleport
import { CLASSES, TILE, WORLD_W, WORLD_H } from './data.js';

const cls = CLASSES.find((c) => c.id === 'immortal');
if (cls) {
  Object.assign(cls.stats, { hp: 10000, atk: 1000, def: 1000, mana: 10000, luck: 1000 });
  if (cls.passive) cls.passive.desc = 'Regenerate 5% of max health and mana every second, and rise again every 2 minutes.';
  cls.desc = 'Ten thousand of everything the world calls a limit. Flight, passage and resurrection included.';
}

const [Game, Player, World, UI] = await Promise.all([
  import('./game.js').then((m) => m.Game),
  import('./entities.js').then((m) => m.Player),
  import('./world.js').then((m) => m.World),
  import('./ui.js').then((m) => m.UI),
]);

const G = Game.prototype;

// regeneration — entities.js already restores 1.5% hp and ~2% mana, top up to 5%
const update = G.update;
G.update = function (dt, input) {
  update.call(this, dt, input);
  const p = this.player;
  if (!p || p.classId !== 'immortal') return;
  if (!p.dead) {
    const hpAdd = Math.max(0, p.s.hp * 0.05 - p.s.hp * 0.015);
    const manaAdd = Math.max(0, p.s.mana * 0.05 - (p.s.manaRegen || 0));
    p.hp = Math.min(p.s.hp, p.hp + hpAdd * dt);
    p.mana = Math.min(p.s.mana, p.mana + manaAdd * dt);
    return;
  }
  p.deadTimer = (p.deadTimer || 0) + dt;
  if (p.deadTimer >= 120) {
    p.deadTimer = 0;
    p.reviveTimer = 0;
    this.revivePlayer();
    this.ui.banner('RESURRECTION', 'Two minutes is all death is allowed');
  }
};

// revive instantly when the two-minute cooldown is ready
const kill = G.killPlayer;
G.killPlayer = function () {
  const p = this.player;
  if (p && p.classId === 'immortal' && (!p.reviveTimer || p.reviveTimer <= 0)) {
    p.reviveTimer = 120;
    p.deadTimer = 0;
    p.hp = p.s.hp;
    p.mana = p.s.mana;
    p.iframe = 3;
    p.dead = false;
    this.ui.banner('RESURRECTION', 'Eternity is not finished with you');
    this.addParticleExplosion(p.x, p.y, '#ffe9a8', 80);
    this.audio.sfx('levelup');
    return;
  }
  return kill.call(this);
};

const revive = G.revivePlayer;
G.revivePlayer = function () {
  revive.call(this);
  const p = this.player;
  if (p && p.classId === 'immortal') {
    p.hp = p.s.hp;
    p.mana = p.s.mana;
    p.deadTimer = 0;
    p.iframe = Math.max(p.iframe || 0, 2);
  }
};

// teleport across the world map
G.teleportPlayer = function (tx, ty) {
  const p = this.player;
  if (!p || p.dead || p.classId !== 'immortal') return false;
  let spot = null;
  for (let r = 0; r < 10 && !spot; r++) {
    for (let oy = -r; oy <= r && !spot; oy++) {
      for (let ox = -r; ox <= r && !spot; ox++) {
        const cx = Math.round(tx) + ox, cy = Math.round(ty) + oy;
        if (cx < 2 || cy < 2 || cx >= WORLD_W - 2 || cy >= WORLD_H - 2) continue;
        if (!this.world.solidTile(cx, cy)) spot = { x: cx * TILE + TILE / 2, y: cy * TILE + TILE / 2 };
      }
    }
  }
  if (!spot) return false;
  this.addParticleExplosion(p.x, p.y, '#c48bff', 46);
  p.x = spot.x; p.y = spot.y;
  p.iframe = Math.max(p.iframe, 0.8);
  this.addParticleExplosion(p.x, p.y, '#ffe9a8', 46);
  this.currentBiome = this.world.regionAt(p.x / TILE, p.y / TILE);
  this.ui.refreshHUD();
  this.audio.sfx('dash');
  return true;
};

// flight
Player.prototype.toggleFlight = function () {
  if (this.classId !== 'immortal' || this.dead) return;
  this.flying = !this.flying;
  this.game.audio.sfx('dash');
  this.game.ui.toast(this.flying ? 'Flight open — the world is below you' : 'Flight closed — feet on the ground', this.flying ? 'good' : '');
  this.game.ui.refreshHUD();
};

const move = World.prototype.moveCircle;
World.prototype.moveCircle = function (ent, dx, dy, radius = 10) {
  if (ent && ent.flying) {
    ent.x = Math.min(Math.max(ent.x + dx, TILE * 2), (WORLD_W - 2) * TILE);
    ent.y = Math.min(Math.max(ent.y + dy, TILE * 2), (WORLD_H - 2) * TILE);
    return;
  }
  return move.call(this, ent, dx, dy, radius);
};

// map click = teleport
const bigMap = UI.prototype.renderBigMap;
UI.prototype.renderBigMap = function (wrap) {
  bigMap.call(this, wrap);
  const canvas = wrap.querySelector('#bigMap');
  const game = this.game;
  if (!canvas || !game) return;
  canvas.style.cursor = game.player && game.player.classId === 'immortal' ? 'crosshair' : 'default';
  canvas.onclick = (e) => {
    const p = game.player;
    if (!p || p.dead || p.classId !== 'immortal') return;
    const rect = canvas.getBoundingClientRect();
    const tx = ((e.clientX - rect.left) / rect.width) * WORLD_W;
    const ty = ((e.clientY - rect.top) / rect.height) * WORLD_H;
    if (game.teleportPlayer(tx, ty)) {
      this.closePanels();
      this.toast('Teleported — the map is a door', 'good');
    }
  };
};

const help = UI.prototype.helpMarkup;
UI.prototype.helpMarkup = function () {
  const html = help.call(this);
  const note = '<p><b style="color:#f0d488">The Immortal</b> · <kbd>V</kbd> flight · click the world map to teleport · revives every 2 minutes</p>';
  return html.replace('<h3>The World</h3>', note + '<h3>The World</h3>');
};

window.addEventListener('keydown', (e) => {
  if (e.key.toLowerCase() !== 'v') return;
  const game = window.ECLIPSE && window.ECLIPSE.game;
  const p = game && game.player;
  if (!p || p.dead || p.classId !== 'immortal') return;
  p.toggleFlight();
});
