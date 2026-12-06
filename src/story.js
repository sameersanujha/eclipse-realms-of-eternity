// ECLIPSE — Realms of Eternity
// The story layer. It does not rewrite the game: it extends the running classes,
// the same way item_factory.js extends Game and monster_anim.js extends Renderer.
//
// What lives here:
//   · registration of the 37 main missions, 70 side quests and the Immortal quest
//   · the 24 named locations, discovery, and the HUD location plate
//   · story NPCs, the Seal altars and the inscriptions placed on the terrain
//   · branching dialogue with class-specific lines
//   · letterboxed cinematics
//   · the seven Seals, the Mark of Eternity, chapters and consequences
//   · the codex panel (chapters · seals · places · lore)
//   · story save/load, keyed by world seed

import {
  QUESTS, BIOMES, TILE, REGION_W, REGION_H,
} from './data.js';
import { Game } from './game.js';
import { UI } from './ui.js';
import { Player, Boss, enemyType } from './entities.js';
import { STORY_QUESTS, SIDE_QUESTS, IMMORTAL_QUEST, QUEST_STORY_BY_ID } from './d_missions.js';
import {
  SEALS, LOCATIONS, LOCATION_BY_ID, STORY_NPCS, NPC_BY_ID, INSCRIPTIONS,
  CHAPTERS, ENDINGS, SEAL_TRIALS, CLASS_STORY,
} from './d_story.js';

const STORY_KEY = 'eclipse_story_v1';
const GUARD = Symbol.for('eclipse.story.hooks');

// =====================================================================
// 1. Register all story content in the existing quest table
// =====================================================================
for (const q of [...STORY_QUESTS, ...SIDE_QUESTS, IMMORTAL_QUEST]) {
  if (!QUESTS.some((x) => x.id === q.id)) QUESTS.push(q);
}

// ---------------------------------------------------------------------
// class questlines — one personal three-step line for every playable class
// ---------------------------------------------------------------------
const CLASS_MENTOR = {
  mage: 'seer_yune', druid: 'lira', soldier: 'captain_rooke', skeleton: 'clerk_vexa',
  necromancer: 'clerck_vexa', demon: 'smith_kara', spearman: 'captain_rooke', archer: 'lira',
  healer: 'elder_maren', assassin: 'mags', immortal: 'seer_yune',
};
const CLASS_LOCATION = {
  mage: 'ancient_shrine', druid: 'whispering_woods', soldier: 'eclipse_capital', skeleton: 'undead_kingdom',
  necromancer: 'graveyard', demon: 'lava_caves', spearman: 'bandit_crossroads', archer: 'whispering_woods',
  healer: 'greenheart', assassin: 'bandit_crossroads', immortal: 'nexus_abyss',
};

const T = (npc, label) => ({ type: 'talk', npc, count: 1, label });
const K = (biome, count, label) => ({ type: 'kill', biome, count, label });
const V = (location, label) => ({ type: 'visit', location, count: 1, label });

export const CLASS_QUESTLINES = [];
for (const [cls, flavour] of Object.entries(CLASS_STORY)) {
  const mentor = NPC_BY_ID[CLASS_MENTOR[cls] === 'clerck_vexa' ? 'clerk_vexa' : CLASS_MENTOR[cls]] || NPC_BY_ID.elder_maren;
  const place = CLASS_LOCATION[cls] || 'greenheart';
  const line = [
    {
      id: `cq_${cls}_1`, type: 'side', classId: cls, chapter: 'class', name: `${flavour.title} — The Summons`,
      desc: `${flavour.line} ${mentor.name} has something to say about it.`,
      location: mentor.at, npcs: [mentor.id], objectives: [T(mentor.id, `Speak with ${mentor.name}`)],
      rewards: { xp: 140, gold: 120 }, next: `cq_${cls}_2`,
    },
    {
      id: `cq_${cls}_2`, type: 'side', classId: cls, chapter: 'class', name: `${flavour.title} — The Proof`,
      desc: `Nothing is given to a ${cls} in this world. Take it out of the things that would take it from you.`,
      location: place, objectives: [K(1, 12, 'Prove the class in the field'), V(place, 'Reach the place it asks for')],
      rewards: { xp: 320, gold: 240 }, next: `cq_${cls}_3`,
    },
    {
      id: `cq_${cls}_3`, type: 'side', classId: cls, chapter: 'class', name: `${flavour.title} — The Name`,
      desc: `${flavour.passive} is not a reward. It is what you always were, finally named out loud.`,
      location: 'ancient_shrine', objectives: [V('ancient_shrine', 'Present yourself at the shrine')],
      rewards: { xp: 480, gold: 380, items: [{ item: { tier: 3, rarity: 'epic' } }] },
    },
  ];
  CLASS_QUESTLINES.push(...line);
}
for (const q of CLASS_QUESTLINES) {
  if (!QUESTS.some((x) => x.id === q.id)) QUESTS.push(q);
}

// ---------------------------------------------------------------------
// locations on the terrain
// ---------------------------------------------------------------------
export function locationPixel(world, loc) {
  if (loc.atVillage) {
    return { x: world.village.cx, y: world.village.cy };
  }
  const biome = BIOMES[loc.biome];
  const col = biome.col, row = biome.row;
  const tx = col * REGION_W + loc.fx * REGION_W;
  const ty = row * REGION_H + loc.fy * REGION_H;
  return { x: tx * TILE, y: ty * TILE };
}

