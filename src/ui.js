import {
  CLASSES, ABILITIES, BIOMES, FACTIONS, QUESTS, BOSSES, POTIONS, RARITIES,
  RARITY_BY_ID, SKILL_NODES, ELEMENT_COLORS, TILE, WORLD_W, WORLD_H, T, TILEDEF,
  BOSSES as ALL_BOSSES,
} from './data.js';
import { clamp, fmt, dist } from './utils.js';

const $ = (id) => document.getElementById(id);
const ABILITY_GLYPH = (ab) => ab.glyph || '✦';

export class UI {
  constructor() {
    this.game = null;
    this.mouse = { x: 0, y: 0, wx: 0, wy: 0, left: false };
    this.activePanel = null;
    this.selectedItem = null;
    this.shopNpc = null;
    this.shopType = null;
    this.shopStock = [];
    this.bossEntity = null;
    this.toastTimer = null;
    this.bannerTimer = null;
    this.minimapBase = null;
    this.minimapSeed = null;
    this.minimapTimer = 0;
    this.lastClock = '';
    this.classChoice = null;
    this.currentTab = 'bag';
    this.el = {
      hud: $('hud'), menu: $('menu'), classSelect: $('classSelect'),
      hpFill: $('hpFill'), hpText: $('hpText'), mpFill: $('mpFill'), mpText: $('mpText'),
      xpFill: $('xpFill'), xpText: $('xpText'), hudLevel: $('hudLevel'), hudClass: $('hudClass'),
      hudBiome: $('hudBiome'), hudGold: $('hudGold'), buffs: $('buffs'),
      questTracker: $('questTracker'), abilityBar: $('abilityBar'),
      minimap: $('minimap'), minimapLabel: $('minimapLabel'), clock: $('clock'),
      factionMini: $('factionMini'), bossBar: $('bossBar'), bossName: $('bossName'),
      bossFill: $('bossFill'), bossPhase: $('bossPhase'), toasts: $('toasts'),
      prompt: $('interactPrompt'), banner: $('banner'), bannerMain: $('bannerMain'),
      bannerSub: $('bannerSub'), worldEvent: $('worldEvent'), overlays: $('overlays'),
      progressToast: $('progressToast'), progressLabel: $('progressLabel'), progressFill: $('progressFill'),
      classGrid: $('classGrid'), classDetail: $('classDetail'), btnStart: $('btnStart'),
      metaInfo: $('metaInfo'), portraitCanvas: $('portraitCanvas'),
      hudBuildings: $('hudBuildings'),
    };
    this.buildAbilityBar();
    this.buildSoundButton();
  }

  setGame(game) { this.game = game; }

  // ---------------- screens ----------------
  showMenu() {
    const has = this.game.hasSave();
    $('btnContinue').disabled = !has;
    this.el.metaInfo.textContent = this.game.meta.unlockedImmortal
      ? 'The Immortal has awoken. A secret path is open.'
      : 'The Immortal sleeps. Seven factions stir.';
    this.el.menu.classList.remove('hidden');
    this.el.classSelect.classList.add('hidden');
    this.el.hud.classList.add('hidden');
  }

  hideMenu() {
    this.el.menu.classList.add('hidden');
    this.el.classSelect.classList.add('hidden');
    this.el.hud.classList.remove('hidden');
  }

  showClassSelect() {
    this.el.menu.classList.add('hidden');
    this.el.classSelect.classList.remove('hidden');
    this.buildClassGrid();
    this.el.btnStart.disabled = true;
    this.classChoice = null;
    $('seedInput').value = '';
    this.el.classDetail.innerHTML = '<span class="muted">Select a class to inspect its kit.</span>';
  }

  buildClassGrid() {
    const grid = this.el.classGrid;
    grid.innerHTML = '';
    const unlockedImmortal = this.game.meta.unlockedImmortal;
    CLASSES.forEach((c, idx) => {
      const locked = c.secret && !unlockedImmortal;
      const card = document.createElement('div');
      card.className = 'class-card' + (locked ? ' locked' : '');
      card.dataset.idx = idx;
      const abil = c.abilities.map((id) => ABILITIES[id]).filter(Boolean);
      card.innerHTML = `
        <div class="cc-head">
          <span class="cc-emoji">${c.emoji}</span>
          <div>
            <div class="cc-name" style="color:${c.color}">${c.name}</div>
            <div class="cc-role">${c.role}</div>
          </div>
          ${locked ? '<span class="lock-tag">SEALED</span>' : c.secret ? '<span class="secret-tag">SECRET</span>' : ''}
        </div>
        <div class="cc-desc">${c.desc}</div>
        <div class="cc-stats">
          <span>HP <b>${c.stats.hp}</b></span><span>ATK <b>${c.stats.atk}</b></span>
          <span>DEF <b>${c.stats.def}</b></span><span>MP <b>${c.stats.mana}</b></span>
          <span>LCK <b>${c.stats.luck}</b></span>
        </div>
        <div class="cc-passive">✦ ${c.passive.name} — ${c.passive.desc}</div>
        ${locked ? '<div class="cc-passive" style="color:#8a6a3a">Defeat the Eternal Guardian to unseal.</div>' : ''}
        <div class="cc-hover">
          <div class="cc-hover-title">${c.name} kit</div>
          ${abil.map((a) => `<div class="cc-hover-line"><b>${a.key}</b> ${a.name} — ${a.desc}</div>`).join('')}
          ${c.passive2 ? `<div class="cc-hover-line"><b>✦</b> ${c.passive2.name} — ${c.passive2.desc}</div>` : ''}
          <div class="cc-hover-hint">Click to select · Hover to preview</div>
        </div>
      `;
      card.addEventListener('click', () => {
        if (locked) {
          if (c.secret) this.passwordPrompt('Unseal the Immortal', (ok) => {
            if (ok) {
              this.game.unlockImmortal();
              this.buildClassGrid();
              this.toast('The Immortal is unsealed.', 'good');
            }
          });
          return;
        }
        this.classChoice = c.id;
        [...grid.children].forEach((el) => el.classList.remove('sel'));
        card.classList.add('sel');
        this.el.btnStart.disabled = false;
        this.showClassDetail(c);
      });
      grid.appendChild(card);
    });
  }

  showClassDetail(c) {
    const abil = c.abilities.map((id) => ABILITIES[id]).filter(Boolean);
    this.el.classDetail.innerHTML = `
      <div style="color:${c.color};letter-spacing:2px;text-transform:uppercase;font-size:12px">${c.name} — ${c.role}</div>
      <div style="margin-top:6px;color:#a9a294">${abil.map((a) => `<b style="color:#ded5bf">${a.key}</b> ${a.name}`).join(' &nbsp;·&nbsp; ')}</div>
      <div style="margin-top:4px;color:#7f7a6c">${c.secret ? 'Decreed by the Architect: unkillable, and every blow ends a life outright.' : ''}</div>
    `;
  }

  showDeath(lostGold) {
    this.closePanels();
    const g = this.game;
    const p = g.player;
    const wrap = document.createElement('div');
    wrap.className = 'panel-wrap';
    wrap.innerHTML = `
      <div class="panel death">
        <h1>YOU DIED</h1>
        <p>The realms are patient. They will wait for you to try again.<br>
        Lost ${lostGold} gold. Your pack is intact.</p>
        <div class="stats">
          <div>LEVEL<b>${p.level}</b></div>
          <div>KILLS<b>${p.kills}</b></div>
          <div>BOSSES<b>${p.bossKills}</b></div>
          <div>GOLD<b>${p.gold}</b></div>
        </div>
        <div class="row">
          <button class="btn primary" id="btnRespawn">Return to Green Kingdom</button>
        </div>
      </div>`;
    this.el.overlays.appendChild(wrap);
    wrap.querySelector('#btnRespawn').addEventListener('click', () => {
      wrap.remove();
      g.revivePlayer();
    });
  }

