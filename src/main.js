import { Game } from './game.js';
import './item_factory.js';
import './monster_anim.js';
import './story.js';
import { UI } from './ui.js';
import { Audio } from './audio.js';
import { Renderer } from './render.js';
import { heroFrame, heroAnimState, unitFrame } from './hero-anim.js';
import { WorldMap } from './world_map.js';
import { CLASSES } from './data.js';

const canvas = document.getElementById('game');
const audio = new Audio();
const ui = new UI();
const game = new Game(ui, audio);
ui.setGame(game);
const renderer = new Renderer(canvas, game);

// The world atlas is a full screen of its own (src/world_map.js), not a dialog.
// Route the map entry through it so M opens the atlas and closes it again.
const worldMap = new WorldMap(ui);
const openPanelBase = ui.openPanel.bind(ui);
ui.openPanel = (name) => {
  if (name === 'map') {
    if (ui.activePanel && ui.activePanel !== 'worldmap') ui.closePanels();
    worldMap.toggle();
    return;
  }
  openPanelBase(name);
  if (name === 'pause' && ui.activePanel === 'pause') enhancePausePanel();
};
const closePanelsBase = ui.closePanels.bind(ui);
ui.closePanels = () => { worldMap.close(); closePanelsBase(); };

// ---------------- polish layer: saves, tips, hit-stop ----------------
// These small wrappers sit next to the game loop, so the core modules
// (game.js, ui.js) stay untouched.
const SAVE_KEY_NAME = 'eclipse_save_v1';
const SAVE_VERSION = 2;

// Save: keep the v1 data and add a version, a timestamp and the tip flags.
// Older saves still load; missing fields get safe defaults.
const saveBase = game.save.bind(game);
game.save = () => {
  const before = game.lastSave;
  saveBase();
  const ok = game.lastSave !== before;
  if (ok) {
    try {
      const d = JSON.parse(localStorage.getItem(SAVE_KEY_NAME));
      if (d) {
        d.v = SAVE_VERSION;
        d.savedAt = Date.now();
        d.tipsShown = game.tipsShown || {};
        localStorage.setItem(SAVE_KEY_NAME, JSON.stringify(d));
      }
    } catch { /* keep the save the base wrote */ }
  }
  return ok;
};

const loadBase = game.load.bind(game);
game.load = () => {
  if (!loadBase()) return false;
  try {
    const d = JSON.parse(localStorage.getItem(SAVE_KEY_NAME) || 'null');
    game.tipsShown = (d && d.tipsShown) || {};
  } catch { game.tipsShown = {}; }
  return true;
};

game.saveSummary = () => {
  try {
    const raw = localStorage.getItem(SAVE_KEY_NAME);
    if (!raw) return null;
    const d = JSON.parse(raw);
    if (!d || !d.classId || !d.player) return null;
    return { classId: d.classId, level: d.player.level || 1, playTime: d.player.playTime || 0 };
  } catch { return null; }
};

game.exportSave = () => {
  try { return localStorage.getItem(SAVE_KEY_NAME); } catch { return null; }
};

game.importSave = (text) => {
  try {
    const d = JSON.parse(text);
    if (!d || !d.classId || !d.player) return false;
    localStorage.setItem(SAVE_KEY_NAME, JSON.stringify(d));
    return game.load();
  } catch { return false; }
};

// Continue button: show the class, level and play time from the save.
const showMenuBase = ui.showMenu.bind(ui);
const refreshContinue = () => {
  const btn = document.getElementById('btnContinue');
  if (!btn) return;
  const sum = game.saveSummary();
  btn.disabled = !sum;
  if (sum) {
    const cls = CLASSES.find((c) => c.id === sum.classId);
    btn.textContent = `Continue — ${cls ? cls.name : sum.classId}, level ${sum.level} · ${Math.floor((sum.playTime || 0) / 60)}m`;
  } else {
    btn.textContent = 'Continue';
  }
};
ui.showMenu = () => { showMenuBase(); refreshContinue(); };