export function realmOf(loc) {
  return loc.realm;
}

// ---------------------------------------------------------------------
// state
// ---------------------------------------------------------------------
function freshState() {
  return {
    chapter: 'prologue', chapterIndex: 0, introShown: false,
    mark: false, ending: null,
    seals: {}, discovered: {}, lore: {}, quests: {}, talked: {}, bosses: {},
  };
}

let memory = (() => { try { return JSON.parse(localStorage.getItem(STORY_KEY)) || {}; } catch { return {}; } })();
let state = freshState();
let stateSeed = null;

function seedKey(game) { return String(game.seed || 0); }

function bindState(game) {
  const key = seedKey(game);
  stateSeed = key;
  const saved = memory[key] || null;
  state = saved ? { ...freshState(), ...saved } : freshState();
}

function persist() {
  if (stateSeed === null) return;
  memory[stateSeed] = state;
  memory.__last = state;
  try { localStorage.setItem(STORY_KEY, JSON.stringify(memory)); } catch { /* ignore */ }
}

// =====================================================================
// 2. Cast: story NPCs, seal altars, inscriptions
// =====================================================================
function storyActor(kind, ref, loc, world) {
  const base = locationPixel(world, loc);
  let x = base.x, y = base.y;
  if (kind === 'npc') {
    const npc = NPC_BY_ID[ref];
    x = base.x + (npc.ox || 0) * TILE;
    y = base.y + (npc.oy || 0) * TILE;
  } else if (kind === 'seal') {
    y = base.y - 1.5 * TILE;
  } else {
    x = base.x + 1.5 * TILE;
    y = base.y + 1.2 * TILE;
  }
  return { x, y };
}

function makeNpcActor(game, npc) {
  const loc = LOCATION_BY_ID[npc.at] || LOCATION_BY_ID.greenheart;
  const { x, y } = storyActor('npc', npc.id, loc, game.world);
  return {
    id: 'story_' + npc.id, story: 'npc', storyId: npc.id,
    name: npc.name, role: npc.role, emoji: npc.emoji, color: npc.color,
    x, y, baseX: x, baseY: y, home: { x, y }, wander: 0,
  };
}

function makeSealActor(game, seal) {
  const loc = LOCATION_BY_ID[seal.location] || LOCATION_BY_ID.greenheart;
  const { x, y } = storyActor('seal', seal.id, loc, game.world);
  return {
    id: 'sealaltar_' + seal.id, story: 'seal', sealId: seal.id,
    name: 'Seal Altar — ' + seal.name, role: 'An ancient binding', emoji: '🌀',
    color: seal.color, x, y,
  };
}

function makeLoreActor(game, lore) {
  const loc = LOCATION_BY_ID[lore.at] || LOCATION_BY_ID.greenheart;
  const { x, y } = storyActor('lore', lore.id, loc, game.world);
  return {
    id: 'lore_' + lore.id, story: 'lore', loreId: lore.id,
    name: 'Inscription — ' + lore.title, role: 'Weathered stone', emoji: '📜',
    color: '#b8b0a0', x, y,
  };
}

function installCast(game) {
  if (!game.world) return;
  game.npcs = game.npcs.filter((n) => !n.story);
  for (const npc of STORY_NPCS) game.npcs.push(makeNpcActor(game, npc));
  for (const seal of SEALS) game.npcs.push(makeSealActor(game, seal));
  for (const lore of INSCRIPTIONS) game.npcs.push(makeLoreActor(game, lore));
  const abyss = LOCATION_BY_ID.nexus_abyss;
  const spot = locationPixel(game.world, abyss);
  game.npcs.push({
    id: 'empty_throne', story: 'ending', name: 'The Empty Throne', role: 'The last decision',
    emoji: '🌀', color: '#c48bff', x: spot.x, y: spot.y + 1.4 * TILE,
  });
}