  // ---------------- HUD ----------------
  buildAbilityBar() {
    const bar = this.el.abilityBar;
    bar.innerHTML = '';
    this.abilityEls = [];
    for (let i = 0; i < 3; i++) {
      const div = document.createElement('div');
      div.className = 'ab';
      div.innerHTML = `<span class="key">${['Q', 'E', 'R'][i]}</span><span class="glyph"></span>
        <span class="name"></span><div class="cd hidden"></div>`;
      div.addEventListener('click', () => this.game.useAbility(i));
      bar.appendChild(div);
      this.abilityEls.push(div);
    }
    const pot = document.createElement('div');
    pot.className = 'ab';
    pot.innerHTML = `<span class="key">1</span><span class="glyph">🧪</span><span class="name">Heal</span><div class="cd hidden"></div>`;
    pot.addEventListener('click', () => this.quickPotion('health'));
    bar.appendChild(pot);
    const pot2 = document.createElement('div');
    pot2.className = 'ab';
    pot2.innerHTML = `<span class="key">2</span><span class="glyph">🔮</span><span class="name">Mana</span><div class="cd hidden"></div>`;
    pot2.addEventListener('click', () => this.quickPotion('mana'));
    bar.appendChild(pot2);
    this.potionEls = [pot, pot2];
  }

  quickPotion(id) {
    const p = this.game.player;
    const it = p.inventory.find((i) => i.kind === 'potion' && i.baseId === id);
    if (!it) { this.toast(`No ${id} potion left.`, 'bad'); return; }
    this.game.usePotion(it);
  }

  buildSoundButton() {
    const wrap = document.createElement('div');
    wrap.style.cssText = 'margin-top:6px;pointer-events:auto';
    wrap.innerHTML = `<button class="btn small" id="btnSound" style="min-width:0;padding:4px 10px;font-size:9px;letter-spacing:1px">🔊 SOUND</button>`;
    this.el.factionMini.parentNode.appendChild(wrap);
    const btn = wrap.querySelector('#btnSound');
    btn.addEventListener('click', () => {
      const on = this.game.audio.toggle();
      btn.textContent = on ? '🔊 SOUND' : '🔇 MUTED';
      this.game.audio.sfx('toggle');
    });
  }

  updateAbilityBar() {
    const p = this.game.player;
    if (!p) return;
    p.abilities.forEach((ab, i) => {
      const el = this.abilityEls[i];
      if (!el) return;
      el.querySelector('.glyph').textContent = ABILITY_GLYPH(ab);
      el.querySelector('.name').textContent = ab.name;
      el.classList.toggle('no-mana', p.mana < ab.cost);
      const cdEl = el.querySelector('.cd');
      const cd = p.cooldowns[i];
      if (cd > 0) {
        cdEl.classList.remove('hidden');
        cdEl.textContent = cd < 1 ? cd.toFixed(1) : Math.ceil(cd);
      } else cdEl.classList.add('hidden');
    });
    const hp = p.inventory.find((i) => i.baseId === 'health' && i.kind === 'potion');
    const mp = p.inventory.find((i) => i.baseId === 'mana' && i.kind === 'potion');
    if (this.potionEls) {
      this.potionEls[0].style.opacity = hp ? 1 : 0.4;
      this.potionEls[0].querySelector('.name').textContent = `Heal ×${hp ? hp.count : 0}`;
      this.potionEls[1].style.opacity = mp ? 1 : 0.4;
      this.potionEls[1].querySelector('.name').textContent = `Mana ×${mp ? mp.count : 0}`;
    }
  }

  refreshHUD() {
    const g = this.game;
    if (!g || !g.player) return;
    const p = g.player, s = p.s;
    const hpPct = clamp(p.hp / s.hp, 0, 1) * 100;
    const mpPct = clamp(p.mana / s.mana, 0, 1) * 100;
    const xpPct = clamp(p.xp / p.maxXp, 0, 1) * 100;
    this.el.hpFill.style.width = hpPct + '%';
    this.el.mpFill.style.width = mpPct + '%';
    this.el.xpFill.style.width = xpPct + '%';
    this.el.hpText.textContent = `${Math.ceil(p.hp)} / ${Math.round(s.hp)}`;
    this.el.mpText.textContent = `${Math.ceil(p.mana)} / ${Math.round(s.mana)}`;
    this.el.xpText.textContent = `${Math.floor(p.xp)} / ${p.maxXp}`;
    this.el.hudLevel.textContent = p.level;
    this.el.hudClass.textContent = p.def.name;
    this.el.hudGold.textContent = '◈ ' + fmt(p.gold);
    this.el.hudBiome.textContent = BIOMES[g.currentBiome].name;
    this.el.minimapLabel.textContent = BIOMES[g.currentBiome].name;
    if (this.el.hudBuildings) {
      const n = (g.world.worldBuildings || []).length;
      this.el.hudBuildings.textContent = 'World buildings: ' + n;
    }
    const clock = g.dayLabel();
    if (clock !== this.lastClock) { this.el.clock.textContent = clock; this.lastClock = clock; }
    this.drawPortrait();
    this.refreshBuffs();
    this.updateAbilityBar();
    this.updateQuestTrackerProgress();
  }

  levelUpDirty() { this._portraitKey = null; }

  portraitSprite(name) {
    this._portraits = this._portraits || {};
    let img = this._portraits[name];
    if (!img) {
      img = new Image();
      img.src = `assets/sprites/${name}.png`;
      this._portraits[name] = img;
    }
    return img;
  }

  drawPortrait() {
    const c = this.el.portraitCanvas;
    if (!c) return;
    const p = this.game.player;
    if (!p) return;
    const key = p.classId + ':' + p.level;
    if (key === this._portraitKey) return;
    this._portraitKey = key;
    const ctx = c.getContext('2d');
    const paint = (img) => {
      ctx.clearRect(0, 0, 64, 64);
      ctx.fillStyle = '#11131c';
      ctx.fillRect(0, 0, 64, 64);
      const grad = ctx.createRadialGradient(32, 24, 4, 32, 32, 44);
      grad.addColorStop(0, p.def.color + '66');
      grad.addColorStop(1, 'rgba(10,12,18,0)');
      ctx.fillStyle = grad;
      ctx.fillRect(0, 0, 64, 64);
      if (img && img.naturalWidth) {
        const s = Math.min((64 - 4) / img.width, (64 - 2) / img.height);
        const w = img.width * s, h = img.height * s;
        ctx.imageSmoothingEnabled = true;
        ctx.drawImage(img, (64 - w) / 2, 64 - h + 1, w, h);
      }
      ctx.strokeStyle = 'rgba(216,180,90,.32)';
      ctx.strokeRect(1, 1, 62, 62);
    };
    const img = this.portraitSprite(p.classId);
    if (img.complete && img.naturalWidth) paint(img);
    else { paint(null); img.onload = () => paint(img); }
  }

  refreshBuffs() {
    const p = this.game.player;
    if (!p) return;
    const list = p.buffs.filter((b) => b.t > 0);
    if (!list.length) { this.el.buffs.innerHTML = ''; return; }
    this.el.buffs.innerHTML = list.map((b) => {
      const max = b.maxT || b.t;
      const pct = clamp(b.t / max, 0, 1) * 100;
      return `<div class="buff" title="${b.name}"><span>${b.name.slice(0, 2).toUpperCase()}</span><i style="width:${pct}%"></i></div>`;
    }).join('');
  }

  updateHUD() {
    const g = this.game;
    if (!g || !g.player) return;
    const now = performance.now();
    if (!this._hudNext || now >= this._hudNext) {
      this._hudNext = now + 100;
      this.refreshHUD();
    }
    this.minimapTimer -= 1 / 60;
    if (this.minimapTimer <= 0) { this.minimapTimer = 0.15; this.drawMinimap(); }
    if (this.bossEntity && !this.bossEntity.dead) this.refreshBoss();
    if (g.activeEvent) this.el.worldEvent.textContent = `${g.activeEvent.name} — ${Math.ceil(g.eventTime)}s`;
    this.el.worldEvent.classList.toggle('hidden', !g.activeEvent);
  }

