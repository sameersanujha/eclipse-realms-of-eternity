// ============================================================================
// ECLIPSE — Hero Select  (cinematic character-selection screen)
// Re-skins the existing class screen; all gameplay wiring is reused:
//   #btnStart (claim) · #btnBackMenu · #seedInput/#btnRandomSeed · class cards
// Art is drawn as vector "concept silhouettes" so it ships without binaries;
// drop assets/characters/<id>/portrait.png in later and it is used instead.
// ============================================================================
import { CLASSES, ABILITIES } from './data.js';
import { TAGS, characterSVG, BG_SVG } from './hs-art.js';
import { CSS } from './hs-style.js';

const SOUND_KEY = 'eclipse.hs.sound';
const FX_KEY = 'eclipse.hs.fx';
const soundOn = () => localStorage.getItem(SOUND_KEY) !== '0';
const fxOn = () => localStorage.getItem(FX_KEY) !== '0';



const styleEl = document.createElement('style');
styleEl.id = 'hero-select-style';
styleEl.textContent = CSS;
document.head.appendChild(styleEl);

// ============================ helpers ======================================
const STAT_META = [
  { key: 'hp', label: 'HP', color: '#E74747', icon: '<path d="M8 13S2 9.6 2 5.9A3.2 3.2 0 0 1 8 4a3.2 3.2 0 0 1 6 1.9C14 9.6 8 13 8 13z"/>' },
  { key: 'atk', label: 'Attack', color: '#E8934A', icon: '<path d="M12.5 2.5 6 9l1 1 6.5-6.5zM5 10l-3 3 1 1 3-3zM11 5l2 2"/>' },
  { key: 'def', label: 'Defense', color: '#4287FF', icon: '<path d="M8 1.5 3 3.5v4.8c0 3 2.2 5.4 5 6.2 2.8-.8 5-3.2 5-6.2V3.5z"/>' },
  { key: 'mana', label: 'Mana', color: '#A855F7', icon: '<path d="M8 1.6C6 4.5 4 6.6 4 9.2A4 4 0 0 0 12 9.2C12 6.6 10 4.5 8 1.6z"/>' },
  { key: 'luck', label: 'Luck', color: '#45B879', icon: '<path d="M8 2.4 9.6 6l3.8.3-2.9 2.4.9 3.6L8 10.4 4.6 12.3l.9-3.6L2.6 6.3 6.4 6z"/>' },
  { key: 'speed', label: 'Speed', color: '#5ED3D3', icon: '<path d="M2 9h8l-2.5 2.5M2 5h11"/>' },
];

function iconSVG(meta, size = 13) {
  return `<svg viewBox="0 0 16 16" width="${size}" height="${size}" fill="none" stroke="${meta.color}"
    stroke-width="1.3" stroke-linecap="round" stroke-linejoin="round" opacity=".95">${meta.icon}</svg>`;
}

function tagsFor(c) {
  return TAGS[c.id] || [c.role, 'Balanced', 'Adaptive'];
}

function maxStats() {
  const out = {};
  const roster = CLASSES.filter((c) => !c.secret);
  for (const c of roster) {
    for (const k of ['hp', 'atk', 'def', 'mana', 'luck', 'speed']) {
      out[k] = Math.max(out[k] || 0, c.stats[k] || 0);
    }
  }
  return out;
}
const STAT_MAX = maxStats();

function barPct(key, value) {
  const max = STAT_MAX[key] || 1;
  return Math.max(7, Math.min(100, Math.round(Math.pow(value / max, 0.58) * 100)));
}

function sfx(ui, name) {
  if (!soundOn()) return;
  try { ui.game.audio.sfx(name); } catch (e) { /* audio not started yet */ }
}