// =====================================================================
// 3. Cinematics
// =====================================================================
const CINEMATICS = {
  intro: {
    title: 'THE FIRST ECLIPSE',
    subtitle: 'A thousand years before you were born',
    color: '#c48bff',
    lines: [
      'Seven Guardians kept seven Seals, and the Seals kept the world. This was the arrangement, and it was never written down, because writing it down would have meant admitting it could be broken.',
      'The Guardian of the Empty Throne was called Nexus. He read the arrangement and asked the only question nobody had an answer for: a lock that keeps the world safe also keeps the world inside.',
      'He opened the seventh Seal. The sun did not set that day; it simply stopped being asked to rise. The other Guardians called it betrayal, and then they called it the First Eclipse, and then they were dead.',
      'A thousand years passed. The Seals were rebuilt, badly, by people who did not know what they were rebuilding.',
      'The Eclipse has returned. Greenheart is awake, and something in the woods has started counting.',
    ],
  },
  mark: {
    title: 'THE MARK OF ETERNITY',
    subtitle: 'The Ancient Tree Shrine answers',
    color: '#f0d060',
    lines: [
      'The stone bowl fills with light that has nothing to do with the sun.',
      'It does not ask your name. It asks whether you understand that a promise is a debt, and it does not wait for an answer it likes.',
      'Something old and patient settles behind your ribs. From now on, every Seal in the world will know exactly where you are.',
      'Seer Yune exhales. "There," she says. "Now the forest is afraid of you instead of the other way round. Do not waste it."',
    ],
  },
  ch1: {
    title: 'CHAPTER I',
    subtitle: 'The Shattered Kingdom',
    color: '#d8b45a',
    lines: [
      'The road to the Eclipse Capital is paved with the grain of three villages that no longer exist.',
      'The Regency has been selling silence for eleven years. It is very good at it. It has never once been asked to explain the price.',
      'Somewhere under the white towers, a ledger is waiting for a hand that is not wearing a signet ring.',
    ],
  },
  chapter2: {
    title: 'CHAPTER II', subtitle: 'Sands of the Forgotten', color: '#e0b050',
    lines: ['The Golden Expanse sells water, salt and rumours, in that order of honesty.', 'A god fell here. The sand has been keeping his wings polished ever since, which is not the same as respecting him.'],
  },
  chapter3: {
    title: 'CHAPTER III', subtitle: 'The Kingdom of the Dead', color: '#d8d4c0',
    lines: ['The dead have a tax office and it is open at all hours.', 'Your name is in the census. The date beside it has not happened yet, which the clerk considers a filing success.'],
  },
  chapter4: {
    title: 'CHAPTER IV', subtitle: 'The Frozen Prophecy', color: '#a8d8ff',
    lines: ['The ice does not keep secrets. It keeps appointments.', 'A garrison has stood to attention for eleven years, waiting for orders that stopped being sent.'],
  },
  chapter5: {
    title: 'CHAPTER V', subtitle: 'The Infernal War', color: '#ff7a3a',
    lines: ['The Demon Realm was never corrupted. It was contracted.', 'Somewhere in the ash there is a payroll with your world listed as a line item.'],
  },
  chapter6: {
    title: 'CHAPTER VI', subtitle: 'The Last Guardian', color: '#e0b040',
    lines: ['Aethron signed the contract that hired the Legion. Either the Guardian betrayed the world, or someone has been borrowing his hand.', 'There is only one way to ask him.'],
  },
  final: {
    title: 'FINAL CHAPTER', subtitle: 'The Eternal Eclipse', color: '#c48bff',
    lines: ['Seven Seals. One empty throne. The Mark is no longer asking you to be a hero.', 'It is asking you what the world is for.'],
  },
  ending_restore: {
    title: 'THE RESTORED DAWN', subtitle: 'One of three endings', color: '#f0d488',
    lines: ['You set the Seals back into the world and the sun returns, badly at first, then all at once.',
      'Aethron is spent and grateful. He asks you, gently, to leave the throne room and never come back, and you do, because he has earned the right to be asked.',
      'Greenheart names a road after you. The woods sing. They get the tune wrong for a year and nobody minds.'],
  },
  ending_sever: {
    title: 'THE SEVERED SKY', subtitle: 'One of three endings', color: '#c48bff',
    lines: ['You break the last Seal with your own hands and the sky opens for good.',
      'No more cages. No more Guardians. No more promises kept by force. The world is free, unlit, and entirely yours to survive.',
      'Children are born who do not believe the sun was ever real. They are right, and they are still alive, and that is the argument Nexus never finished.'],
  },
  ending_become: {
    title: 'THE ETERNAL ECLIPSE', subtitle: 'One of three endings', color: '#7a5aa5',
    lines: ['You take the empty throne and the Mark finishes what Nexus started.',
      'You are the last Guardian and the only law. Nobody will ever open a door you have closed, and nobody will ever be asked again.',
      'Somewhere in the dark, a village elder tells a child that the sun is late. The child asks who is keeping it.'],
  },
};

let cinematicActive = false;

export function playCinematic(game, key, onDone) {
  const data = CINEMATICS[key];
  if (!data) { if (onDone) onDone(); return; }
  if (cinematicActive) { if (onDone) onDone(); return; }
  cinematicActive = true;
  const wasPaused = game.paused;
  game.paused = true;

  const wrap = document.createElement('div');
  wrap.id = 'story-cinematic';
  wrap.style.cssText = 'position:fixed;inset:0;z-index:9000;background:#05060a;display:flex;flex-direction:column;justify-content:center;align-items:center;padding:8vh 6vw;cursor:pointer;font-family:inherit';
  wrap.innerHTML = `
    <div style="max-width:900px;width:100%">
      <div style="letter-spacing:.32em;font-size:12px;color:${data.color};opacity:.85">${data.title}</div>
      <div style="font-size:26px;color:#f0e8d0;margin:6px 0 26px;letter-spacing:.04em">${data.subtitle}</div>
      <div id="cine-text" style="font-size:17px;line-height:1.75;color:#d8d2c0;min-height:5.4em;white-space:pre-wrap">${' '}</div>
      <div style="display:flex;justify-content:space-between;margin-top:34px;font-size:12px;color:#7a7466;letter-spacing:.14em">
        <span id="cine-count"></span><span>CLICK OR PRESS ESC TO SKIP</span>
      </div>
    </div>`;
  document.getElementById('app').appendChild(wrap);

  const textEl = wrap.querySelector('#cine-text');
  const countEl = wrap.querySelector('#cine-count');
  let index = 0, typed = 0, raf = null, done = false, skipType = false;

  function finish() {
    if (done) return;
    done = true;
    if (raf) clearInterval(raf);
    wrap.remove();
    cinematicActive = false;
    // Only stay paused if a panel is genuinely open; a cinematic that began during
    // new-game (while the menu still held the game paused) must hand control back.
    game.paused = wasPaused && !!(game.ui && game.ui.activePanel);
    if (onDone) onDone();
  }

  function line() {
    if (index >= data.lines.length) { finish(); return; }
    const full = data.lines[index];
    typed = 0;
    skipType = false;
    countEl.textContent = `${index + 1} / ${data.lines.length}`;
    if (raf) clearInterval(raf);
    raf = setInterval(() => {
      if (skipType) { textEl.textContent = full; clearInterval(raf); raf = null; return; }
      typed += 2;
      textEl.textContent = full.slice(0, typed);
      if (typed >= full.length) { clearInterval(raf); raf = null; }
    }, 16);
  }

  wrap.addEventListener('click', (e) => {
    e.stopPropagation();
    if (raf) { skipType = true; return; }
    index++;
    line();
  });
  const onKey = (e) => {
    if (e.key !== 'Escape') return;
    // keep the game's own key handler from opening the pause panel behind the cinematic
    e.preventDefault();
    e.stopPropagation();
    document.removeEventListener('keydown', onKey, true);
    finish();
  };
  document.addEventListener('keydown', onKey, true);
  line();
}