  // ---------------- minimap ----------------
  buildMinimapBase() {
    const g = this.game;
    if (!g.world) return;
    const c = document.createElement('canvas');
    c.width = WORLD_W; c.height = WORLD_H;
    const ctx = c.getContext('2d');
    const img = ctx.createImageData(WORLD_W, WORLD_H);
    for (let y = 0; y < WORLD_H; y++) {
      for (let x = 0; x < WORLD_W; x++) {
        const t = g.world.tileAt(x, y);
        const def = TILEDEF[t] || TILEDEF[T.GRASS];
        const biome = BIOMES[g.world.regionAt(x, y)];
        let col = def.color;
        if (t === T.FLOOR || t === T.WALL || t === T.PATH) col = def.color;
        else if (t === T.TREE || t === T.PINE || t === T.ROCK) col = biome.color;
        const rgb = hexToRgb(col);
        const shade = 0.75 + ((x * 7 + y * 13) % 10) / 40;
        const i = (y * WORLD_W + x) * 4;
        img.data[i] = clamp(rgb.r * shade, 0, 255);
        img.data[i + 1] = clamp(rgb.g * shade, 0, 255);
        img.data[i + 2] = clamp(rgb.b * shade, 0, 255);
        img.data[i + 3] = 255;
      }
    }
    ctx.putImageData(img, 0, 0);
    this.minimapBase = c;
    this.minimapSeed = g.world.seed;
  }

  drawMinimap() {
    const g = this.game;
    if (!g.world) return;
    if (!this.minimapBase || this.minimapSeed !== g.world.seed) this.buildMinimapBase();
    const canvas = this.el.minimap;
    const ctx = canvas.getContext('2d');
    ctx.imageSmoothingEnabled = false;
    ctx.clearRect(0, 0, canvas.width, canvas.height);
    ctx.drawImage(this.minimapBase, 0, 0);
    // markers
    const sx = canvas.width / WORLD_W, sy = canvas.height / WORLD_H;
    const drawMarker = (tx, ty, color, size = 3) => {
      ctx.fillStyle = color;
      ctx.fillRect((tx * sx) - size / 2, (ty * sy) - size / 2, size, size);
    };
    const v = g.world.village;
    drawMarker(v.x + v.w / 2, v.y + v.h / 2, '#f0d060', 5);
    for (const d of g.world.dungeons) drawMarker(d.cx, d.cy, '#c05050', 4);
    if (g.world.sanctum) drawMarker(g.world.sanctum.x + g.world.sanctum.w / 2, g.world.sanctum.y + g.world.sanctum.h / 2, '#c48bff', 4);
    // enemies
    for (const e of g.enemies) {
      if (e.isBoss) drawMarker(e.x / TILE, e.y / TILE, '#ff5050', 5);
    }
    // player
    const px = g.player.x / TILE * sx;
    const py = g.player.y / TILE * sy;
    ctx.fillStyle = '#ffffff';
    ctx.beginPath(); ctx.arc(px, py, 2.4, 0, 7); ctx.fill();
    ctx.strokeStyle = 'rgba(0,0,0,.8)';
    ctx.lineWidth = 1;
    ctx.stroke();
    ctx.strokeStyle = 'rgba(240,230,200,.35)';
    ctx.strokeRect(0.5, 0.5, canvas.width - 1, canvas.height - 1);
  }

  // ---------------- feedback ----------------
  passwordPrompt(title, cb) {
    const wrap = document.createElement('div');
    wrap.className = 'pw-modal';
    wrap.innerHTML = `
      <div class="pw-box">
        <h3>${title}</h3>
        <div class="err" id="pwErr"></div>
        <input id="pwInput" type="password" placeholder="Password" autocomplete="off" />
        <div class="row">
          <button class="btn ghost" id="pwCancel">Cancel</button>
          <button class="btn primary" id="pwOk">Unseal</button>
        </div>
      </div>`;
    document.body.appendChild(wrap);
    const inp = wrap.querySelector('#pwInput');
    const err = wrap.querySelector('#pwErr');
    inp.focus();
    const close = (ok) => { wrap.remove(); cb(ok); };
    wrap.querySelector('#pwCancel').addEventListener('click', () => close(false));
    wrap.querySelector('#pwOk').addEventListener('click', () => {
      if (inp.value === '1234') close(true);
      else { err.textContent = 'Wrong password.'; inp.value = ''; inp.focus(); }
    });
    inp.addEventListener('keydown', (e) => {
      if (e.key === 'Enter') wrap.querySelector('#pwOk').click();
      if (e.key === 'Escape') close(false);
    });
  }

  toast(msg, kind = '') {
    const div = document.createElement('div');
    div.className = 'toast ' + kind;
    div.innerHTML = kind === 'loot' ? `<div class="t-title">Loot</div>${msg}` : msg;
    this.el.toasts.appendChild(div);
    while (this.el.toasts.children.length > 5) this.el.toasts.firstChild.remove();
    setTimeout(() => {
      div.style.transition = 'opacity .4s, transform .4s';
      div.style.opacity = '0';
      div.style.transform = 'translateX(16px)';
      setTimeout(() => div.remove(), 450);
    }, 3800);
  }

  banner(main, sub = '') {
    const b = this.el.banner;
    this.el.bannerMain.textContent = main;
    this.el.bannerSub.textContent = sub;
    b.classList.remove('hidden');
    b.style.animation = 'none';
    void b.offsetWidth;
    b.style.animation = '';
    clearTimeout(this.bannerTimer);
    this.bannerTimer = setTimeout(() => b.classList.add('hidden'), 2600);
  }

  levelUp(n) {
    this.banner('LEVEL ' + this.game.player.level, n > 1 ? `${n} levels gained` : 'You grow stronger');
    this.toast('Level up! Open your Hero panel (C) to spend skill points.', 'good');
  }

  prompt(text) {
    if (!text) { this.el.prompt.classList.add('hidden'); return; }
    this.el.prompt.innerHTML = text.replace('Press F', 'Press <b>F</b>');
    this.el.prompt.classList.remove('hidden');
  }

  worldEvent(text) {
    if (!text) { this.el.worldEvent.classList.add('hidden'); return; }
    this.el.worldEvent.textContent = text;
    this.el.worldEvent.classList.remove('hidden');
  }

  showBoss(b) {
    this.bossEntity = b;
    this.el.bossName.textContent = b.data.name;
    this.el.bossBar.classList.remove('hidden');
    this.refreshBoss();
  }
  refreshBoss() {
    const b = this.bossEntity;
    if (!b || b.dead) { this.el.bossBar.classList.add('hidden'); return; }
    this.el.bossFill.style.width = clamp(b.hp / b.maxHp, 0, 1) * 100 + '%';
    this.el.bossPhase.textContent = b.data.phases[b.phase].name;
  }
  hideBoss() {
    this.bossEntity = null;
    this.el.bossBar.classList.add('hidden');
  }

  questComplete(quest) {
    this.banner('QUEST COMPLETE', quest.name);
    this.audioSfx('quest');
    this.toast(`Quest complete — ${quest.name}. Rewards delivered.`, 'good');
  }
  audioSfx(n) { this.game.audio.sfx(n); }

  // ---------------- quest tracker ----------------
  activeQuests() {
    return Object.entries(this.game.questState)
      .filter(([, s]) => s.state === 'active')
      .map(([id, s]) => ({ quest: QUESTS.find((q) => q.id === id), st: s }))
      .filter((x) => x.quest);
  }

  refreshQuestTracker() { this.updateQuestTrackerProgress(true); }