function abilityTile(ability) {
  if (!ability) return '';
  return `<div class="hs-ab${ability.ult ? ' ult' : ''}" tabindex="0">
    <span class="g">${ability.glyph || '✦'}</span>
    <span class="nm">${ability.name}</span>
    <span class="k">${ability.key || ''}</span>
    <span class="hs-tip">
      <span class="t">${ability.name}${ability.ult ? ' · Ultimate' : ''}</span>
      <span class="d">${(ability.desc || '').replace('ULTIMATE — ', '')}</span>
      <span class="m"><span>Mana <b>${ability.cost ?? '—'}</b></span><span>Cooldown <b>${ability.cd ? ability.cd + 's' : '—'}</b></span></span>
    </span>
  </div>`;
}

function infoMarkup(c, locked) {
  const tags = tagsFor(c);
  if (locked) {
    return `
      <div class="corner tl"></div><div class="corner tr"></div><div class="corner bl"></div><div class="corner br"></div>
      <div class="hs-ihead">
        <div class="hs-role">Hidden Class</div>
        <h2 style="color:#c9a96a">The Immortal</h2>
        <div class="hs-subline">God of Eternity</div>
      </div>
      <div class="hs-idivider"></div>
      <p class="hs-idesc">The last secret of the Eclipse. Its page in the codex is burned black — only the shape of a crown remains.</p>
      <div class="hs-sealed">
        <div class="lk">🔒</div>
        <b>Sealed</b>
        <p>Defeat the <b style="color:#d9b66f">Eternal Guardian</b> in the deep ruins, or enter the Architect's code at the admin altar (<b style="color:#d9b66f">~</b>).</p>
      </div>
      <div class="hs-sh">Traits</div>
      <div class="hs-chips">${tags.map((t) => `<span class="hs-chip">${t}</span>`).join('')}</div>
      <div class="hs-note">Cannot be claimed until unsealed</div>`;
  }
  const stats = STAT_META.map((meta) => {
    const value = c.stats[meta.key] || 0;
    return `<div class="hs-row">
      <span class="ic">${iconSVG(meta)}</span>
      <span class="lbl">${meta.label}</span>
      <span class="track"><span class="fill" style="background:linear-gradient(90deg,${meta.color}55,${meta.color}); color:${meta.color}" data-pct="${barPct(meta.key, value)}"></span></span>
      <span class="val">${value.toLocaleString()}</span>
    </div>`;
  }).join('');

  const abilities = (c.abilities || []).map((id) => ABILITIES[id]).filter(Boolean);
  return `
    <div class="corner tl"></div><div class="corner tr"></div><div class="corner bl"></div><div class="corner br"></div>
    <div class="hs-ihead">
      <div class="hs-role">Combat Role</div>
      <h2 style="color:${c.color || '#f2e7c9'}">${c.name}</h2>
      <div class="hs-subline">${c.role}</div>
    </div>
    <div class="hs-idivider"></div>
    <p class="hs-idesc">${c.desc}</p>
    <div class="hs-chips">${tags.map((t) => `<span class="hs-chip">${t}</span>`).join('')}</div>

    <div class="hs-sh">Attributes</div>
    <div class="hs-rows">${stats}</div>

    <div class="hs-sh">Passive</div>
    <div class="hs-passive">
      <span class="pi">✦</span>
      <span><b>${c.passive ? c.passive.name : '—'}</b><span>${c.passive ? c.passive.desc : ''}</span>
      ${c.passive2 ? `<span style="color:#c3ab7c;margin-top:3px;display:block">${c.passive2.name} — ${c.passive2.desc}</span>` : ''}</span>
    </div>

    <div class="hs-sh">Abilities</div>
    <div class="hs-abs">${abilities.map(abilityTile).join('')}</div>`;
}