// =====================================================================
// 4. Dialogue
// =====================================================================
function choiceAllowed(choice, player) {
  return !choice.cls || choice.cls === player.classId;
}

export function openStoryDialogue(ui, npc) {
  const game = ui.game;
  const player = game.player;
  const data = NPC_BY_ID[npc.storyId];
  if (!data) return;
  ui.closePanels();

  const wrap = document.createElement('div');
  wrap.className = 'panel-wrap';
  wrap.addEventListener('mousedown', (e) => { if (e.target === wrap) ui.closePanels(); });

  const nodeId = state.talked[npc.storyId] ? 'root' : 'root';
  function render(id) {
    const node = data.dialog[id];
    if (!node) return;
    const text = (node.lines && node.lines[player.classId]) || node.text;
    const cls = CLASS_STORY[player.classId];
    const choices = (node.choices || []).filter((c) => choiceAllowed(c, player));
    wrap.innerHTML = `<div class="panel dlg">
      <div class="panel-body">
        <div class="speaker"><div class="sp-face">${npc.emoji || '👤'}</div>
          <div><div class="sp-name">${npc.name}</div><div class="sp-role">${npc.role}</div></div>
          <button class="x" data-close="1" style="margin-left:auto;background:none;border:1px solid #3a362e;color:#a09a88;width:28px;height:28px">✕</button>
        </div>
        ${id === 'root' ? `<div class="sp-text" style="opacity:.85;font-size:13px;margin-top:-4px">${data.greeting || ''}</div>` : ''}
        <div class="sp-text">“${text}”</div>
        ${cls && id === 'root' ? `<div class="muted" style="font-size:12px;margin:8px 0 2px">${cls.title} — ${cls.passive}</div>` : ''}
        <div class="opts">${choices.map((c, i) => `<button class="opt" data-choice="${i}">${c.text}</button>`).join('')}</div>
      </div></div>`;
    ui.el.overlays.innerHTML = '';
    ui.el.overlays.appendChild(wrap);
    ui.el.overlays.style.pointerEvents = 'auto';
    ui.activePanel = 'dialogue';
    ui.game.paused = true;
    wrap.querySelectorAll('[data-close]').forEach((b) => b.addEventListener('click', () => ui.closePanels()));
    wrap.querySelectorAll('[data-choice]').forEach((b) => b.addEventListener('click', () => {
      const c = choices[Number(b.dataset.choice)];
      if (!c) return;
      if (c.act) runDialogueAction(ui, npc, c.act);
      if (c.next) render(c.next);
    }));
  }

  render(nodeId);
  state.talked[npc.storyId] = true;
  persist();
}

function runDialogueAction(ui, npc, act) {
  const game = ui.game;
  if (act.startQuest) {
    game.startQuest(act.startQuest);
    ui.toast('Quest accepted — ' + (QUEST_STORY_BY_ID[act.startQuest]?.name || act.startQuest), 'good');
  }
  if (act.lore) {
    state.lore[act.lore] = true;
    persist();
    ui.toast('Lore recorded in your codex', 'good');
  }
  if (act.cinematic) playCinematic(game, act.cinematic);
  if (act.rep) for (const [f, v] of Object.entries(act.rep)) game.changeRep(f, v, false);
  if (act.end || act.startQuest || act.cinematic) {
    if (!act.cinematic) ui.closePanels();
    else { ui.closePanels(); }
  }
}

// =====================================================================
// 5. Seals, the Mark, consequences
// =====================================================================
export function restoreSeal(game, sealId) {
  const seal = SEALS.find((s) => s.id === sealId);
  if (!seal || state.seals[sealId]) return false;
  state.seals[sealId] = true;
  persist();
  game.ui.banner(seal.name.toUpperCase(), 'SEAL RESTORED — ' + Object.keys(state.seals).length + ' / 7');
  game.ui.toast('Seal restored: ' + seal.name, 'good');
  game.cameraShake(14, 0.9);
  game.audio.sfx('phase');
  game.addParticleExplosion?.(game.player.x, game.player.y, seal.color, 60);
  game.player.addXp(300);
  game.ui.refreshQuestTracker?.();
  progressStoryObjectives(game);
  return true;
}