  updateQuestTrackerProgress(rebuild = false) {
    const g = this.game;
    if (!g || !g.questState) return;
    const active = this.activeQuests();
    if (!active.length) { this.el.questTracker.innerHTML = ''; return; }
    const shown = active.slice(0, 2);
    const html = shown.map(({ quest, st }) => {
      const objs = quest.objectives.map((o, i) => {
        const cur = Math.floor(st.progress[i] || 0);
        return `<div class="obj">${o.label} — ${Math.min(cur, o.count)}/${o.count}</div>`;
      }).join('');
      return `<h4>${quest.type === 'main' ? '◆ Main' : '◇ ' + (quest.type === 'faction' ? 'Faction' : 'Side')} · ${quest.name}</h4>${objs}`;
    }).join('<div style="height:6px"></div>');
    this.el.questTracker.innerHTML = html;
  }

  // ---------------- factions ----------------
  refreshFactions() {
    const g = this.game;
    if (!g) return;
    const list = FACTIONS.map((f) => ({ f, v: g.rep[f.id] || 0 }));
    const top = list.slice(0, 4);
    this.el.factionMini.innerHTML = top.map(({ f, v }) => `
      <div class="fr"><span style="color:${f.color}">${f.icon}</span><b>${f.name}</b>
      <span class="pip"><i style="width:${(v + 100) / 2}%;background:${v >= 25 ? '#7fbf88' : v < -10 ? '#c05050' : '#8d7440'}"></i></span></div>`).join('');
  }

  // ---------------- panels ----------------
  openPanel(name) {
    if (this.activePanel === name) { this.closePanels(); return; }
    if (this.game.player && this.game.player.dead) return;
    this.closePanels();
    if (name === 'bag') name = 'inventory';
    this.activePanel = name;
    const wrap = document.createElement('div');
    wrap.className = 'panel-wrap';
    wrap.addEventListener('mousedown', (e) => { if (e.target === wrap) this.closePanels(); });
    wrap.innerHTML = this.panelMarkup(name);
    this.el.overlays.appendChild(wrap);
    this.el.overlays.style.pointerEvents = 'auto';
    this.bindPanel(name, wrap);
    if (name === 'map') this.renderBigMap(wrap);
    if (name === 'inventory') this.showTownMap();
    this.game.paused = true;
    this.game.audio.sfx('toggle');
  }

  closePanels() {
    this.el.overlays.innerHTML = '';
    this.el.overlays.style.pointerEvents = 'none';
    this.activePanel = null;
    this.hideTownMap();
    if (this.game) this.game.paused = false;
  }

  showTownMap() {
    const pop = document.getElementById('townMapPop');
    if (!pop) return;
    pop.classList.remove('hidden');
    const closeBtn = document.getElementById('tmpClose');
    if (closeBtn) closeBtn.onclick = () => this.hideTownMap();
    this.renderTownMap();
  }
  hideTownMap() {
    const pop = document.getElementById('townMapPop');
    if (pop) pop.classList.add('hidden');
  }
  renderTownMap() {
    const g = this.game;
    if (!g || !g.world) return;
    const canvas = document.getElementById('townMapCanvas');
    if (!canvas) return;
    const ctx = canvas.getContext('2d');
    ctx.imageSmoothingEnabled = false;
    ctx.fillStyle = '#05060a';
    ctx.fillRect(0, 0, canvas.width, canvas.height);
    const v = g.world.village;
    const viewW = 22, viewH = 16;
    const cx = v.x + v.w / 2, cy = v.y + v.h / 2;
    const sx = canvas.width / viewW, sy = canvas.height / viewH;
    const x0 = cx - viewW / 2, y0 = cy - viewH / 2;
    for (let ty = 0; ty < viewH; ty++) {
      for (let tx = 0; tx < viewW; tx++) {
        const wx = Math.floor(x0 + tx), wy = Math.floor(y0 + ty);
        const t = g.world.tileAt(wx, wy);
        const def = (typeof TILEDEF !== 'undefined' ? TILEDEF[t] : null) || { color: '#1a1a1a' };
        ctx.fillStyle = def.color || '#1a1a1a';
        ctx.fillRect(tx * sx, ty * sy, Math.ceil(sx), Math.ceil(sy));
      }
    }
    // village center marker
    ctx.fillStyle = '#f0d060';
    ctx.fillRect((cx - x0) * sx - 3, (cy - y0) * sy - 3, 6, 6);
    // player
    const px = (g.player.x / (typeof TILE !== 'undefined' ? TILE : 16) - x0) * sx;
    const py = (g.player.y / (typeof TILE !== 'undefined' ? TILE : 16) - y0) * sy;
    ctx.fillStyle = '#ffffff';
    ctx.beginPath(); ctx.arc(px, py, 3, 0, 7); ctx.fill();
    ctx.strokeStyle = '#000'; ctx.lineWidth = 1; ctx.stroke();
    // NPCs
    for (const n of g.npcs) {
      const nx = (n.x / (typeof TILE !== 'undefined' ? TILE : 16) - x0) * sx;
      const ny = (n.y / (typeof TILE !== 'undefined' ? TILE : 16) - y0) * sy;
      ctx.fillStyle = n.color || '#8a6fc0';
      ctx.fillRect(nx - 2, ny - 2, 4, 4);
    }
  }

  panelFrame(title, subtitle, body, wide = false) {
    return `<div class="panel"${wide ? ' style="width:min(1120px,96vw)"' : ''}>
      <div class="panel-head"><h2>${title}</h2><span class="subt">${subtitle}</span>
      <button class="x" data-close="1">✕</button></div>
      <div class="panel-body">${body}</div></div>`;
  }

  panelMarkup(name) {
    const p = this.game.player;
    switch (name) {
      case 'inventory':
        return this.panelFrame('Satchel', `${p.inventory.length} / 48 items · ${p.gold} gold`,
          `<div class="inv-layout">
            <div>
              <div class="sect-title">Pack</div>
              <div class="inv-grid" id="invGrid"></div>
            </div>
            <div>
              <div class="sect-title">Equipped</div>
              <div class="equip-slots" id="equipSlots"></div>
              <div class="sect-title">Details</div>
              <div class="item-detail" id="itemDetail"><span class="muted">Select an item.</span></div>
            </div>
          </div>`, true);
      case 'hero':
        return this.panelFrame('Hero', `${p.def.name} · Level ${p.level}`, `<div id="heroBody"></div>`, true);
      case 'journal':
        return this.panelFrame('Journal', 'Quests · Factions · Deeds', `<div id="journalBody"></div>`, true);
      case 'map':
        return this.panelFrame('The Realms', 'Eight kingdoms under one eclipse',
          `<div class="map-big"><canvas id="bigMap" width="1000" height="600"></canvas>
           <div class="map-legend">
             <span><i style="background:#f0d060"></i>Village</span>
             <span><i style="background:#c05050"></i>Dungeon</span>
             <span><i style="background:#c48bff"></i>Void Sanctum</span>
             <span><i style="background:#ffffff"></i>You</span>
           </div></div>`, true);
      case 'pause':
        return this.panelFrame('Paused', 'The realms hold their breath', `
          <div style="display:flex;flex-direction:column;gap:9px;max-width:320px;margin:0 auto">
            <button class="btn primary" data-act="resume">Resume</button>
            <button class="btn" data-act="save">Save Game</button>
            <button class="btn" data-act="help">Controls &amp; Systems</button>
            <button class="btn" data-act="sound">Toggle Sound</button>
            <button class="btn admin-btn" data-act="admin">⚙ Administration</button>
            <button class="btn ghost" data-act="quit">Abandon to Menu</button>
          </div>
          <p class="sys-note" style="text-align:center">Autosaves every 25 seconds. Progress is stored in this browser.</p>`);
      case 'shop':
        return this.panelFrame(this.shopNpc ? this.shopNpc.name : 'Merchant', 'Wares', `
          <div class="shop-list" id="shopList"></div>
          <div class="sect-title">Your gold: <span style="color:var(--gold)">${p.gold}</span></div>
          <p class="sys-note">Right side of your satchel items can be sold from the Satchel (I) while a shop is open.</p>`);
      case 'help':
        return this.panelFrame('Codex', 'Controls & systems', this.helpMarkup(), true);
      case 'admin': {
        const g = this.game;
        return this.panelFrame('Administration', 'Rights of the Architect', `
          <div class="admin-grid">
            <button class="btn ${g.admin.godMode ? 'primary' : ''}" data-act="god">God Mode <b>${g.admin.godMode ? 'ON' : 'OFF'}</b></button>
            <button class="btn ${g.admin.oneShot ? 'primary' : ''}" data-act="oneshot">One-Shot <b>${g.admin.oneShot ? 'ON' : 'OFF'}</b></button>
            <button class="btn ${g.admin.phase ? 'primary' : ''}" data-act="phase">Phase Through Walls <b>${g.admin.phase ? 'ON' : 'OFF'}</b></button>
            <button class="btn" data-act="level">+5 Levels</button>
            <button class="btn" data-act="gold">+5000 Gold</button>
            <button class="btn" data-act="heal">Full Restore</button>
            <button class="btn" data-act="divine">Grant Divine Item</button>
            <button class="btn" data-act="unlock">Unseal Immortal</button>
            <button class="btn" data-act="boss">Summon a Boss</button>
            <button class="btn" data-act="clear">Clear Hostiles</button>
          </div>
          <div class="sect-title">Hero speed <span id="adminSpeedVal" style="color:var(--gold)">${g.admin.speedMul || 1}×</span></div>
          <input class="admin-speed" id="adminSpeed" type="range" min="1" max="20" step="1" value="${g.admin.speedMul || 1}" aria-label="Hero speed multiplier" />
          <div class="admin-speed-scale"><span>1×</span><span>10×</span><span>20×</span></div>
          <div class="sect-title">Travel the realms</div>
          <div class="admin-grid small">
            ${BIOMES.map((b, i) => `<button class="btn ghost" data-biome="${i}">${b.name}</button>`).join('')}
          </div>
          <p class="sys-note">The Immortal is permanently unkillable and one-shots everything, by decree. These toggles extend the same rights to any class. Open this panel any time with <kbd>~</kbd>.</p>
        `, true);
      }
      default:
        return this.panelFrame('Codex', '', this.helpMarkup(), true);
    }
  }