// ============================ build =======================================
function shell(ui) {
  const root = document.getElementById('classSelect');
  if (!root || root.querySelector('.hs-shell')) return root;
  const grid = document.getElementById('classGrid');
  const start = document.getElementById('btnStart');
  const back = document.getElementById('btnBackMenu');
  const seedRow = root.querySelector('.seed-row');
  const detail = document.getElementById('classDetail');
  const head = root.querySelector('.cs-head');
  if (!grid || !start || !back) return root;
  root.classList.add('hs');

  const title = head && head.querySelector('h1');
  if (title) title.textContent = 'Claim Your Hero';

  const bg = document.createElement('div');
  bg.className = 'hs-bg';
  bg.innerHTML = `${BG_SVG}
    <div class="hs-clouds"><div class="hs-cloud"></div><div class="hs-cloud c2"></div><div class="hs-cloud c3"></div></div>
    <div class="hs-motes">${Array.from({ length: 18 }, (_, i) => {
      const left = (i * 97) % 100;
      const delay = (i * 1.7) % 14;
      const dur = 15 + (i % 7) * 3;
      const size = 2 + (i % 3);
      return `<span class="hs-mote" style="left:${left}%; bottom:-6vh; width:${size}px; height:${size}px; animation-delay:-${delay}s; animation-duration:${dur}s"></span>`;
    }).join('')}</div>
    <div class="hs-vignette"></div>`;

  const shellEl = document.createElement('div');
  shellEl.className = 'hs-shell';
  const top = document.createElement('div');
  top.className = 'hs-top';
  top.innerHTML = `
    <div class="hs-side">
      <button class="hs-iconbtn" id="hsSound" title="Toggle sound"></button>
      <button class="hs-iconbtn" id="hsFx" title="Toggle visual effects"></button>
    </div>
    <div class="hs-titlewrap"><div class="cs-head"><h1>Claim Your Hero</h1></div>
      <div class="hs-sub">Choose your path · <b>${CLASSES.filter((c) => !c.secret || (ui.game.meta && ui.game.meta.unlockedImmortal)).length}</b> classes · one eclipse</div>
    </div>
    <div class="hs-side right">
      <button class="hs-iconbtn" id="hsInfo" title="Class stats explained">ⓘ</button>
    </div>`;

  const body = document.createElement('div');
  body.className = 'hs-body';
  const showcase = document.createElement('div');
  showcase.className = 'hs-showcase';
  const stage = grid;
  stage.className = 'hs-stage';

  const controls = document.createElement('div');
  controls.className = 'hs-controls';
  controls.innerHTML = `<button class="hs-arrow" id="hsPrev" aria-label="Previous hero">❮</button>`;
  start.className = 'hs-claim';
  start.innerHTML = `Claim<span class="hs-claim-sub">Begin the Eclipse</span>`;
  start.setAttribute('aria-label', 'Claim selected hero');
  controls.appendChild(start);
  const nextBtn = document.createElement('button');
  nextBtn.className = 'hs-arrow';
  nextBtn.id = 'hsNext';
  nextBtn.setAttribute('aria-label', 'Next hero');
  nextBtn.textContent = '❯';
  controls.appendChild(nextBtn);

  const subrow = document.createElement('div');
  subrow.className = 'hs-subrow';
  const backWrap = document.createElement('div');
  backWrap.appendChild(back);
  const seedWrap = document.createElement('div');
  if (seedRow) seedWrap.appendChild(seedRow);
  subrow.append(backWrap, seedWrap);

  if (detail) {
    detail.className = 'hs-hidden';
    subrow.appendChild(detail);
  }

  showcase.append(stage, controls, subrow);

  const info = document.createElement('aside');
  info.className = 'hs-info';
  info.id = 'hsInfoPanel';

  body.append(showcase, info);
  shellEl.append(top, body);

  const oldTitle = head;
  root.replaceChildren(bg, shellEl);
  if (oldTitle) oldTitle.remove();

  ui._hsIdx = undefined;
  bindShell(ui, root);
  return root;
}