export function grantMark(game) {
  if (state.mark) return;
  state.mark = true;
  const p = game.player;
  p.markOfEternity = true;
  p.recalc();
  p.hp = p.s.hp;
  persist();
  game.ui.banner('MARK OF ETERNITY', 'Every Seal in the world can feel you now');
  playCinematic(game, 'mark');
}

function chapterForQuest(qid) {
  return CHAPTERS.find((c) => c.quests.includes(qid)) || null;
}

function advanceChapter(game, chapterId) {
  const chapter = CHAPTERS.find((c) => c.id === chapterId);
  if (!chapter) return;
  if (state.chapterIndex >= chapter.index && state.chapter === chapterId) return;
  state.chapter = chapterId;
  state.chapterIndex = Math.max(state.chapterIndex, chapter.index);
  persist();
  game.ui.banner(chapter.title + ' — ' + chapter.name, chapter.desc.slice(0, 90));
  const cine = chapter.id === 'ch1' ? 'ch1' : chapter.id === 'final' ? 'final' : ('chapter' + chapter.id.replace('ch', ''));
  playCinematic(game, cine);
}

function storyOnQuestDone(game, qid) {
  const quest = QUEST_STORY_BY_ID[qid];
  if (!quest) return;
  state.quests[qid] = 'done';
  persist();
  const chapter = chapterForQuest(qid);
  if (chapter) {
    state.chapter = chapter.id;
    state.chapterIndex = Math.max(state.chapterIndex, chapter.index);
  }
  if (quest.rewards && quest.rewards.storyGrant === 'mark') grantMark(game);
  if (qid === 'st_p5') advanceChapter(game, 'ch1');
  if (qid === 'st_c1_5') advanceChapter(game, 'ch2');
  if (qid === 'st_c2_5') advanceChapter(game, 'ch3');
  if (qid === 'st_c3_5') advanceChapter(game, 'ch4');
  if (qid === 'st_c4_5') advanceChapter(game, 'ch5');
  if (qid === 'st_c5_5') advanceChapter(game, 'ch6');
  if (qid === 'st_c6_5') advanceChapter(game, 'final');
}

// =====================================================================
// 6. Per-frame story tick
// =====================================================================
const REALM_LABEL = {
  eternal_kingdom: 'Eternal Kingdom', golden_expanse: 'Golden Expanse', undead_lands: 'Undead Lands',
  frostpeak: 'Frostpeak', demon_realm: 'Demon Realm', cursed_marsh: 'Cursed Marsh',
  void_realm: 'Void Realm', dragons_domain: "Dragon's Domain",
};

let tickAcc = 0;
let hudPlate = null;
let lastPlateText = '';

function ensurePlate() {
  if (hudPlate) return hudPlate;
  hudPlate = document.createElement('div');
  hudPlate.id = 'storyPlate';
  hudPlate.style.cssText = 'position:fixed;top:8px;left:50%;transform:translateX(-50%);z-index:60;'
    + 'font-size:12px;letter-spacing:.18em;color:#cbbf9a;background:rgba(6,8,12,.55);'
    + 'border:1px solid rgba(200,170,90,.22);border-radius:3px;padding:3px 12px;pointer-events:none;'
    + 'text-transform:uppercase;display:none';
  document.getElementById('app').appendChild(hudPlate);
  return hudPlate;
}

function nearestLocation(game) {
  const p = game.player;
  let best = null, bestD = 1e9;
  for (const loc of LOCATIONS) {
    const { x, y } = locationPixel(game.world, loc);
    const d = Math.hypot(p.x - x, p.y - y);
    if (d < bestD) { bestD = d; best = loc; }
  }
  return { loc: best, d: bestD };
}

function discover(game, loc) {
  if (state.discovered[loc.id]) return;
  state.discovered[loc.id] = true;
  persist();
  game.ui.banner(loc.name.toUpperCase(), loc.realm.replace(/_/g, ' ').toUpperCase());
  game.ui.toast('Location discovered — ' + loc.name, 'good');
  game.player.addXp(40);
  progressStoryObjectives(game);
}

function progressStoryObjectives(game) {
  for (const [qid, st] of Object.entries(game.questState)) {
    if (st.state !== 'active') continue;
    const quest = QUEST_STORY_BY_ID[qid];
    if (!quest) continue;
    let changed = false;
    quest.objectives.forEach((o, i) => {
      if (o.type === 'visit' && state.discovered[o.location] && st.progress[i] < 1) { st.progress[i] = 1; changed = true; }
      if (o.type === 'talk' && state.talked[o.npc] && st.progress[i] < 1) { st.progress[i] = 1; changed = true; }
      if (o.type === 'seal' && state.seals[o.sealId] && st.progress[i] < 1) { st.progress[i] = 1; changed = true; }
      if (o.type === 'choice' && state['choice_' + o.choiceId] && st.progress[i] < 1) { st.progress[i] = 1; changed = true; }
    });
    if (changed) game.checkQuestCompletion(qid);
  }
}