  helpMarkup() {
    return `<div class="help-cols">
      <div>
        <h3>Controls</h3>
        <p><kbd>W A S D</kbd> move · <kbd>Mouse</kbd> aim · <kbd>LMB</kbd> attack<br>
        <kbd>~</kbd> administration panel · <kbd>F5</kbd> quick save<br>
        <kbd>Space</kbd> dash · <kbd>Q</kbd> <kbd>E</kbd> abilities · <kbd>R</kbd> ultimate<br>
        <kbd>1</kbd> health potion · <kbd>2</kbd> mana potion · <kbd>F</kbd> interact<br>
        <kbd>I</kbd> satchel · <kbd>C</kbd> hero · <kbd>J</kbd> journal · <kbd>M</kbd> map · <kbd>Esc</kbd> pause</p>
        <h3>The World</h3>
        <p>Eight biomes, each with its own faction, hazards, loot and dungeon boss. Bosses respawn after five minutes so you can farm their fragments. The village in the Green Kingdom is safe — guards will defend it during world events.</p>
        <h3>Loot</h3>
        <p>Seven rarities from Common to Divine. Higher ranks and higher luck improve your rolls. Rare spawns (Golden Skeleton King, Ancient Demon, Shadow Assassin, Corrupted Dragon, Immortal Guardian Echo) drop divine-tier gear.</p>
      </div>
      <div>
        <h3>Progression</h3>
        <p>Every level grants a skill point. Spend them in the Hero panel across four class nodes. Stats grow automatically; gear adds attack, armor, crit, lifesteal, elemental damage and more.</p>
        <h3>Reputation</h3>
        <p>Killing a faction's servants lowers your standing with them and raises their rivals'. At 25+ standing a faction becomes neutral and sends an envoy to the village selling epic wares. Some quests require that standing.</p>
        <h3>The Secret</h3>
        <p>Defeat the six great bosses to collect Fragments of Eternity. Five fragments open the sealed sanctum in the Void Realm. The Eternal Guardian waits inside. Kill it to unseal <b style="color:#f0d488">THE IMMORTAL</b> — a secret class with triple stats, unkillable flesh and a blow that ends anything it touches.</p>
        <h3>Runes</h3>
        <p>Glowing rune circles rest in every realm and in the village square. Step onto one to claim its boon — healing, mana, fury, wind or warding — then wait for it to rekindle.</p>
        <div class="sys-note">Save data lives in this browser's localStorage. Boss kills, quests, reputation, gear and world seed persist.</div>
      </div>
    </div>`;
  }

  bindPanel(name, wrap) {
    wrap.querySelectorAll('[data-close]').forEach((b) => b.addEventListener('click', () => this.closePanels()));
    if (name === 'inventory') {
      this.renderInventory(wrap);
    } else if (name === 'hero') {
      this.renderHero(wrap);
    } else if (name === 'journal') {
      this.renderJournal(wrap);
    } else if (name === 'shop') {
      this.renderShop(wrap);
    } else if (name === 'admin') {
      wrap.querySelectorAll('[data-act]').forEach((b) => b.addEventListener('click', () => {
        const act = b.dataset.act;
        if (act === 'god' || act === 'oneshot' || act === 'phase') {
          const key = act === 'god' ? 'godMode' : act === 'phase' ? 'phase' : 'oneShot';
          this.game.adminToggle(key);
          b.classList.toggle('primary', this.game.admin[key]);
          const label = act === 'god' ? 'God Mode' : act === 'phase' ? 'Phase Through Walls' : 'One-Shot';
          b.innerHTML = `${label} <b>${this.game.admin[key] ? 'ON' : 'OFF'}</b>`;
        } else if (act === 'level') this.game.adminLevel(5);
        else if (act === 'gold') this.game.adminGold(5000);
        else if (act === 'heal') this.game.adminHeal();
        else if (act === 'divine') this.game.adminDivine();
        else if (act === 'unlock') this.passwordPrompt('Unseal the Immortal', (ok) => {
          if (ok) { this.game.adminUnlock(); this.openPanel('admin'); }
        });
        else if (act === 'boss') this.game.adminSpawnBoss();
        else if (act === 'clear') this.game.adminClear();
      }));
      const speed = wrap.querySelector('#adminSpeed');
      if (speed) {
        const val = wrap.querySelector('#adminSpeedVal');
        speed.addEventListener('input', () => {
          this.game.adminSpeed(speed.value);
          if (val) val.textContent = `${speed.value}×`;
        });
      }
      wrap.querySelectorAll('[data-biome]').forEach((b) => b.addEventListener('click', () => {
        this.game.adminTeleport(Number(b.dataset.biome));
      }));
    } else if (name === 'pause') {
      wrap.querySelectorAll('[data-act]').forEach((b) => {
        b.addEventListener('click', () => {
          const act = b.dataset.act;
          if (act === 'resume') this.closePanels();
          else if (act === 'save') { this.game.save(); this.toast('Game saved.', 'good'); }
          else if (act === 'sound') { this.game.audio.toggle(); this.toast('Sound toggled.', 'good'); }
          else if (act === 'help') this.openPanel('help');
          else if (act === 'admin') this.openPanel('admin');
          else if (act === 'quit') { this.game.save(); this.closePanels(); this.game.paused = true; document.getElementById('hud').classList.add('hidden'); this.showMenu(); }
        });
      });
    }
  }