function bindShell(ui, root) {
  const prev = root.querySelector('#hsPrev');
  const next = root.querySelector('#hsNext');
  if (prev) prev.addEventListener('click', () => step(ui, -1));
  if (next) next.addEventListener('click', () => step(ui, 1));

  const soundBtn = root.querySelector('#hsSound');
  const fxBtn = root.querySelector('#hsFx');
  const paintToggles = () => {
    if (soundBtn) {
      soundBtn.textContent = soundOn() ? '♪ SND' : '✕ SND';
      soundBtn.classList.toggle('off', !soundOn());
      soundBtn.title = soundOn() ? 'Sound on' : 'Sound off';
    }
    if (fxBtn) {
      fxBtn.textContent = fxOn() ? '✧ FX' : '· FX';
      fxBtn.classList.toggle('off', !fxOn());
      fxBtn.title = fxOn() ? 'Effects on' : 'Effects off';
    }
    root.classList.toggle('calm', !fxOn());
  };
  paintToggles();
  if (soundBtn) soundBtn.addEventListener('click', () => {
    localStorage.setItem(SOUND_KEY, soundOn() ? '0' : '1');
    paintToggles();
    if (soundOn()) sfx(ui, 'toggle');
  });
  if (fxBtn) fxBtn.addEventListener('click', () => {
    localStorage.setItem(FX_KEY, fxOn() ? '0' : '1');
    paintToggles();
    sfx(ui, 'toggle');
  });
  const infoBtn = root.querySelector('#hsInfo');
  if (infoBtn) infoBtn.addEventListener('click', () => openInfoModal(ui));

  root.addEventListener('mousemove', (e) => {
    if (!fxOn()) return;
    const r = root.getBoundingClientRect();
    root.style.setProperty('--px', String(((e.clientX - r.left) / r.width - 0.5) * 2));
    root.style.setProperty('--py', String(((e.clientY - r.top) / r.height - 0.5) * 2));
  });
}

function openInfoModal(ui) {
  if (document.getElementById('hsStatsModal')) return;
  const modal = document.createElement('div');
  modal.className = 'hs-modal';
  modal.id = 'hsStatsModal';
  modal.innerHTML = `<div class="box">
    <button class="x" id="hsModalClose">✕</button>
    <h3>Reading the Codex</h3>
    <p class="lead">Every hero is described by six attributes, a passive gift and three abilities. Statistics come straight from the realm's records.</p>
    <dl>
      <dt>HP</dt><dd>How much punishment you survive. Regenerates slowly out of combat.</dd>
      <dt>Attack</dt><dd>Damage scaling on every weapon hit and most abilities.</dd>
      <dt>Defense</dt><dd>Flat mitigation against incoming blows. Scales with armor.</dd>
      <dt>Mana</dt><dd>Pool spent by abilities. Every class regenerates it differently.</dd>
      <dt>Luck</dt><dd>Critical strikes, rare drops and fortunate outcomes.</dd>
      <dt>Speed</dt><dd>Movement pace and how quickly you can reposition.</dd>
      <dt>Combat role</dt><dd>Shield Wall, Arcane Artillery, Shadow Killer and the like describe where a class is strongest, not what it may never do.</dd>
      <dt>Claim</dt><dd>Confirms the selected class and opens the world. Back returns to the title screen.</dd>
    </dl>
    <div class="hs-note" style="margin-top:14px">Press ← → to browse · Enter to claim</div>
  </div>`;
  document.body.appendChild(modal);
  const close = () => modal.remove();
  modal.querySelector('#hsModalClose').addEventListener('click', close);
  modal.addEventListener('click', (e) => { if (e.target === modal) close(); });
  sfx(ui, 'toggle');
}