const STORY_BOSS_SITES = [
  { bossId: 'forest_guardian', location: 'whispering_woods', quest: 'st_p4', type: 'evil_treant', biome: 1 },
  { bossId: 'varkon', location: 'corrupted_swamp', quest: 'st_c1_4', type: 'death_knight', biome: 1 },
  { bossId: 'solkar', location: 'buried_pyramid', quest: 'st_c2_4', type: 'cursed_knight', biome: 2 },
  { bossId: 'glacius', location: 'frozen_citadel', quest: 'st_c4_4', type: 'lich', biome: 3 },
  { bossId: 'azorath', location: 'inferno_fortress', quest: 'st_c5_3', type: 'demon_general', biome: 4 },
];

function tickStoryBosses(game) {
  const p = game.player;
  for (const site of STORY_BOSS_SITES) {
    const rec = game.bossRecords[site.bossId];
    if (rec && (rec.defeated || rec.alive)) continue;
    const questActive = game.questState[site.quest] && game.questState[site.quest].state === 'active';
    if (!questActive) continue;
    const loc = LOCATION_BY_ID[site.location];
    const { x, y } = locationPixel(game.world, loc);
    if (Math.hypot(p.x - x, p.y - y) > 1100) continue;
    if (!rec) game.bossRecords[site.bossId] = { defeated: false, respawn: 0, alive: false };
    const r = game.bossRecords[site.bossId];
    if (r.respawn > 0 || r.defeated) continue;
    const spot = game.world.randomWalkableNear(game.rng, x, y, 9);
    const boss = new Boss(game, site.bossId, spot.x, spot.y, site.biome);
    boss.type = enemyType(site.type);
    boss.typeId = boss.type.id;
    boss.faction = boss.type.faction;
    game.enemies.push(boss);
    game.bossRecords[site.bossId] = { defeated: false, respawn: 0, alive: true, entity: boss };
    game.ui.banner(boss.data.name, boss.data.epithet);
    game.cameraShake(8, 0.6);
  }
}

function tickStory(game, dt) {
  if (!game.player || !game.world) return;
  tickAcc += dt;
  if (tickAcc < 0.25) return;
  tickAcc = 0;

  const { loc, d } = nearestLocation(game);
  const plate = ensurePlate();
  if (loc && d < 420) {
    const realmName = (REALM_LABEL[loc.realm] || loc.realm).replace(/_/g, ' ');
    const text = loc.name + ' · ' + realmName;
    if (text !== lastPlateText) { plate.textContent = text; lastPlateText = text; }
    plate.style.display = 'block';
    if (d < 170) discover(game, loc);
  } else {
    plate.style.display = 'none';
  }

  progressStoryObjectives(game);
  tickStoryBosses(game);
  resumeChain(game);
  persist();
}

// If a chapter quest finished and the player left before its `next` seeded, seed it.
function resumeChain(game) {
  for (const qid of Object.keys(game.questState)) {
    const st = game.questState[qid];
    if (!st || st.state !== 'done') continue;
    const quest = QUEST_STORY_BY_ID[qid];
    if (!quest || !quest.next) continue;
    if (game.questState[quest.next]) continue;
    game.startQuest(quest.next);
  }
}

// =====================================================================
// 7. Interactables: seals, inscriptions, the ending throne
// =====================================================================
function handleStoryInteract(game, target) {
  if (target.story === 'seal') {
    const seal = SEALS.find((s) => s.id === target.sealId);
    const restored = !!state.seals[target.sealId];
    if (restored) { game.ui.toast('This Seal is whole. The world is one part less broken.', 'good'); return; }
    const rec = game.bossRecords[seal.bossId];
    const guardianDown = rec && rec.defeated;
    if (!guardianDown) { game.ui.toast('The guardian of this Seal is still standing. It will not let you near it.', 'bad'); return; }
    const wants = Object.entries(game.questState).some(([qid, st]) => st.state === 'active'
      && (QUEST_STORY_BY_ID[qid]?.objectives || []).some((o) => o.type === 'seal' && o.sealId === seal.id));
    if (!wants) { game.ui.toast('The Seal answers, but not to you yet. Finish what brought you here.', 'bad'); return; }
    restoreSeal(game, seal.id);
    return;
  }
  if (target.story === 'lore') {
    const lore = INSCRIPTIONS.find((l) => l.id === target.loreId);
    if (!lore) return;
    const isNew = !state.lore[lore.id];
    state.lore[lore.id] = true;
    persist();
    game.ui.closePanels?.();
    const wrap = document.createElement('div');
    wrap.className = 'panel-wrap';
    wrap.innerHTML = `<div class="panel dlg"><div class="panel-body">
      <div class="speaker"><div class="sp-face">📜</div><div><div class="sp-name">${lore.title}</div>
      <div class="sp-role">Inscription</div></div>
      <button class="x" data-close="1" style="margin-left:auto;background:none;border:1px solid #3a362e;color:#a09a88;width:28px;height:28px">✕</button></div>
      <div class="sp-text">${lore.text}</div>
      <div class="opts"><button class="opt" data-close="1">Close</button></div></div></div>`;
    game.ui.el.overlays.appendChild(wrap);
    game.ui.el.overlays.style.pointerEvents = 'auto';
    game.ui.activePanel = 'lore';
    game.paused = true;
    wrap.querySelectorAll('[data-close]').forEach((b) => b.addEventListener('click', () => game.ui.closePanels()));
    if (isNew) game.player.addXp(35);
    return;
  }
}