  // ---------------- inventory ----------------
  renderInventory(wrap) {
    this.invWrap = wrap;
    const p = this.game.player;
    const grid = wrap.querySelector('#invGrid');
    grid.innerHTML = '';
    const items = p.inventory;
    for (const item of items) {
      grid.appendChild(this.itemCell(item));
    }
    for (let i = items.length; i < 32; i++) {
      const d = document.createElement('div');
      d.className = 'cell';
      d.style.opacity = 0.25;
      grid.appendChild(d);
    }
    const slots = wrap.querySelector('#equipSlots');
    slots.innerHTML = '';
    for (const slotName of ['weapon', 'armor', 'trinket']) {
      const it = p.equipment[slotName];
      const div = document.createElement('div');
      div.className = 'eq-slot' + (it ? '' : ' empty');
      div.innerHTML = `<span class="slot-name">${slotName}</span>
        <span class="ico">${it ? it.icon : '—'}</span>
        <span class="nm" style="color:${it ? it.color : '#4e4b43'}">${it ? it.name : 'Empty'}</span>`;
      if (it) div.addEventListener('click', () => { this.selectedItem = it; this.showItemDetail(wrap, it, true); });
      slots.appendChild(div);
    }
    this.showItemDetail(wrap, this.selectedItem && items.includes(this.selectedItem) ? this.selectedItem : null);
  }

  itemCell(item) {
    const d = document.createElement('div');
    const rarity = RARITY_BY_ID[item.rarity] || RARITIES[0];
    d.className = 'cell' + (this.selectedItem === item ? ' sel' : '');
    d.innerHTML = `<span class="ico" style="filter:drop-shadow(0 0 6px ${rarity.color}55)">${item.icon || '◈'}</span>
      ${item.count > 1 ? `<span class="cnt">${item.count}</span>` : ''}
      <span class="rar" style="border-color:${rarity.color}55"></span>`;
    d.addEventListener('click', () => {
      this.selectedItem = item;
      if (this.invWrap) this.renderInventory(this.invWrap);
    });
    return d;
  }

  showItemDetail(wrap, item, equipped = false) {
    const box = wrap.querySelector('#itemDetail');
    if (!box) return;
    if (!item) { box.innerHTML = '<span class="muted">Select an item.</span>'; return; }
    const rarity = RARITY_BY_ID[item.rarity] || RARITIES[0];
    const stats = item.stats ? Object.entries(item.stats).filter(([, v]) => v) : [];
    const statLabels = {
      atk: 'Attack', def: 'Armor', hp: 'Health', mana: 'Mana', crit: 'Critical %',
      lifesteal: 'Lifesteal %', fire: 'Fire damage', poison: 'Poison damage', ice: 'Ice damage',
      attackSpeed: 'Attack speed %', manaRegen: 'Mana regen /s', luck: 'Luck', speed: 'Move speed',
    };
    box.innerHTML = `
      <h3 style="color:${rarity.color}">${item.name}</h3>
      <div class="it-sub">${rarity.name} ${item.kind}${item.tier ? ' · Tier ' + item.tier : ''}</div>
      <div class="idesc">${item.desc || ''}</div>
      ${item.effect ? `<div class="stat-row"><span>${item.desc}</span></div>` : ''}
      ${stats.map(([k, v]) => `<div class="stat-row"><span>${statLabels[k] || k}</span><b>+${v}</b></div>`).join('')}
      <div class="stat-row"><span>Value</span><b>◈ ${item.value || item.price || 0}</b></div>
      <div class="actions">
        ${item.kind === 'weapon' || item.kind === 'armor' || item.kind === 'trinket'
          ? `<button class="btn small" data-do="equip">${equipped ? 'Unequip' : 'Equip'}</button>` : ''}
        ${item.kind === 'potion' ? '<button class="btn small" data-do="use">Drink</button>' : ''}
        ${this.shopNpc ? '<button class="btn small" data-do="sell">Sell</button>' : ''}
        <button class="btn small ghost" data-do="drop">Drop</button>
      </div>`;
    box.querySelectorAll('[data-do]').forEach((b) => b.addEventListener('click', () => {
      const act = b.dataset.do;
      if (act === 'equip') {
        if (equipped) this.game.unequipItem(item.kind);
        else this.game.equipItem(item);
        this.selectedItem = null;
        this.renderInventory(wrap);
      } else if (act === 'use') {
        this.game.usePotion(item);
        this.renderInventory(wrap);
      } else if (act === 'sell') {
        this.game.sellItem(item);
        this.selectedItem = null;
        this.renderInventory(wrap);
      } else if (act === 'drop') {
        const p = this.game.player;
        p.inventory = p.inventory.filter((i) => i !== item);
        this.selectedItem = null;
        this.game.ui.refreshInventory();
        this.renderInventory(wrap);
      }
    }));
  }

  refreshInventory() {
    if (this.activePanel === 'inventory') {
      const panel = this.el.overlays.querySelector('.panel-body');
      if (panel) this.renderInventory(panel);
    }
  }

  // ---------------- hero ----------------
  renderHero(wrap) {
    const p = this.game.player, s = p.s;
    const nodes = SKILL_NODES[p.classId] || [];
    const body = wrap.querySelector('#heroBody');
    const mods = p.buffs.map((b) => `${b.name} ${Math.ceil(b.t)}s`).join(' · ');
    body.innerHTML = `
      <div class="hero-top">
        <div class="hero-portrait">${p.def.emoji}</div>
        <div style="flex:1">
          <div class="hero-name" style="color:${p.def.color}">${p.def.name}</div>
          <div class="hero-sub">Level ${p.level} · ${p.def.role} · Skill points: ${p.skillPoints}</div>
          <div class="xp-wide"><div id="heroXpFill" style="width:${clamp(p.xp / p.maxXp, 0, 1) * 100}%"></div></div>
          <div class="hero-sub">${Math.floor(p.xp)} / ${p.maxXp} XP · ${p.kills} kills · ${p.bossKills} bosses</div>
        </div>
        <div style="text-align:right;font-family:var(--mono);font-size:10px;color:#8e897a">
          <div>Gold ◈ <b style="color:var(--gold)">${p.gold}</b></div>
          <div>Fragments 💠 <b style="color:#f0d060">${p.countItem('fragment')} / 5</b></div>
          <div>Playtime ${Math.floor(p.playTime / 60)}m</div>
        </div>
      </div>
      <div class="panel-cols">
        <div>
          <div class="sect-title">Attributes</div>
          ${[['Health', Math.round(s.hp)], ['Mana', Math.round(s.mana)], ['Attack', s.atk], ['Armor', s.def],
            ['Luck', Math.round(s.luck)], ['Critical', s.crit.toFixed(1) + '%'], ['Lifesteal', s.lifesteal.toFixed(0) + '%'],
            ['Mana regen', s.manaRegen.toFixed(1) + '/s'], ['Move speed', Math.round(s.speed)],
            ['Ability power', '+' + Math.round(s.abilityPct * 100) + '%']]
            .map(([k, v]) => `<div class="stat-row"><span>${k}</span><b>${v}</b></div>`).join('')}
          <div class="sect-title">Passives</div>
          <div class="stat-row"><span style="color:#d8c18a">✦ ${p.def.passive.name}</span></div>
          <div style="font-size:11px;color:#8e897a;line-height:1.6">${p.def.passive.desc}</div>
          ${p.def.passive2 ? `<div class="stat-row" style="margin-top:6px"><span style="color:#d8c18a">✦ ${p.def.passive2.name}</span></div>
            <div style="font-size:11px;color:#8e897a;line-height:1.6">${p.def.passive2.desc}</div>` : ''}
          ${mods ? `<div class="sect-title">Active effects</div><div style="font-size:11px;color:#9a8f6e">${mods}</div>` : ''}
        </div>
        <div>
          <div class="sect-title">Skill Tree — ${p.skillPoints} point(s)</div>
          <div class="skill-tree">
            ${nodes.map((n, i) => {
              const owned = p.learned.includes(i);
              const canBuy = !owned && p.skillPoints > 0 && p.level >= n.req;
              return `<div class="skill-node ${owned ? 'owned' : canBuy ? '' : 'locked'}" data-skill="${i}">
                <div class="sn-name">${n.name}</div>
                <div class="sn-desc">${n.desc}</div>
                <div class="sn-cost">${owned ? '✓' : 'Lv ' + n.req}</div>
              </div>`;
            }).join('')}
          </div>
          <div class="sect-title">Abilities</div>
          ${p.abilities.map((a, i) => `<div class="stat-row" style="align-items:flex-start;display:block;padding:5px 0">
            <b style="color:#e0d5bb">${['Q', 'E', 'R'][i]} · ${a.name}</b>
            <span style="color:#7f7a6c;float:right;font-size:9.5px">${a.cost} MP · ${a.cd}s</span>
            <div style="font-size:11px;color:#948e7e;margin-top:2px">${a.desc}</div></div>`).join('')}
        </div>
      </div>`;
    body.querySelectorAll('[data-skill]').forEach((el) => el.addEventListener('click', () => {
      const idx = Number(el.dataset.skill);
      const node = nodes[idx];
      if (p.learned.includes(idx)) return;
      if (p.skillPoints <= 0) { this.toast('No skill points available.', 'bad'); return; }
      if (p.level < node.req) { this.toast(`Requires level ${node.req}.`, 'bad'); return; }
      p.learned.push(idx);
      p.skillPoints--;
      p.recalc();
      this.game.audio.sfx('levelup');
      this.toast(`Learned ${node.name}.`, 'good');
      this.renderHero(wrap);
      this.refreshHUD();
    }));
  }