ui.exportSave = () => {
  const text = game.exportSave();
  if (!text) { ui.toast('No save to export.', 'bad'); return; }
  const p = game.player;
  const a = document.createElement('a');
  a.href = URL.createObjectURL(new Blob([text], { type: 'application/json' }));
  a.download = `eclipse-save-${p ? p.classId : 'hero'}-lv${p ? p.level : 1}.json`;
  document.body.appendChild(a);
  a.click();
  a.remove();
  setTimeout(() => URL.revokeObjectURL(a.href), 1000);
  ui.toast('Save exported as a file.', 'good');
};

ui.importSave = () => {
  const input = document.createElement('input');
  input.type = 'file';
  input.accept = 'application/json,.json';
  input.addEventListener('change', () => {
    const file = input.files && input.files[0];
    if (!file) return;
    const reader = new FileReader();
    reader.onload = () => {
      if (game.importSave(String(reader.result))) {
        ui.closePanels();
        ui.refreshHUD();
        ui.refreshQuestTracker();
        audio.setBiome(game.currentBiome);
        ui.toast('Save imported. Welcome back.', 'good');
      } else {
        ui.toast('That file is not an Eclipse save.', 'bad');
      }
    };
    reader.readAsText(file);
  });
  input.click();
};

// Pause panel: honest save feedback, Export Save and Import Save buttons.
function enhancePausePanel() {
  const wrap = document.querySelector('#overlays .panel-wrap');
  if (!wrap) return;
  let anchor = wrap.querySelector('[data-act="save"]');
  if (anchor) {
    const fresh = anchor.cloneNode(true);
    anchor.replaceWith(fresh);
    fresh.addEventListener('click', () => {
      const ok = game.save();
      ui.toast(ok ? 'Game saved.' : 'Save failed — browser storage is blocked.', ok ? 'good' : 'bad');
    });
    anchor = fresh;
  }
  if (anchor) {
    const exportBtn = document.createElement('button');
    exportBtn.className = 'btn';
    exportBtn.textContent = 'Export Save';
    exportBtn.addEventListener('click', () => ui.exportSave());
    const importBtn = document.createElement('button');
    importBtn.className = 'btn';
    importBtn.textContent = 'Import Save';
    importBtn.addEventListener('click', () => ui.importSave());
    anchor.insertAdjacentElement('afterend', exportBtn);
    exportBtn.insertAdjacentElement('afterend', importBtn);
  }
  const note = wrap.querySelector('.sys-note');
  if (note) note.textContent = 'Autosaves every 25 seconds and when you leave the tab. Progress is stored in this browser. Export it to keep a copy.';
}

// First-time tips: each one shows once per save, at the moment it helps.
game.tip = (key, html) => {
  if (!game.tipsShown) game.tipsShown = {};
  if (game.tipsShown[key]) return;
  game.tipsShown[key] = true;
  ui.toast(html);
};

const collectItemBase = game.collectItem.bind(game);
game.collectItem = (item) => {
  collectItemBase(item);
  game.tip('loot', 'New gear! Press <b>I</b> to open the satchel and equip it.');
};

function updateTips() {
  const p = game.player;
  if (!p || p.dead) return;
  if (p.kills >= 1) game.tip('kill', 'First kill. Enemies drop gold and gear — walk over the drops to collect them.');
  if (p.skillPoints > 0) game.tip('skill', 'You have an unused skill point. Press <b>C</b> to open the Hero panel.');
  if (p.hp < p.s.hp * 0.3) game.tip('lowhp', 'Low health. Press <b>1</b> to drink a health potion.');
  if (game.world.isVillage(p.x, p.y)) game.tip('village', 'The village is safe. Talk to its people with <b>F</b>. Press <b>M</b> for the world map.');
}

// Hit-stop: a short world freeze on a killing blow or a critical hit.
let hitstop = 0;
const killEnemyBase = game.killEnemy.bind(game);
game.killEnemy = (e, silent) => {
  if (!e.dead) hitstop = Math.max(hitstop, e.isBoss ? 0.16 : 0.07);
  killEnemyBase(e, silent);
};
const floatTextBase = game.floatText.bind(game);
game.floatText = (value, x, y, color, crit) => {
  if (color === '#ffd76a' && crit) hitstop = Math.max(hitstop, 0.035);
  floatTextBase(value, x, y, color, crit);
};