// =====================================================================
// 8. Codex panel
// =====================================================================
export function openCodex(ui) {
  const game = ui.game;
  const p = game.player;
  ui.closePanels();
  if (p && p.dead) return;

  const chapters = CHAPTERS.map((c) => {
    const rows = c.quests.map((qid) => {
      const q = QUEST_STORY_BY_ID[qid];
      if (!q) return '';
      const st = state.quests[qid] || (game.questState[qid] ? 'active' : 'locked');
      const colour = st === 'done' ? '#7fbf88' : st === 'active' ? '#f0d060' : '#6a6558';
      const mark = st === 'done' ? '✓' : st === 'active' ? '▸' : '·';
      return `<div style="display:flex;gap:8px;padding:2px 0;color:${colour};font-size:13px"><span>${mark}</span><span>${q.name}</span></div>`;
    }).join('');
    const open = state.chapterIndex >= c.index;
    return `<div style="margin-bottom:14px;opacity:${open ? 1 : .45}">
      <div style="font-size:11px;letter-spacing:.2em;color:#c8a860">${c.title} — ${c.name.toUpperCase()}</div>
      <div class="muted" style="font-size:12px;margin:4px 0 6px">${c.desc}</div>${rows}</div>`;
  }).join('');

  const sealRows = SEALS.map((s) => {
    const got = !!state.seals[s.id];
    return `<div style="display:flex;gap:8px;font-size:13px;padding:2px 0;color:${got ? s.color : '#6a6558'}">
      <span>${got ? '◆' : '◇'}</span><span>${s.name}</span><span class="muted" style="font-size:11px">— ${s.guardian}</span></div>`;
  }).join('');

  const placeRows = LOCATIONS.map((l) => {
    const found = !!state.discovered[l.id];
    return `<div style="font-size:12px;padding:2px 0;color:${found ? '#d8d2c0' : '#5c5850'}">
      ${found ? '●' : '○'} ${found ? l.name : '— undiscovered —'}
      <span class="muted" style="font-size:11px">· ${l.realm.replace(/_/g, ' ')}</span></div>`;
  }).join('');

  const loreRows = INSCRIPTIONS.map((l) => {
    const read = !!state.lore[l.id];
    return `<div style="font-size:12px;padding:3px 0;color:${read ? '#d8d2c0' : '#5c5850'}">
      <b>${read ? l.title : '— unread —'}</b>${read ? `<div class="muted" style="font-size:11px">${l.text}</div>` : ''}</div>`;
  }).join('');

  const cls = CLASS_STORY[p.classId] || CLASS_STORY.soldier;
  const cols = `<div style="display:grid;grid-template-columns:1.4fr 1fr;gap:26px">
      <div><div class="sect-title">Chapters</div>${chapters}</div>
      <div>
        <div class="sect-title">The Seven Seals</div>${sealRows}
        <div class="sect-title" style="margin-top:16px">The Mark</div>
        <div class="muted" style="font-size:12px">${state.mark ? 'The Mark of Eternity is awake in your blood. Every Seal knows where you are.' : 'Dormant. The Ancient Tree Shrine will decide.'}</div>
        <div class="sect-title" style="margin-top:16px">${cls.title}</div>
        <div class="muted" style="font-size:12px">${cls.line}<br><b>${cls.passive}</b></div>
        <div class="sect-title" style="margin-top:16px">Places</div>${placeRows}
      </div>
    </div>
    <div class="sect-title" style="margin-top:22px">Lore &amp; Inscriptions</div>${loreRows}`;

  ui.el.overlays.innerHTML = '';
  const wrap = document.createElement('div');
  wrap.className = 'panel-wrap';
  wrap.addEventListener('mousedown', (e) => { if (e.target === wrap) ui.closePanels(); });
  wrap.innerHTML = ui.panelFrame('Codex', `Chapter ${state.chapterIndex} · ${Object.keys(state.seals).length}/7 Seals · ${Object.keys(state.discovered).length}/24 places`, cols, true);
  ui.el.overlays.appendChild(wrap);
  ui.el.overlays.style.pointerEvents = 'auto';
  ui.activePanel = 'codex';
  ui.game.paused = true;
  wrap.querySelectorAll('[data-close]').forEach((b) => b.addEventListener('click', () => ui.closePanels()));
}

// =====================================================================
// 9. Endings
// =====================================================================
function chooseEnding(game, endingId) {
  const ending = ENDINGS.find((e) => e.id === endingId);
  if (!ending) return;
  state.ending = endingId;
  state['choice_ending'] = true;
  persist();
  game.ui.closePanels?.();
  playCinematic(game, 'ending_' + endingId);
  game.ui.banner(ending.name.toUpperCase(), 'ENDING UNLOCKED');
  game.ui.toast('Ending: ' + ending.name, 'good');
  game.player.addXp(2000);
  progressStoryObjectives(game);
}