  // ---------------- journal ----------------
  renderJournal(wrap) {
    const g = this.game;
    const p = g.player;
    const body = wrap.querySelector('#journalBody');
    const active = this.activeQuests();
    const done = Object.entries(g.questState).filter(([, s]) => s.state === 'done');
    const qHtml = (quest, st) => {
      const objs = quest.objectives.map((o, i) => {
        const cur = Math.floor(st.progress[i] || 0);
        const ok = cur >= o.count;
        return `<div class="q-obj ${ok ? 'ok' : ''}"><span>${ok ? '✓' : '•'} ${o.label}</span><span class="pct">${Math.min(cur, o.count)}/${o.count}</span></div>`;
      }).join('');
      const r = quest.rewards || {};
      const rw = [r.xp ? `${r.xp} XP` : '', r.gold ? `${r.gold} gold` : '', r.fragment ? 'Fragment of Eternity' : '']
        .filter(Boolean).join(' · ');
      return `<div class="q-entry ${st.state === 'done' ? 'done' : ''}">
        <h3>${quest.name}<span class="qs">${quest.type}</span></h3>
        <p>${quest.desc}</p>${objs}
        <div class="q-reward">Reward: ${rw || '—'}</div></div>`;
    };
    const bosses = BOSSES.map((b) => {
      const rec = g.bossRecords[b.id] || {};
      const killed = !!rec.defeated;
      return `<div class="stat-row"><span style="color:${killed ? '#7fbf88' : '#8e897a'}">${killed ? '✓' : '✕'} ${b.name}</span><b style="color:#6f6a5d;font-size:9px">${BIOMES[b.biome].name}</b></div>`;
    }).join('');
    body.innerHTML = `<div class="panel-cols">
      <div>
        <div class="sect-title">Active Quests</div>
        ${active.length ? active.map(({ quest, st }) => qHtml(quest, st)).join('') : '<p class="muted" style="font-size:12px">No active quests. Speak to the quest board in the village.</p>'}
        <div class="sect-title">Completed</div>
        ${done.length ? done.map(([id, st]) => {
          const q = QUESTS.find((x) => x.id === id);
          return q ? `<div class="q-entry done"><h3>${q.name}<span class="qs">done</span></h3></div>` : '';
        }).join('') : '<p class="muted" style="font-size:12px">Nothing finished yet.</p>'}
      </div>
      <div>
        <div class="sect-title">Faction Standing</div>
        ${FACTIONS.map((f) => {
          const v = g.rep[f.id] || 0;
          return `<div class="fac-row" style="flex-wrap:wrap">
            <span class="sw" style="background:${f.color}"></span>
            <span class="fname">${f.name}</span>
            <span class="fbar"><i style="left:${v < 0 ? 50 + v / 2 : 50}%;width:${Math.abs(v) / 2}%;background:${v < 0 ? '#8a3a3a' : '#8d7440'}"></i><span class="mid"></span></span>
            <span class="fval">${g.repLabel(v)} ${v > 0 ? '+' : ''}${Math.round(v)}</span>
            <span class="fdesc">${f.desc} Rivals: ${f.rivals.map((r) => FACTIONS.find((x) => x.id === r).name).join(', ')}</span>
          </div>`;
        }).join('')}
        <div class="sect-title">Great Enemies</div>
        ${bosses}
        <div class="sect-title">The Secret</div>
        <p style="font-size:11.5px;color:#948e7e;line-height:1.65;font-style:italic">
          ${p.countItem('fragment') >= 5
            ? 'You carry enough eternity to break the seal. Find the sanctum in the Void Realm.'
            : 'The Immortal sleeps beneath the Void Realm. Six crowns guard the fragments that wake it.'}
        </p>
      </div>
    </div>`;
  }

  // ---------------- map ----------------
  renderBigMap(wrap) {
    const g = this.game;
    const canvas = wrap.querySelector('#bigMap');
    if (!canvas) return;
    const ctx = canvas.getContext('2d');
    ctx.imageSmoothingEnabled = false;
    if (!this.minimapBase) this.buildMinimapBase();
    ctx.drawImage(this.minimapBase, 0, 0, canvas.width, canvas.height);
    const sx = canvas.width / WORLD_W, sy = canvas.height / WORLD_H;
    const mark = (tx, ty, color, label) => {
      ctx.fillStyle = color;
      ctx.beginPath(); ctx.arc(tx * sx, ty * sy, 5, 0, 7); ctx.fill();
      ctx.strokeStyle = 'rgba(0,0,0,.8)'; ctx.lineWidth = 1.5; ctx.stroke();
      ctx.fillStyle = 'rgba(240,235,220,.8)';
      ctx.font = '9px "SF Mono", monospace';
      ctx.textAlign = 'center';
      ctx.fillText(label, tx * sx, ty * sy - 9);
    };
    BIOMES.forEach((b) => {
      const cx = (b.col * 50 + 25) * sx;
      const cy = (b.row * 60 + 30) * sy;
      ctx.fillStyle = 'rgba(240,230,200,.42)';
      ctx.font = '11px Georgia, serif';
      ctx.textAlign = 'center';
      ctx.fillText(b.name.toUpperCase(), cx, cy);
      ctx.fillStyle = 'rgba(200,180,120,.3)';
      ctx.fillRect(b.col * 50 * sx, b.row * 60 * sy, 50 * sx, 1);
    });
    const v = g.world.village;
    mark(v.x + v.w / 2, v.y + v.h / 2, '#f0d060', 'Village');
    for (const d of g.world.dungeons) mark(d.cx, d.cy, '#c05050', d.name);
    if (g.world.sanctum) mark(g.world.sanctum.x + g.world.sanctum.w / 2, g.world.sanctum.y + g.world.sanctum.h / 2, '#c48bff', 'Sanctum');
    ctx.fillStyle = '#ffffff';
    ctx.beginPath(); ctx.arc(g.player.x / TILE * sx, g.player.y / TILE * sy, 4, 0, 7); ctx.fill();
    ctx.strokeStyle = '#000'; ctx.lineWidth = 1.5; ctx.stroke();
  }

  // ---------------- shop ----------------
  openShop(npc) {
    this.shopNpc = npc;
    this.shopType = npc.shop;
    this.shopStock = this.game.getShopItems(npc.shop);
    if (!this.shopStock.length) {
      this.toast('The envoy has nothing for you yet. Earn faction standing (25+).', 'bad');
      this.shopNpc = null;
      return;
    }
    this.openPanel('shop');
  }