// Per-state hero art: assets/characters/heroes/<hero>/<state>.png when it exists,
// otherwise the original single sprite. Enemies, bosses and NPCs get one image
// each from assets/characters/{enemies,bosses,npcs}/<name>.png. Rendering itself
// is unchanged: anything missing falls back to the old sprite.
const baseSprite = renderer.sprite.bind(renderer);
// Hero art must stay sharp. The state frame packs are about 40 px tall, so they
// blur when drawn at game size; skip anything under HD_FRAME_MIN and draw the HD
// class sprite (assets/sprites/<hero>.png) instead. A sharper frame pack turns
// the animation back on with no other change.
const HD_FRAME_MIN = 96;
// The class sheet drifted by one slot from SPEARMAN on, so each of those files
// holds the art of the class before it (assets/sprites/archer.png shows the
// spearman, and so on). Point each class at the file that really shows it;
// a proper re-slice makes this table unnecessary.
const HERO_SPRITE_ALIAS = {
  spearman: 'archer',
  archer: 'healer',
  healer: 'assassin',
  assassin: 'paladin',
  paladin: 'immortal',
  immortal: 'immortal',
};
renderer.playerSprite = (p) => {
  const frame = heroFrame(p.classId, heroAnimState(p));
  if (frame && frame.naturalHeight >= HD_FRAME_MIN) return frame;
  return HERO_SPRITE_ALIAS[p.classId] || p.classId;
};
renderer.sprite = (key) => (key instanceof HTMLImageElement
  ? (key.complete && key.naturalWidth ? key : null)
  : (unitFrame(key) || baseSprite(key)));

const input = {
  keys: new Set(),
  dashPressed: false,
  mouse: { x: window.innerWidth / 2, y: window.innerHeight / 2, wx: 0, wy: 0, left: false },
  touchMove: { x: 0, y: 0, active: false },
  touchAttack: false,
};
ui.mouse = input.mouse;

let started = false;
ui.showMenu();

// ---------------- menu wiring ----------------
function beginGame(classId, seed) {
  audio.init();
  game.newGame(classId, seed);
  game.tipsShown = {};
  hitstop = 0;
  ui.hideMenu();
  ui.closePanels();
  started = true;
  audio.setBiome(game.currentBiome);
  input.keys.clear();
  input.mouse.left = false;
  game.tip('move', 'Move with <b>WASD</b> and attack with <b>left click</b>. Press <b>Esc</b> for the menu.');
}

document.getElementById('btnNew').addEventListener('click', () => {
  audio.init();
  audio.sfx('toggle');
  ui.showClassSelect();
});
document.getElementById('btnContinue').addEventListener('click', () => {
  audio.init();
  if (game.load()) {
    ui.hideMenu();
    started = true;
    hitstop = 0;
    audio.setBiome(game.currentBiome);
    audio.sfx('quest');
  } else {
    ui.toast('No save found in this browser.', 'bad');
  }
});
document.getElementById('btnBackMenu').addEventListener('click', () => {
  ui.showMenu();
});
document.getElementById('btnRandomSeed').addEventListener('click', () => {
  const n = Math.floor(Math.random() * 999999);
  document.getElementById('seedInput').value = String(n);
});
document.getElementById('btnControls').addEventListener('click', () => {
  audio.init();
  ui.openPanel('help');
});
document.getElementById('btnStart').addEventListener('click', () => {
  if (!ui.classChoice) return;
  const seed = document.getElementById('seedInput').value;
  beginGame(ui.classChoice, seed);
});