function layout(ui) {
  const root = document.getElementById('classSelect');
  const grid = document.getElementById('classGrid');
  if (!root || !grid) return;
  const cards = [...grid.children];
  if (!cards.length) return;
  ui._hsIdx = Math.max(0, Math.min(cards.length - 1, ui._hsIdx || 0));
  const active = ui._hsIdx;
  const wide = window.innerWidth;
  const spread = wide < 620 ? wide * 0.46 : Math.max(178, Math.min(258, wide * 0.163));
  cards.forEach((card, i) => {
    const d = Math.max(-3, Math.min(3, i - active));
    const ad = Math.abs(d);
    card.style.zIndex = String(60 - ad);
    if (ad === 0) card.style.transform = 'translate(-50%,-50%) translateX(0) rotate(0deg) scale(1)';
    else if (ad === 1) card.style.transform = `translate(-50%,-50%) translateX(${d * spread}px) rotate(${d * 7.5}deg) scale(.8)`;
    else if (ad === 2) card.style.transform = `translate(-50%,-50%) translateX(${d * spread * 0.92}px) rotate(${d * 11.5}deg) scale(.62)`;
    else card.style.transform = `translate(-50%,-50%) translateX(${d * spread}px) rotate(${d * 14}deg) scale(.5)`;
    card.style.opacity = ad === 0 ? '1' : ad === 1 ? '.96' : ad === 2 ? '.62' : '0';
    card.style.pointerEvents = ad <= 2 ? 'auto' : 'none';
    card.style.visibility = ad <= 2 ? 'visible' : 'hidden';
    card.classList.toggle('sel', i === active);
  });
  const start = document.getElementById('btnStart');
  if (start) start.disabled = !ui.classChoice;
}

function step(ui, dir) {
  const grid = document.getElementById('classGrid');
  if (!grid) return;
  const cards = [...grid.children];
  if (!cards.length) return;
  const next = ((ui._hsIdx || 0) + dir + cards.length) % cards.length;
  ui._hsIdx = next;
  layout(ui);
  const card = cards[next];
  const locked = card.classList.contains('locked');
  if (!locked) card.click();
  else {
    ui._selected = null;
    const start = document.getElementById('btnStart');
    if (start) start.disabled = true;
    renderInfo(ui, next, true);
  }
  sfx(ui, locked ? 'nomana' : 'toggle');
}

function renderInfo(ui, index, locked) {
  const panel = document.getElementById('hsInfoPanel');
  if (!panel) return;
  const c = CLASSES[index];
  if (!c) return;
  panel.innerHTML = infoMarkup(c, locked);
  requestAnimationFrame(() => {
    panel.querySelectorAll('.hs-row .fill').forEach((fill) => {
      fill.style.width = `${fill.dataset.pct}%`;
    });
  });
}