  renderShop(wrap) {
    const list = wrap.querySelector('#shopList');
    const p = this.game.player;
    list.innerHTML = '';
    this.shopStock.forEach((entry) => {
      const it = entry.item;
      const rarity = RARITY_BY_ID[it.rarity] || RARITIES[0];
      const el = document.createElement('div');
      el.className = 'shop-item' + (p.gold < entry.price ? ' na' : '');
      el.innerHTML = `<span class="ico">${it.icon}</span>
        <div class="s-info"><div class="s-name" style="color:${it.color}">${it.name}</div>
        <div class="s-sub">${rarity.name} ${it.kind}${it.count > 1 ? ' ×' + it.count : ''}</div></div>
        <span class="s-cost">◈ ${entry.price}</span>`;
      el.addEventListener('click', () => {
        if (this.game.buyItem(entry)) {
          this.shopStock = this.game.getShopItems(this.shopType);
          this.renderShop(wrap);
          this.refreshHUD();
        }
      });
      list.appendChild(el);
    });
  }

  // ---------------- dialogue ----------------
  dialogLines(npc) {
    const g = this.game;
    switch (npc.dialog) {
      case 'potions': return `Potions, blades, and small miracles. All priced fairly — mostly. The realms have been unkind to inventory.`;
      case 'smith': return `Bring me iron and bone and I will make something that outlives you. Probably.`;
      case 'healer': return `The Dawn still listens, even under this eclipse. Rest here, wanderer.`;
      case 'board': return `Notices, bounties and the occasional warning nobody read in time.`;
      case 'envoy': return `The factions watch you, wanderer. Reputation is a currency older than gold, and rather harder to carry.`;
      case 'inn': return `A bed, a bowl, and a door that locks. Thirty gold, and the world can end without you for a night.`;
      default: return `...`;
    }
  }


  openDialogue(npc) {
    this.closePanels();
    const g = this.game;
    const isShop = !!npc.shop;
    const wrap = document.createElement('div');
    wrap.className = 'panel-wrap';
    const opts = [];
    if (npc.dialog === 'board') {
      opts.push({ label: 'Read the notices (Journal)', act: () => { this.closePanels(); this.openPanel('journal'); } });
      for (const q of g.availableQuests()) {
        const need = q.requireRep ? ` · needs ${q.requireRep} standing` : '';
        opts.push({ label: `Accept — ${q.name}${need}`, act: () => {
          g.startQuest(q.id);
          this.closePanels();
          this.openPanel('journal');
        } });
      }
    }
    if (isShop) opts.push({ label: npc.shop === 'faction' ? 'Browse faction wares' : 'Trade', act: () => { this.closePanels(); this.openShop(npc); } });
    if (npc.dialog === 'healer') opts.push({ label: 'Receive the Dawn\'s blessing (heal)', act: () => {
      g.player.hp = g.player.s.hp; g.player.mana = g.player.s.mana; g.player.recalc();
      g.player.buffs = g.player.buffs.filter((b) => !b.negative);
      this.toast('Fully restored.', 'good'); this.audioSfx('levelup'); this.closePanels(); this.refreshHUD();
    } });
    if (npc.dialog === 'inn') opts.push({ label: 'Rest until dawn (30g)', act: () => {
      if (g.player.gold < 30) { this.toast('Not enough gold.', 'bad'); return; }
      g.player.gold -= 30;
      g.player.hp = g.player.s.hp; g.player.mana = g.player.s.mana;
      g.timeOfDay = 0.18;
      g.time += 90;
      g.save();
      this.toast('You rest. Dawn returns. Game saved.', 'good');
      this.audioSfx('quest');
      this.closePanels(); this.refreshHUD();
    } });
    opts.push({ label: 'Leave', act: () => this.closePanels() });
    wrap.innerHTML = `<div class="panel dlg">
      <div class="panel-body">
        <div class="speaker"><div class="sp-face">${npc.emoji || '👤'}</div>
          <div><div class="sp-name">${npc.name}</div><div class="sp-role">${npc.role}</div></div>
          <button class="x" data-close="1" style="margin-left:auto;background:none;border:1px solid #3a362e;color:#a09a88;width:28px;height:28px">✕</button>
        </div>
        <div class="sp-text">“${this.dialogLines(npc)}”</div>
        <div class="opts">${opts.map((o, i) => `<button class="opt" data-opt="${i}">${o.label}</button>`).join('')}</div>
      </div></div>`;
    this.el.overlays.appendChild(wrap);
    this.el.overlays.style.pointerEvents = 'auto';
    this.activePanel = 'dialogue';
    this.game.paused = true;
    wrap.querySelectorAll('[data-close]').forEach((b) => b.addEventListener('click', () => this.closePanels()));
    wrap.querySelectorAll('[data-opt]').forEach((b) => b.addEventListener('click', () => opts[Number(b.dataset.opt)].act()));
  }

  plotDialog(plot) {
    this.closePanels();
    const g = this.game;
    const can = g.player.gold >= plot.price;
    const opts = [];
    if (!plot.owned) {
      opts.push({
        label: can ? `Buy the plot (${plot.price}g)` : `Need ${plot.price}g — you have ${g.player.gold}g`,
        act: () => { if (g.buyPlot(plot)) this.closePanels(); },
      });
    }
    opts.push({ label: 'Leave', act: () => this.closePanels() });
    const wrap = document.createElement('div');
    wrap.className = 'panel-wrap';
    wrap.innerHTML = `<div class="panel dlg">
      <div class="panel-body">
        <div class="speaker"><div class="sp-face">🏷</div>
          <div><div class="sp-name">${plot.name}</div><div class="sp-role">${plot.townName} · building plot</div></div>
          <button class="x" data-close="1" style="margin-left:auto;background:none;border:1px solid #3a362e;color:#a09a88;width:28px;height:28px">✕</button>
        </div>
        <div class="sp-text">“A marked lot in ${plot.townName}. Buy it and a house goes up: a roof, a door, and a place that is yours.”</div>
        <div class="opts">${opts.map((o, i) => `<button class="opt" data-opt="${i}">${o.label}</button>`).join('')}</div>
      </div></div>`;
    this.el.overlays.appendChild(wrap);
    this.el.overlays.style.pointerEvents = 'auto';
    this.activePanel = 'dialogue';
    this.game.paused = true;
    wrap.querySelectorAll('[data-close]').forEach((b) => b.addEventListener('click', () => this.closePanels()));
    wrap.querySelectorAll('[data-opt]').forEach((b) => b.addEventListener('click', () => opts[Number(b.dataset.opt)].act()));
  }

  // The lore of an open-world building, read at its door.
  buildingLore(b) {
    if (!b) return;
    this.closePanels();
    const glyph = {
      cottage: '🏠', farm: '🌾', barn: '🌾', tower: '🗼', mill: '🌬', shrine: '⛩',
      smithy: '🔨', ruin: '🏚', hermit: '🛖', hamlet: '🏘',
    }[b.type] || '🏠';
    const wrap = document.createElement('div');
    wrap.className = 'panel-wrap';
    wrap.innerHTML = `<div class="panel dlg">
      <div class="panel-body">
        <div class="speaker"><div class="sp-face">${glyph}</div>
          <div><div class="sp-name">${b.name}</div><div class="sp-role">${b.typeLabel}${b.group ? ' · Hollowbrook' : ' · the open road'}</div></div>
          <button class="x" data-close="1" style="margin-left:auto;background:none;border:1px solid #3a362e;color:#a09a88;width:28px;height:28px">✕</button>
        </div>
        <div class="sp-text">“${b.lore}”</div>
        <div class="opts"><button class="opt" data-opt="0">Step back</button></div>
      </div></div>`;
    this.el.overlays.appendChild(wrap);
    this.el.overlays.style.pointerEvents = 'auto';
    this.activePanel = 'dialogue';
    this.game.paused = true;
    wrap.querySelectorAll('[data-close]').forEach((el) => el.addEventListener('click', () => this.closePanels()));
    wrap.querySelectorAll('[data-opt]').forEach((el) => el.addEventListener('click', () => this.closePanels()));
  }

  healerDialog(npc) { this.openDialogue(npc); }
  innDialog(npc) { this.openDialogue(npc); }
}

function hexToRgb(hex) {
  const n = parseInt(hex.slice(1), 16);
  return { r: (n >> 16) & 255, g: (n >> 8) & 255, b: n & 255 };
}