// ---------------- input ----------------
window.addEventListener('keydown', (e) => {
  const k = e.key.toLowerCase();
  if (['arrowup', 'arrowdown', 'arrowleft', 'arrowright', ' '].includes(k)) e.preventDefault();
  if (!started) return;
  if (k === 'f5') {
    e.preventDefault();
    const ok = game.save();
    ui.toast(ok ? 'Game saved.' : 'Save failed — browser storage is blocked.', ok ? 'good' : 'bad');
    return;
  }
  if (k === 'escape') {
    if (ui.activePanel) ui.closePanels();
    else if (!game.player.dead) ui.openPanel('pause');
    return;
  }
  if (k === '`' || k === '~') {
    ui.openPanel('admin');
    return;
  }
  if (game.paused) return;
  input.keys.add(k);
  if (k === ' ') input.dashPressed = true;
  if (k === 'q') game.useAbility(0);
  else if (k === 'e') game.useAbility(1);
  else if (k === 'r') game.useAbility(2);
  else if (k === 'f') game.interact();
  else if (k === '1') ui.quickPotion('health');
  else if (k === '2') ui.quickPotion('mana');
  else if (k === 'i' || k === 'tab') { e.preventDefault(); ui.openPanel('inventory'); }
  else if (k === 'c') ui.openPanel('hero');
  else if (k === 'j') ui.openPanel('journal');
  else if (k === 'm') ui.openPanel('map');
  else if (k === 'n') window.ECLIPSE_STORY.openCodex(ui);
});
window.addEventListener('keyup', (e) => {
  input.keys.delete(e.key.toLowerCase());
});
window.addEventListener('blur', () => { input.keys.clear(); input.mouse.left = false; });

canvas.addEventListener('mousemove', (e) => {
  input.mouse.x = e.clientX;
  input.mouse.y = e.clientY;
});
canvas.addEventListener('mousedown', (e) => {
  audio.init();
  const w = renderer.screenToWorld(e.clientX, e.clientY);
  input.mouse.wx = w.x;
  input.mouse.wy = w.y;
  if (e.button === 0 && !game.paused && !game.player?.dead) input.mouse.left = true;
});
window.addEventListener('mouseup', (e) => {
  if (e.button === 0) input.mouse.left = false;
});
canvas.addEventListener('contextmenu', (e) => e.preventDefault());