function openEndingChoice(game) {
  const ready = Object.keys(state.seals).length >= 7;
  game.ui.closePanels?.();
  const wrap = document.createElement('div');
  wrap.className = 'panel-wrap';
  wrap.innerHTML = `<div class="panel dlg"><div class="panel-body">
    <div class="speaker"><div class="sp-face">🌀</div><div><div class="sp-name">The Empty Throne</div>
    <div class="sp-role">${ready ? 'The last decision' : 'Sealed'}</div></div>
    <button class="x" data-close="1" style="margin-left:auto;background:none;border:1px solid #3a362e;color:#a09a88;width:28px;height:28px">✕</button></div>
    <div class="sp-text">${ready
      ? 'The throne is warm. Seven Seals wait in your hands, and none of them tell you what to do with it.'
      : 'Seven Seals must be whole before the throne will answer. You have ' + Object.keys(state.seals).length + '.'}</div>
    <div class="opts">${ready ? ENDINGS.map((e, i) => `<button class="opt" data-end="${i}">
        <b style="color:${e.color}">${e.name}</b><br><span class="muted" style="font-size:12px">${e.desc}</span></button>`).join('')
      : '<button class="opt" data-close="1">Step back</button>'}</div>
    </div></div>`;
  game.ui.el.overlays.innerHTML = '';
  game.ui.el.overlays.appendChild(wrap);
  game.ui.el.overlays.style.pointerEvents = 'auto';
  game.ui.activePanel = 'ending';
  game.paused = true;
  wrap.querySelectorAll('[data-close]').forEach((b) => b.addEventListener('click', () => game.ui.closePanels()));
  wrap.querySelectorAll('[data-end]').forEach((b) => b.addEventListener('click', () => {
    chooseEnding(game, ENDINGS[Number(b.dataset.end)].id);
  }));
}

// =====================================================================
// 10. Hooks into the running game
// =====================================================================
function installHooks() {
  if (Game.prototype[GUARD]) return;
  Game.prototype[GUARD] = true;

  const origNewGame = Game.prototype.newGame;
  Game.prototype.newGame = function (classId, seedString) {
    origNewGame.call(this, classId, seedString);
    bindState(this);
    installCast(this);
    const fresh = !state.introShown;
    if (!state.discovered.greenheart) {
      state.discovered.greenheart = true;
      persist();
    }
    if (fresh) {
      this.questState = {};
      this.ui.refreshQuestTracker?.();
      state.introShown = true;
      persist();
      playCinematic(this, 'intro', () => {
        this.startQuest('st_p1');
        this.startQuest('side_forge');
        this.ui.refreshQuestTracker?.();
        persist();
      });
    } else if (!this.questState.st_p1) {
      this.startQuest('st_p1');
    }
    this.startQuest('cq_' + this.player.classId + '_1');
    persist();
  };

  const origLoad = Game.prototype.load;
  Game.prototype.load = function () {
    const ok = origLoad.call(this);
    if (ok) {
      bindState(this);
      installCast(this);
      if (state.mark) { this.player.markOfEternity = true; this.player.recalc(); this.player.hp = this.player.s.hp; }
      if (!state.discovered.greenheart) { state.discovered.greenheart = true; persist(); }
      if (!this.questState.st_p1 && !state.quests.st_p1) this.startQuest('st_p1');
    }
    return ok;
  };

  const origUpdate = Game.prototype.update;
  Game.prototype.update = function (dt, input) {
    origUpdate.call(this, dt, input);
    if (!this.paused) tickStory(this, dt);
  };

  const origSave = Game.prototype.save;
  Game.prototype.save = function () {
    origSave.call(this);
    persist();
  };

  const origInteract = Game.prototype.interact;
  Game.prototype.interact = function () {
    const t = this.interactTarget;
    if (t && t.story) {
      if (t.story === 'npc') { this.ui.openDialogue(t); return; }
      handleStoryInteract(this, t);
      return;
    }
    return origInteract.call(this);
  };

  const origCheck = Game.prototype.checkQuestCompletion;
  Game.prototype.checkQuestCompletion = function (id) {
    const before = this.questState[id] && this.questState[id].state;
    origCheck.call(this, id);
    const after = this.questState[id] && this.questState[id].state;
    if (before === 'active' && after === 'done') storyOnQuestDone(this, id);
  };

  const origDialogue = UI.prototype.openDialogue;
  UI.prototype.openDialogue = function (npc) {
    if (npc && npc.story === 'npc') return openStoryDialogue(this, npc);
    if (npc && npc.story === 'ending') return openEndingChoice(this.game);
    return origDialogue.call(this, npc);
  };

  const origRecalc = Player.prototype.recalc;
  Player.prototype.recalc = function () {
    origRecalc.call(this);
    if (this.markOfEternity) {
      this.s.hp += 45;
      this.s.mana += 15;
      this.s.atk = Math.round(this.s.atk * 1.12);
      this.s.def = Math.round(this.s.def * 1.06);
    }
    return this;
  };
}

// =====================================================================
// 11. Boot
// =====================================================================
installHooks();

export const STORY = {
  get state() { return state; },
  CHAPTERS, SEALS, LOCATIONS, ENDINGS, SEAL_TRIALS, INSCRIPTIONS, CLASS_STORY,
  playCinematic, restoreSeal, openCodex, LOCATION_BY_ID,
};
window.ECLIPSE_STORY = STORY;