function decorate(ui) {
  const root = shell(ui);
  const grid = document.getElementById('classGrid');
  if (!root || !grid) return;
  root.classList.toggle('calm', !fxOn());
  const sub = root.querySelector('.hs-sub');
  if (sub) {
    const open = CLASSES.filter((c) => !c.secret || (ui.game.meta && ui.game.meta.unlockedImmortal)).length;
    sub.innerHTML = `Choose your path · <b>${open}</b> classes · one eclipse`;
  }
  const cards = [...grid.children];
  const wasLocked = ui._hsLockedBefore;
  const immortal = CLASSES.find((c) => c.id === 'immortal');
  const immortalIndex = CLASSES.findIndex((c) => c.id === 'immortal');

  if (ui._hsIdx === undefined) {
    ui._hsIdx = ui.classChoice
      ? Math.max(0, CLASSES.findIndex((c) => c.id === ui.classChoice))
      : Math.floor(cards.length / 2);
  }

  cards.forEach((card, i) => {
    const c = CLASSES[i];
    if (!c) return;
    const locked = card.classList.contains('locked');
    card.classList.add('hs-card');
    card.style.setProperty('--acc', c.color || '#d9b66f');
    card.classList.toggle('divine', !!c.secret && !locked);
    card.innerHTML = `
      ${c.secret && !locked ? '<span class="hs-crownmark">♛ ♛ ♛</span>' : ''}
      <div class="hs-art">${characterSVG(c)}</div>
      <div class="hs-plate">
        <div class="hs-cname" style="color:${locked ? '#8d7b58' : c.color || '#f2e7c9'}">${locked ? '???' : c.name}</div>
        <div class="hs-crole">${locked ? 'Sealed class' : c.role}</div>
        <div class="hs-ctags">${tagsFor(c).slice(0, 3).map((t) => `<span class="hs-ctag">${t}</span>`).join('')}</div>
      </div>
      ${locked ? '<div class="hs-lock"><span class="lk">🔒</span><span class="txt">SEALED</span></div>' : ''}`;

    const img = new Image();
    img.alt = '';
    img.decoding = 'async';
    img.onload = () => {
      const art = card.querySelector('.hs-art');
      if (art) { img.className = 'hs-painted'; art.appendChild(img); }
    };
    img.onerror = () => {
      img.onerror = () => { img.onerror = null; };
      img.src = `assets/characters/${c.id}/portrait.png`;
    };
    img.src = `assets/characters/${c.id}/portrait.webp`;

    card.onmouseenter = () => {
      card.classList.add('hovered');
      sfx(ui, 'swing');
    };
    card.onmouseleave = () => card.classList.remove('hovered');
    card.addEventListener('click', () => {
      ui._hsIdx = i;
      renderInfo(ui, i, locked);
      sfx(ui, locked ? 'nomana' : 'toggle');
      requestAnimationFrame(() => layout(ui));
    }, true);
  });

  layout(ui);
  const activeIndex = ui._hsIdx;
  renderInfo(ui, activeIndex, cards[activeIndex] && cards[activeIndex].classList.contains('locked'));

  // The centred hero is already the visual focus, so confirm it through the
  // original card handler once showClassSelect() has reset its state.
  if (!ui.classChoice) {
    const focus = cards[activeIndex];
    if (focus && !focus.classList.contains('locked')) {
      setTimeout(() => {
        const view = document.getElementById('classSelect');
        if (ui.classChoice || !view || view.classList.contains('hidden')) return;
        focus.click();
      }, 0);
    }
  }

  ui._hsLockedBefore = cards.some((card) => card.classList.contains('locked') && CLASSES[Number(card.dataset.idx)] && CLASSES[Number(card.dataset.idx)].secret);

  if (wasLocked && immortal && ui.game.meta.unlockedImmortal) {
    const flash = document.createElement('div');
    flash.className = 'hs-unlock-flash';
    document.body.appendChild(flash);
    setTimeout(() => flash.remove(), 2700);
    sfx(ui, 'levelup');
    setTimeout(() => {
      const card = cards[immortalIndex];
      if (!card) return;
      ui._hsIdx = immortalIndex;
      layout(ui);
      card.click();
    }, 900);
  }
}

const { UI } = await import('./ui.js');

const buildGrid = UI.prototype.buildClassGrid;
UI.prototype.buildClassGrid = function () {
  buildGrid.call(this);
  decorate(this);
};

// claim confirmation flourish (existing listener still starts the game)
document.addEventListener('click', (e) => {
  const btn = e.target.closest && e.target.closest('#btnStart');
  if (!btn || btn.disabled) return;
  const game = window.ECLIPSE && window.ECLIPSE.game;
  if (!game) return;
  try { game.audio.sfx('levelup'); } catch (err) { /* no audio yet */ }
}, true);

window.addEventListener('resize', () => {
  const root = document.getElementById('classSelect');
  if (root && root.classList.contains('hs') && !root.classList.contains('hidden')) layout(window.ECLIPSE.ui);
});

window.addEventListener('keydown', (e) => {
  const root = document.getElementById('classSelect');
  if (!root || !root.classList.contains('hs') || root.classList.contains('hidden')) return;
  if (e.target && /INPUT|TEXTAREA|SELECT/.test(e.target.tagName)) return;
  const ui = window.ECLIPSE && window.ECLIPSE.ui;
  if (!ui) return;
  if (e.key === 'ArrowLeft') { e.preventDefault(); step(ui, -1); }
  else if (e.key === 'ArrowRight') { e.preventDefault(); step(ui, 1); }
  else if (e.key === 'Enter') {
    const start = document.getElementById('btnStart');
    if (start && !start.disabled) start.click();
  }
});