// ---------------- touch controls ----------------
const tcJoy = document.getElementById('tcJoy');
const tcKnob = document.getElementById('tcKnob');
let joyTouchId = null, joyCenter = null;
function joyMove(cx, cy) {
  if (!joyCenter) return;
  let dx = cx - joyCenter.x, dy = cy - joyCenter.y;
  const max = 46;
  const d = Math.hypot(dx, dy);
  if (d > max) { dx = dx / d * max; dy = dy / d * max; }
  tcKnob.style.transform = `translate(${dx}px, ${dy}px)`;
  input.touchMove.x = dx / max;
  input.touchMove.y = dy / max;
  input.touchMove.active = (Math.hypot(dx, dy) > 4);
}
if (tcJoy) {
  tcJoy.addEventListener('touchstart', (e) => {
    e.preventDefault();
    const t = e.changedTouches[0];
    joyTouchId = t.identifier;
    const r = tcJoy.getBoundingClientRect();
    joyCenter = { x: r.left + r.width / 2, y: r.top + r.height / 2 };
    joyMove(t.clientX, t.clientY);
  }, { passive: false });
  tcJoy.addEventListener('touchmove', (e) => {
    e.preventDefault();
    for (const t of e.changedTouches) {
      if (t.identifier === joyTouchId) joyMove(t.clientX, t.clientY);
    }
  }, { passive: false });
  const endJoy = (e) => {
    for (const t of e.changedTouches) {
      if (t.identifier === joyTouchId) {
        joyTouchId = null; joyCenter = null;
        tcKnob.style.transform = '';
        input.touchMove.active = false;
        input.touchMove.x = 0; input.touchMove.y = 0;
      }
    }
  };
  tcJoy.addEventListener('touchend', endJoy, { passive: false });
  tcJoy.addEventListener('touchcancel', endJoy, { passive: false });
}
function tcBind(id, fn) {
  const el = document.getElementById(id);
  if (!el) return;
  el.addEventListener('touchstart', (e) => { e.preventDefault(); e.stopPropagation(); fn(true); }, { passive: false });
  el.addEventListener('touchend', (e) => { e.preventDefault(); e.stopPropagation(); fn(false); }, { passive: false });
  el.addEventListener('mousedown', (e) => { e.preventDefault(); fn(true); });
  window.addEventListener('mouseup', () => fn(false));
}
tcBind('tcAttack', (down) => { input.touchAttack = down; if (down) input.mouse.left = true; else input.mouse.left = false; });
tcBind('tcDash', (down) => { if (down) input.dashPressed = true; });
const tcInvBtn = document.getElementById('tcInv');
if (tcInvBtn) tcInvBtn.addEventListener('touchstart', (e) => { e.preventDefault(); if (started) ui.openPanel('inventory'); }, {passive:false});
const tcMenuBtn = document.getElementById('tcMenu');
if (tcMenuBtn) tcMenuBtn.addEventListener('touchstart', (e) => { e.preventDefault(); if (started) { if (ui.activePanel) ui.closePanels(); else ui.openPanel('pause'); } }, {passive:false});
function tcAbility(i) { if (started && !game.paused) game.useAbility(i); }
const tcQ = document.getElementById('tcQ'); if (tcQ) tcQ.addEventListener('touchstart', (e)=>{e.preventDefault();tcAbility(0);},{passive:false});
const tcE = document.getElementById('tcE'); if (tcE) tcE.addEventListener('touchstart', (e)=>{e.preventDefault();tcAbility(1);},{passive:false});
const tcR = document.getElementById('tcR'); if (tcR) tcR.addEventListener('touchstart', (e)=>{e.preventDefault();tcAbility(2);},{passive:false});
const tcP1 = document.getElementById('tcP1'); if (tcP1) tcP1.addEventListener('touchstart', (e)=>{e.preventDefault();ui.quickPotion('health');},{passive:false});
const tcP2 = document.getElementById('tcP2'); if (tcP2) tcP2.addEventListener('touchstart', (e)=>{e.preventDefault();ui.quickPotion('mana');},{passive:false});

// show touch controls when touch available
if ('ontouchstart' in window) {
  const tc = document.getElementById('touchControls');
  if (tc) tc.classList.remove('hidden');
}

// ---------------- main loop ----------------
let last = performance.now();
function frame(now) {
  const dt = Math.min(0.05, Math.max(0, (now - last) / 1000));
  last = now;
  if (started && game.world) {
    if (input.touchMove && input.touchMove.active && game.player) {
      input.mouse.wx = game.player.x + input.touchMove.x * 240;
      input.mouse.wy = game.player.y + input.touchMove.y * 240;
    } else {
      const w = renderer.screenToWorld(input.mouse.x, input.mouse.y);
      input.mouse.wx = w.x;
      input.mouse.wy = w.y;
    }
    if (input.touchAttack) input.mouse.left = true;
    if (hitstop > 0) {
      // Hit-stop: the world holds still for a moment after a heavy blow.
      hitstop = Math.max(0, hitstop - dt);
    } else {
      game.update(dt, input);
      updateTips();
    }
    renderer.draw(dt);
    audio.update();
    audio.setBiome(game.currentBiome);
  }
  input.dashPressed = false;
  requestAnimationFrame(frame);
}
requestAnimationFrame(frame);

// Flush the save when the tab is hidden or closed. The 25-second autosave
// alone can lose a few minutes of play.
function flushSave() {
  if (started && game.player && game.world && !game.player.dead) game.save();
}
window.addEventListener('pagehide', flushSave);
document.addEventListener('visibilitychange', () => {
  if (document.visibilityState === 'hidden') flushSave();
});

// expose for debugging in the console without polluting gameplay
window.ECLIPSE = { game, ui, renderer };
if ('serviceWorker' in navigator) {
  window.addEventListener('load', () => {
    navigator.serviceWorker.register('./sw.js').catch(() => {});
  });
}
