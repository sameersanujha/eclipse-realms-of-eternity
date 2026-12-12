// ECLIPSE — Realms of Eternity
// The World Map: a single, large, hand-drawn atlas of the eight realms.
//
// Everything on the map comes from d_worldmap.js (REALMS + LOCATIONS + SEALS),
// so the atlas can never drift from the story data. Locations already carry
// fx / fy fractions of their realm, which is exactly what this renderer needs:
// a realm is a shape on the parchment, and its places sit inside it.
//
// The drawing is procedural (no bitmap dependency) so it stays crisp at any
// zoom and every label is real text, not baked into an image.

import { REALMS, LOCATIONS, SEALS } from './d_worldmap.js';

// Virtual parchment space. All geometry below is written in these units.
const MAP_W = 1600;
const MAP_H = 1060;

// Realm footprints on the parchment (x, y, w, h). Laid out to echo the classic
// atlas: Frostpeak north, the Dragon's Domain north-east, the Kingdom west,
// the Expanse centre, Undead east, Marsh south-west, Demons south, Void south-east.
const REALM_RECTS = {
  eternal_kingdom: { x: 62, y: 150, w: 368, h: 492 },
  frostpeak: { x: 442, y: 96, w: 348, h: 188 },
  golden_expanse: { x: 500, y: 292, w: 402, h: 316 },
  dragons_domain: { x: 878, y: 58, w: 556, h: 262 },
  undead_lands: { x: 906, y: 334, w: 512, h: 264 },
  cursed_marsh: { x: 62, y: 654, w: 408, h: 302 },
  demon_realm: { x: 478, y: 628, w: 402, h: 356 },
  void_realm: { x: 884, y: 606, w: 546, h: 372 },
};

// Terrain character per realm, used to pick the drawn features.
// The warm palette of the painted towns: olive gold grass, sunlit dirt,
// weathered stone. The same colours are used for the ground under the hero.
const TERRAIN = {
  eternal_kingdom: { fill: '#a9c07a', ink: '#586a38', type: 'forest' },
  frostpeak: { fill: '#e3e7dd', ink: '#6f7e88', type: 'snow' },
  golden_expanse: { fill: '#e3c994', ink: '#9c7c42', type: 'desert' },
  dragons_domain: { fill: '#c2a97c', ink: '#7a6038', type: 'volcanic' },
  undead_lands: { fill: '#c4bda6', ink: '#6b6650', type: 'dead' },
  cursed_marsh: { fill: '#9aa96f', ink: '#55613a', type: 'swamp' },
  demon_realm: { fill: '#cf9a7c', ink: '#8d4c33', type: 'hell' },
  void_realm: { fill: '#b7aecd', ink: '#5f567a', type: 'void' },
};

const KIND_LABEL = {
  village: 'Village', town: 'Town', city: 'City', dungeon: 'Dungeon', shrine: 'Shrine',
  camp: 'Camp', wilds: 'Wilds', landmark: 'Landmark',
};

const KIND_COLOR = {
  village: '#7a5a2a', town: '#7a5a2a', city: '#5c3f1c', dungeon: '#7a3230',
  shrine: '#3f6a52', camp: '#6a5230', wilds: '#4a6038', landmark: '#4f4f74',
};

// Deterministic noise so the map looks hand-drawn but never changes between
// renders (a flickering parchment would be unreadable).
function makeRng(seed) {
  let s = seed >>> 0;
  return () => {
    s = (s * 1664525 + 1013904223) >>> 0;
    return s / 4294967296;
  };
}

function hexToRgba(hex, a) {
  const n = parseInt(hex.slice(1), 16);
  return `rgba(${(n >> 16) & 255},${(n >> 8) & 255},${n & 255},${a})`;
}

function prettify(id) {
  return String(id || '').replace(/_/g, ' ').replace(/\b\w/g, (c) => c.toUpperCase());
}

export class WorldMap {
  constructor(ui) {
    this.ui = ui;
    this.root = null;
    this.canvas = null;
    this.ctx = null;
    this.built = false;
    this.view = { s: 0.6, x: 0, y: 0 };
    this.hover = null;
    this.selected = null;
    this.dragging = false;
    this.dragMoved = 0;
    this.last = { x: 0, y: 0 };
    this.hits = [];
    this.labels = [];
    this.dpr = Math.min(2, window.devicePixelRatio || 1);
    this.realmFilter = null;
    this.filterText = '';
    this._resize = this._resize.bind(this);
    this._onKey = this._onKey.bind(this);
  }

  _onKey(e) {
    if (!this.root || this.root.classList.contains('hidden')) return;
    const k = e.key;
    if (k === 'Escape' || k.toLowerCase() === 'm') {
      // Capture phase: stop the game-wide handler from toggling the map again.
      e.preventDefault();
      e.stopImmediatePropagation();
      this.close();
      return;
    }
    else if (k === '+' || k === '=') this.zoomAt(1.2);
    else if (k === '-') this.zoomAt(1 / 1.2);
    else if (k === 'ArrowLeft') { this.view.x += 60; this.draw(); }
    else if (k === 'ArrowRight') { this.view.x -= 60; this.draw(); }
    else if (k === 'ArrowUp') { this.view.y += 60; this.draw(); }
    else if (k === 'ArrowDown') { this.view.y -= 60; this.draw(); }
  }

  // ------------------------------------------------------------------ lifecycle
  open() {
    this.root = this.root || document.getElementById('worldMap');
    if (!this.root) return;
    this.root.classList.remove('hidden');
    this.ui.el.overlays.style.pointerEvents = 'none';
    this.ui.activePanel = 'worldmap';
    if (this.ui.game) this.ui.game.paused = true;
    this._buildOnce();
    this.root.classList.add('wm-in');
    window.addEventListener('keydown', this._onKey, true);
    this.renderSidebar();
    this._resize();
    if (!this._fitDone) { this._initialView(); this._fitDone = true; }
    this.draw();
    this.canvas.focus();
  }

  close() {
    if (!this.root || this.root.classList.contains('hidden')) return;
    this.root.classList.remove('wm-in');
    this.root.classList.add('hidden');
    window.removeEventListener('keydown', this._onKey, true);
    if (this.ui.activePanel === 'worldmap') this.ui.activePanel = null;
    if (this.ui.game && !this.ui.game.player?.dead) this.ui.game.paused = false;
  }

  toggle() {
    if (this.root && !this.root.classList.contains('hidden')) this.close();
    else this.open();
  }

  _buildOnce() {
    if (this.built) return;
    this.built = true;
    this.canvas = document.getElementById('wmCanvas');
    this.ctx = this.canvas.getContext('2d');
    document.getElementById('wmClose').addEventListener('click', () => this.close());
    document.getElementById('wmZoomIn').addEventListener('click', () => this.zoomAt(1.25));
    document.getElementById('wmZoomOut').addEventListener('click', () => this.zoomAt(1 / 1.25));
    document.getElementById('wmFit').addEventListener('click', () => this.fit());
    document.getElementById('wmHere').addEventListener('click', () => this.centerOnPlayer());
    const filter = document.getElementById('wmFilter');
    if (filter) {
      filter.addEventListener('input', (e) => {
        this.filterText = e.target.value.trim().toLowerCase();
        this.renderSidebar();
        this.draw();
      });
    }
    const sideToggle = document.getElementById('wmSideToggle');
    if (sideToggle) sideToggle.addEventListener('click', () => this.root.classList.toggle('wm-side-open'));

    this.canvas.addEventListener('wheel', (e) => {
      e.preventDefault();
      const r = this.canvas.getBoundingClientRect();
      const mx = e.clientX - r.left, my = e.clientY - r.top;
      const factor = e.deltaY < 0 ? 1.12 : 1 / 1.12;
      this.zoomAt(factor, mx, my);
    }, { passive: false });

    this.canvas.addEventListener('pointerdown', (e) => {
      this.dragging = true;
      this.dragMoved = 0;
      this.last = { x: e.clientX, y: e.clientY };
      this.canvas.setPointerCapture(e.pointerId);
      this.canvas.classList.add('grabbing');
    });
    this.canvas.addEventListener('pointermove', (e) => {
      const r = this.canvas.getBoundingClientRect();
      if (this.dragging) {
        const dx = e.clientX - this.last.x, dy = e.clientY - this.last.y;
        this.dragMoved += Math.abs(dx) + Math.abs(dy);
        this.last = { x: e.clientX, y: e.clientY };
        this.view.x += dx;
        this.view.y += dy;
        this.draw();
        return;
      }
      const hit = this._hitAt(e.clientX - r.left, e.clientY - r.top);
      const changed = (hit && hit.id) !== (this.hover && this.hover.id);
      this.hover = hit;
      this.canvas.classList.toggle('hot', !!hit);
      if (changed) this.draw();
    });
    const endDrag = (e) => {
      if (!this.dragging) return;
      this.dragging = false;
      this.canvas.classList.remove('grabbing');
      if (this.dragMoved < 6) {
        const r = this.canvas.getBoundingClientRect();
        const hit = this._hitAt(e.clientX - r.left, e.clientY - r.top);
        if (hit) this.select(hit);
        else this.select(null);
      }
    };
    this.canvas.addEventListener('pointerup', endDrag);
    this.canvas.addEventListener('pointercancel', endDrag);

    // Touch: two-finger pinch zoom on top of the pointer drag above.
    let pinch = null;
    this.canvas.addEventListener('touchstart', (e) => {
      if (e.touches.length === 2) {
        pinch = { d: this._touchDist(e.touches), s: this.view.s };
      }
    }, { passive: true });
    this.canvas.addEventListener('touchmove', (e) => {
      if (e.touches.length === 2 && pinch) {
        e.preventDefault();
        const d = this._touchDist(e.touches);
        this.zoomAt((pinch.s * (d / pinch.d)) / this.view.s);
      }
    }, { passive: false });
    this.canvas.addEventListener('touchend', (e) => { if (e.touches.length < 2) pinch = null; }, { passive: true });

    window.addEventListener('resize', this._resize);
  }

  _touchDist(t) {
    return Math.hypot(t[0].clientX - t[1].clientX, t[0].clientY - t[1].clientY);
  }

  _resize() {
    if (!this.canvas) return;
    const r = this.canvas.parentElement.getBoundingClientRect();
    this.cw = Math.max(200, r.width);
    this.ch = Math.max(200, r.height);
    this.canvas.width = Math.round(this.cw * this.dpr);
    this.canvas.height = Math.round(this.ch * this.dpr);
    this.canvas.style.width = this.cw + 'px';
    this.canvas.style.height = this.ch + 'px';
    this.draw();
  }

  // ------------------------------------------------------------------ view
  /** Show the whole atlas edge to edge. Used by the fit button. */
  fit() {
    if (!this.cw) this._resize();
    const s = Math.min(this.cw / MAP_W, this.ch / MAP_H);
    this.view.s = s;
    this.view.x = (this.cw - MAP_W * s) / 2;
    this.view.y = (this.ch - MAP_H * s) / 2;
    this.draw();
  }

  /**
   * Opening view: as large as the stage allows without hiding whole realms.
   * A landscape atlas in a portrait panel can either be complete or big; 85% of
   * the cover scale keeps most of the world in frame and the rest is a drag away.
   */
  _initialView() {
    if (!this.cw) this._resize();
    // A phone-width stage can only show the atlas complete or huge. Complete wins:
    // the realm index and the detail card carry the reading, the map carries the shape.
    if (this.cw < 520) { this.fit(); return; }
    const cover = Math.max(this.cw / MAP_W, this.ch / MAP_H);
    const contain = Math.min(this.cw / MAP_W, this.ch / MAP_H);
    const s = Math.max(contain, cover * 0.85);
    this.view.s = s;
    this.view.x = (this.cw - MAP_W * s) / 2;
    this.view.y = (this.ch - MAP_H * s) / 2;
    this.draw();
  }

  zoomAt(factor, mx, my) {
    if (!this.cw) return;
    mx = mx == null ? this.cw / 2 : mx;
    my = my == null ? this.ch / 2 : my;
    const before = this.view.s;
    const s = Math.max(0.35, Math.min(3.2, before * factor));
    const k = s / before;
    this.view.x = mx - (mx - this.view.x) * k;
    this.view.y = my - (my - this.view.y) * k;
    this.view.s = s;
    this.draw();
  }

  centerOn(wx, wy, zoom) {
    if (zoom) this.view.s = zoom;
    this.view.x = this.cw / 2 - wx * this.view.s;
    this.view.y = this.ch / 2 - wy * this.view.s;
    this.draw();
  }

  centerOnPlayer() {
    const p = this.pointForPlayer();
    // Centre, never zoom: the button is "show me where I am", not "zoom in".
    if (p) this.centerOn(p.x, p.y, this.view.s);
    else this.fit();
  }

  pointForPlayer() {
    const g = this.ui.game;
    if (!g || !g.world || !g.player) return null;
    const realm = REALMS.find((r) => r.biome === g.currentBiome);
    if (!realm) return null;
    const rect = REALM_RECTS[realm.id];
    return { x: rect.x + rect.w * 0.5, y: rect.y + rect.h * 0.86, realm };
  }

  // ------------------------------------------------------------------ picking
  toVirtual(clientX, clientY) {
    const r = this.canvas.getBoundingClientRect();
    const sx = clientX - r.left, sy = clientY - r.top;
    return { x: (sx - this.view.x) / this.view.s, y: (sy - this.view.y) / this.view.s };
  }

  _hitAt(sx, sy) {
    const p = { x: (sx - this.view.x) / this.view.s, y: (sy - this.view.y) / this.view.s };
    // Markers first (they sit on top of realm areas), then realm banners.
    let best = null, bestD = Infinity;
    for (const h of this.hits) {
      const d = Math.hypot(h.x - p.x, h.y - p.y);
      const radius = (h.r || 16) + 4 / this.view.s;
      if (d < radius && d < bestD) { best = h; bestD = d; }
    }
    return best;
  }

  select(hit) {
    this.selected = hit;
    const card = document.getElementById('wmCard');
    if (!card) return;
    if (!hit) { card.classList.add('hidden'); this.draw(); return; }
    card.classList.remove('hidden');
    if (hit.realm) card.innerHTML = this.realmCard(hit.realm, hit);
    else card.innerHTML = this.locationCard(hit.loc);
    card.querySelector('.wm-card-x').addEventListener('click', () => { this.selected = null; card.classList.add('hidden'); this.draw(); });
    card.querySelectorAll('[data-loc]').forEach((el) => {
      el.addEventListener('click', () => {
        const loc = LOCATIONS.find((l) => l.id === el.dataset.loc);
        if (!loc) return;
        const pt = this.pointFor(loc);
        this.centerOn(pt.x, pt.y, Math.max(1.1, this.view.s));
        this.select({ id: loc.id, loc });
      });
    });
    this.draw();
  }

  // ------------------------------------------------------------------ cards
  realmCard(realm, hit) {
    const seal = SEALS.find((s) => s.id === realm.seal);
    const threat = '\u25c6'.repeat(realm.danger) + '\u25c7'.repeat(Math.max(0, 6 - realm.danger));
    const places = LOCATIONS.filter((l) => l.realm === realm.id);
    return `<button class="wm-card-x" title="Close">\u2715</button>
      <div class="wm-card-kicker">Realm</div>
      <h3>${realm.name}</h3>
      <div class="wm-card-tags">
        <span>Threat <b class="threat">${threat}</b></span>
        <span>${places.length} named places</span>
      </div>
      <p>${realm.desc}</p>
      <dl>
        <dt>Ruler</dt><dd>${realm.ruler}</dd>
        ${seal ? `<dt>Seal</dt><dd style="color:${seal.color}">${seal.name}<br><span class="sub">Guardian: ${seal.guardian}</span></dd>
        <dt>Seal Trial</dt><dd class="sub">${seal.desc}</dd>` : `<dt>Seal</dt><dd class="sub">None. The Dragon's Domain keeps its own sky.</dd>`}
      </dl>
      <div class="wm-card-list">${places.map((l) => `<span data-loc="${l.id}">${l.name}</span>`).join('')}</div>`;
  }

  locationCard(loc) {
    const realm = REALMS.find((r) => r.id === loc.realm);
    const seal = SEALS.find((s) => s.location === loc.id);
    const kind = KIND_LABEL[loc.kind] || loc.kind;
    return `<button class="wm-card-x" title="Close">\u2715</button>
      <div class="wm-card-kicker" style="color:${KIND_COLOR[loc.kind] || '#7a5a2a'}">${kind}</div>
      <h3>${loc.name}</h3>
      <div class="wm-card-tags"><span>${realm ? realm.name : ''}</span>${loc.atVillage ? '<span>Safe haven</span>' : ''}</div>
      <p>${loc.desc}</p>
      <dl>
        ${loc.enemies && loc.enemies.length ? `<dt>Hostiles</dt><dd>${loc.enemies.map(prettify).join(', ')}</dd>` : ''}
        ${loc.resource ? `<dt>Resources</dt><dd>${loc.resource}</dd>` : ''}
        ${seal ? `<dt>Seal</dt><dd style="color:${seal.color}">${seal.name}<br><span class="sub">Guardian: ${seal.guardian}</span></dd>` : ''}
        <dt>Secret</dt><dd class="sub">${loc.secret || '\u2014'}</dd>
      </dl>`;
  }

  // ------------------------------------------------------------------ sidebar
  renderSidebar() {
    const host = document.getElementById('wmRealms');
    if (!host) return;
    const q = this.filterText;
    host.innerHTML = REALMS.map((realm) => {
      const rect = REALM_RECTS[realm.id];
      const places = LOCATIONS.filter((l) => l.realm === realm.id && (!q || l.name.toLowerCase().includes(q)));
      if (q && !places.length) return '';
      const open = this.realmFilter === realm.id || q || true;
      return `<div class="wm-group${this.realmFilter === realm.id ? ' on' : ''}" data-realm="${realm.id}">
        <div class="wm-realm-row" data-realm="${realm.id}">
          <button class="wm-realm-name" data-realm="${realm.id}">${realm.name}</button>
          <span class="wm-threat" title="Threat">${'\u25c6'.repeat(realm.danger)}</span>
        </div>
        <div class="wm-places"${open ? '' : ' hidden'}>${places.map((l) => `
          <button class="wm-place${l.atVillage ? ' home' : ''}" data-loc="${l.id}">
            <i style="background:${KIND_COLOR[l.kind] || '#7a5a2a'}"></i>${l.name}
          </button>`).join('')}</div>
      </div>`;
    }).join('');
    host.querySelectorAll('[data-loc]').forEach((el) => {
      el.addEventListener('click', () => {
        const loc = LOCATIONS.find((l) => l.id === el.dataset.loc);
        if (!loc) return;
        const pt = this.pointFor(loc);
        this.centerOn(pt.x, pt.y, Math.max(1.15, this.view.s));
        this.select({ id: loc.id, loc });
        if (window.innerWidth < 900) this.root.classList.remove('wm-side-open');
      });
    });
    host.querySelectorAll('.wm-realm-name, .wm-realm-row').forEach((el) => {
      el.addEventListener('click', () => {
        const realm = REALMS.find((r) => r.id === el.dataset.realm);
        if (!realm) return;
        this.realmFilter = this.realmFilter === realm.id ? null : realm.id;
        const rect = REALM_RECTS[realm.id];
        this.centerOn(rect.x + rect.w / 2, rect.y + rect.h / 2, Math.min(1.6, Math.max(0.75, 780 / Math.max(rect.w, rect.h))));
        this.select({ id: realm.id, realm });
        this.draw();
      });
    });
  }

  pointFor(loc) {
    const rect = REALM_RECTS[loc.realm] || REALM_RECTS.eternal_kingdom;
    return { x: rect.x + rect.w * loc.fx, y: rect.y + rect.h * loc.fy };
  }

  // ------------------------------------------------------------------ drawing
  draw() {
    if (!this.ctx || !this.cw) return;
    const ctx = this.ctx;
    const dpr = this.dpr;
    ctx.setTransform(1, 0, 0, 1, 0, 0);
    ctx.clearRect(0, 0, this.canvas.width, this.canvas.height);
    ctx.fillStyle = '#0a0806';
    ctx.fillRect(0, 0, this.canvas.width, this.canvas.height);
    ctx.setTransform(dpr * this.view.s, 0, 0, dpr * this.view.s, dpr * this.view.x, dpr * this.view.y);

    const scale = this.view.s;
    this.hits = [];
    this.labels = [];

    this._parchment(ctx);
    this._frame(ctx);
    this._realms(ctx);
    this._roads(ctx);
    this._locations(ctx);
    this._player(ctx);
    this._cartouche(ctx);
    this._compass(ctx);
    this._legend(ctx);
    this._motto(ctx);

    // Hover / selection rings are drawn last so nothing covers them.
    if (this.hover) this._ring(ctx, this.hover, 'rgba(60,36,12,.55)', scale);
    if (this.selected) this._ring(ctx, this.selected, 'rgba(120,20,20,.85)', scale);
  }

  _ring(ctx, hit, color, scale) {
    ctx.save();
    ctx.strokeStyle = color;
    ctx.lineWidth = 2 / scale;
    ctx.setLineDash([4 / scale, 3 / scale]);
    ctx.beginPath();
    ctx.arc(hit.x, hit.y, (hit.r || 15) + 6 / scale, 0, Math.PI * 2);
    ctx.stroke();
    ctx.restore();
  }

  _parchment(ctx) {
    if (!this._paper) this._paper = this._makePaper();
    ctx.drawImage(this._paper, 0, 0, MAP_W, MAP_H);
  }

  _makePaper() {
    const c = document.createElement('canvas');
    c.width = MAP_W; c.height = MAP_H;
    const g = c.getContext('2d');
    const rnd = makeRng(20260101);
    const base = g.createLinearGradient(0, 0, MAP_W, MAP_H);
    base.addColorStop(0, '#f1e2bc');
    base.addColorStop(0.5, '#e9d6aa');
    base.addColorStop(1, '#dcc496');
    g.fillStyle = base;
    g.fillRect(0, 0, MAP_W, MAP_H);

    // Fibres and mottling.
    for (let i = 0; i < 2600; i++) {
      const x = rnd() * MAP_W, y = rnd() * MAP_H;
      const w = 2 + rnd() * 34, h = 0.4 + rnd() * 1.4;
      g.globalAlpha = 0.02 + rnd() * 0.05;
      g.fillStyle = rnd() > 0.5 ? '#8a6a38' : '#fff6dc';
      g.fillRect(x, y, w, h);
    }
    // Stains.
    for (let i = 0; i < 34; i++) {
      const x = rnd() * MAP_W, y = rnd() * MAP_H, r = 40 + rnd() * 150;
      const rad = g.createRadialGradient(x, y, 0, x, y, r);
      rad.addColorStop(0, 'rgba(150,110,55,.07)');
      rad.addColorStop(1, 'rgba(150,110,55,0)');
      g.fillStyle = rad;
      g.beginPath(); g.arc(x, y, r, 0, Math.PI * 2); g.fill();
    }
    // Burned, darker edges.
    const vg = g.createRadialGradient(MAP_W / 2, MAP_H / 2, MAP_H * 0.35, MAP_W / 2, MAP_H / 2, MAP_H * 0.82);
    vg.addColorStop(0, 'rgba(90,58,22,0)');
    vg.addColorStop(1, 'rgba(90,58,22,.26)');
    g.globalAlpha = 1;
    g.fillStyle = vg;
    g.fillRect(0, 0, MAP_W, MAP_H);
    return c;
  }

  _frame(ctx) {
    ctx.save();
    ctx.strokeStyle = 'rgba(92,62,28,.75)';
    ctx.lineWidth = 4;
    ctx.strokeRect(14, 14, MAP_W - 28, MAP_H - 28);
    ctx.lineWidth = 1.2;
    ctx.strokeRect(23, 23, MAP_W - 46, MAP_H - 46);
    // Corner flourishes.
    ctx.lineWidth = 1.6;
    for (const [cx, cy, sx, sy] of [[23, 23, 1, 1], [MAP_W - 23, 23, -1, 1], [23, MAP_H - 23, 1, -1], [MAP_W - 23, MAP_H - 23, -1, -1]]) {
      ctx.beginPath();
      ctx.moveTo(cx, cy + 26 * sy);
      ctx.quadraticCurveTo(cx + 14 * sx, cy + 14 * sy, cx + 26 * sx, cy);
      ctx.stroke();
      ctx.beginPath();
      ctx.arc(cx + 9 * sx, cy + 9 * sy, 3.4, 0, Math.PI * 2);
      ctx.stroke();
    }
    ctx.restore();
  }

  _realmShape(ctx, id, rect) {
    if (this._shapes && this._shapes[id]) return this._shapes[id];
    const rnd = makeRng(id.length * 7919 + rect.x);
    const pts = [];
    const steps = 22;
    const cx = rect.x + rect.w / 2, cy = rect.y + rect.h / 2;
    for (let i = 0; i < steps; i++) {
      const a = (i / steps) * Math.PI * 2;
      const wob = 0.88 + rnd() * 0.18;
      pts.push({ x: cx + Math.cos(a) * (rect.w / 2) * wob, y: cy + Math.sin(a) * (rect.h / 2) * wob });
    }
    this._shapes = this._shapes || {};
    this._shapes[id] = pts;
    return pts;
  }

  _pathShape(ctx, pts) {
    ctx.beginPath();
    const mid = (a, b) => ({ x: (a.x + b.x) / 2, y: (a.y + b.y) / 2 });
    let m = mid(pts[pts.length - 1], pts[0]);
    ctx.moveTo(m.x, m.y);
    for (let i = 0; i < pts.length; i++) {
      const p = pts[i], n = pts[(i + 1) % pts.length], mm = mid(p, n);
      ctx.quadraticCurveTo(p.x, p.y, mm.x, mm.y);
    }
    ctx.closePath();
  }

  _realms(ctx) {
    for (const realm of REALMS) {
      const rect = REALM_RECTS[realm.id];
      if (!rect) continue;
      const t = TERRAIN[realm.id] || TERRAIN.eternal_kingdom;
      const pts = this._realmShape(ctx, realm.id, rect);

      ctx.save();
      this._pathShape(ctx, pts);
      ctx.fillStyle = hexToRgba(t.fill, 0.44);
      ctx.fill();
      ctx.clip();
      this._paintWash(ctx, rect, t);
      this._terrainFeatures(ctx, realm, rect, t);
      ctx.restore();

      ctx.save();
      this._pathShape(ctx, pts);
      ctx.strokeStyle = hexToRgba(t.ink, 0.7);
      ctx.lineWidth = 1.5;
      ctx.stroke();
      ctx.setLineDash([6, 5]);
      ctx.strokeStyle = 'rgba(110,80,40,.35)';
      ctx.lineWidth = 1;
      ctx.stroke();
      ctx.restore();

      // Realm banner at the top of the shape.
      const bx = rect.x + rect.w / 2;
      const by = rect.y + 14;
      const text = realm.name.toUpperCase();
      ctx.save();
      ctx.font = '600 19px Georgia, "Times New Roman", serif';
      const tw = ctx.measureText(text).width;
      const pad = 14;
      ctx.translate(bx, by);
      ctx.fillStyle = 'rgba(239,228,200,.93)';
      ctx.strokeStyle = 'rgba(90,60,26,.68)';
      ctx.lineWidth = 1.4;
      const w = tw + pad * 2, h = 30;
      ctx.beginPath();
      ctx.rect(-w / 2, 0, w, h);
      ctx.fill();
      ctx.stroke();
      // Ribbon tails.
      ctx.beginPath();
      ctx.moveTo(-w / 2, 4); ctx.lineTo(-w / 2 - 9, 15); ctx.lineTo(-w / 2, 26);
      ctx.moveTo(w / 2, 4); ctx.lineTo(w / 2 + 9, 15); ctx.lineTo(w / 2, 26);
      ctx.stroke();
      ctx.fillStyle = '#4a3216';
      ctx.textAlign = 'center';
      ctx.textBaseline = 'middle';
      ctx.fillText(text, 0, h / 2 + 1);
      ctx.restore();

      this.hits.push({ id: realm.id, realm, x: bx, y: by + 15, r: Math.max(40, w / 2), kind: 'realm' });
    }
  }

  // Soft painted patches, so a realm reads as a hand-painted wash and not as
  // one flat colour.
  _paintWash(ctx, rect, t) {
    const rnd = makeRng(rect.w * 977 + rect.h * 31 + rect.x);
    for (let i = 0; i < 90; i++) {
      const x = rect.x + rnd() * rect.w, y = rect.y + rnd() * rect.h;
      const r = 10 + rnd() * 42;
      ctx.globalAlpha = 0.05 + rnd() * 0.09;
      ctx.fillStyle = rnd() > 0.45 ? t.fill : t.ink;
      ctx.beginPath();
      ctx.ellipse(x, y, r, r * (0.45 + rnd() * 0.5), rnd() * Math.PI, 0, Math.PI * 2);
      ctx.fill();
    }
    ctx.globalAlpha = 1;
  }

  _terrainFeatures(ctx, realm, rect, t) {
    const rnd = makeRng(rect.x * 31 + rect.y);
    const x0 = rect.x, y0 = rect.y, w = rect.w, h = rect.h;
    const rand = (a, b) => a + rnd() * (b - a);

    if (t.type === 'snow' || t.type === 'volcanic' || t.type === 'desert' || t.type === 'dead') {
      // Peaks along the back of the realm.
      const count = t.type === 'desert' ? 0 : Math.round(w / 62);
      for (let i = 0; i < count; i++) {
        const mx = x0 + 18 + (i / count) * (w - 36) + rand(-10, 10);
        const my = y0 + h * (0.18 + rnd() * 0.5);
        this._peak(ctx, mx, my, rand(24, 42), t.type === 'volcanic' ? '#8a6a4f' : t.ink);
      }
    }
    if (t.type === 'forest' || t.type === 'swamp' || t.type === 'dead') {
      const count = Math.round((w * h) / 5200);
      for (let i = 0; i < count; i++) {
        const fx = x0 + rand(10, w - 10), fy = y0 + rand(30, h - 10);
        this._tree(ctx, fx, fy, rand(7, 12), t.type === 'dead' ? '#6b6250' : '#5d7442', t.type === 'dead');
      }
    }
    if (t.type === 'desert') {
      for (let i = 0; i < 16; i++) {
        this._dune(ctx, x0 + rand(20, w - 20), y0 + rand(40, h - 30), rand(22, 46), t.ink);
      }
    }
    if (t.type === 'volcanic' || t.type === 'hell') {
      for (let i = 0; i < 12; i++) {
        this._lava(ctx, x0 + rand(20, w - 20), y0 + rand(40, h - 20), rand(30, 70));
      }
    }
    if (t.type === 'swamp') {
      for (let i = 0; i < 8; i++) {
        const px = x0 + rand(28, w - 28), py = y0 + rand(50, h - 26);
        ctx.fillStyle = 'rgba(88,110,96,.35)';
        ctx.beginPath();
        ctx.ellipse(px, py, rand(18, 36), rand(8, 16), rand(-0.4, 0.4), 0, Math.PI * 2);
        ctx.fill();
      }
    }
    if (t.type === 'void') {
      for (let i = 0; i < 10; i++) {
        this._shard(ctx, x0 + rand(26, w - 26), y0 + rand(50, h - 24), rand(10, 22));
      }
    }
    if (t.type === 'forest') {
      // A river through the kingdom.
      ctx.save();
      ctx.strokeStyle = 'rgba(96,124,150,.5)';
      ctx.lineWidth = 5;
      ctx.beginPath();
      ctx.moveTo(x0 + w * 0.86, y0 + 24);
      ctx.bezierCurveTo(x0 + w * 0.7, y0 + h * 0.35, x0 + w * 0.8, y0 + h * 0.55, x0 + w * 0.55, y0 + h * 0.95);
      ctx.stroke();
      ctx.restore();
    }
  }

  _peak(ctx, x, y, size, ink) {
    ctx.save();
    ctx.strokeStyle = ink;
    ctx.fillStyle = 'rgba(255,252,240,.55)';
    ctx.lineWidth = 1.4;
    ctx.beginPath();
    ctx.moveTo(x - size * 0.5, y + size * 0.55);
    ctx.lineTo(x, y - size * 0.6);
    ctx.lineTo(x + size * 0.5, y + size * 0.55);
    ctx.closePath();
    ctx.fill();
    ctx.stroke();
    ctx.beginPath();
    ctx.moveTo(x, y - size * 0.6);
    ctx.lineTo(x + size * 0.16, y - size * 0.06);
    ctx.lineTo(x - size * 0.06, y + size * 0.06);
    ctx.stroke();
    ctx.restore();
  }

  _tree(ctx, x, y, h, color, dead) {
    ctx.save();
    ctx.strokeStyle = color;
    ctx.fillStyle = color;
    ctx.lineWidth = 1.3;
    ctx.beginPath();
    ctx.moveTo(x, y + h * 0.55);
    ctx.lineTo(x, y - h * 0.1);
    ctx.stroke();
    if (dead) {
      ctx.beginPath();
      ctx.moveTo(x, y + h * 0.1);
      ctx.lineTo(x - h * 0.35, y - h * 0.2);
      ctx.moveTo(x, y + h * 0.05);
      ctx.lineTo(x + h * 0.34, y - h * 0.26);
      ctx.stroke();
    } else {
      ctx.beginPath();
      ctx.moveTo(x, y - h * 0.75);
      ctx.lineTo(x + h * 0.42, y + h * 0.18);
      ctx.lineTo(x - h * 0.42, y + h * 0.18);
      ctx.closePath();
      ctx.globalAlpha = 0.75;
      ctx.fill();
    }
    ctx.restore();
  }

  _dune(ctx, x, y, w, ink) {
    ctx.save();
    ctx.strokeStyle = hexToRgba(ink, 0.55);
    ctx.lineWidth = 1.1;
    ctx.beginPath();
    ctx.moveTo(x - w / 2, y);
    ctx.quadraticCurveTo(x, y - w * 0.28, x + w / 2, y);
    ctx.stroke();
    ctx.beginPath();
    ctx.moveTo(x - w / 2, y + 4);
    ctx.quadraticCurveTo(x, y - w * 0.1 + 4, x + w / 2, y + 4);
    ctx.stroke();
    ctx.restore();
  }

  _lava(ctx, x, y, len) {
    ctx.save();
    ctx.strokeStyle = 'rgba(150,60,30,.55)';
    ctx.lineWidth = 2.2;
    ctx.beginPath();
    ctx.moveTo(x, y);
    ctx.lineTo(x + len * 0.35, y + len * 0.18);
    ctx.lineTo(x + len * 0.6, y - len * 0.12);
    ctx.lineTo(x + len, y + len * 0.1);
    ctx.stroke();
    ctx.strokeStyle = 'rgba(240,150,60,.35)';
    ctx.lineWidth = 0.9;
    ctx.stroke();
    ctx.restore();
  }

  _shard(ctx, x, y, s) {
    ctx.save();
    ctx.strokeStyle = 'rgba(90,72,120,.6)';
    ctx.fillStyle = 'rgba(190,170,220,.4)';
    ctx.lineWidth = 1.2;
    ctx.beginPath();
    ctx.moveTo(x, y - s);
    ctx.lineTo(x + s * 0.34, y);
    ctx.lineTo(x, y + s * 0.5);
    ctx.lineTo(x - s * 0.34, y);
    ctx.closePath();
    ctx.fill();
    ctx.stroke();
    ctx.restore();
  }

  _roads(ctx) {
    ctx.save();
    ctx.strokeStyle = 'rgba(120,86,40,.5)';
    ctx.lineWidth = 1.2;
    ctx.setLineDash([7, 6]);
    for (const realm of REALMS) {
      const places = LOCATIONS.filter((l) => l.realm === realm.id);
      if (places.length < 2) continue;
      const pts = places.map((l) => this.pointFor(l));
      // A simple chain through the realm keeps roads readable without inventing geography.
      ctx.beginPath();
      ctx.moveTo(pts[0].x, pts[0].y);
      for (let i = 1; i < pts.length; i++) {
        const a = pts[i - 1], b = pts[i];
        ctx.quadraticCurveTo(a.x + (b.x - a.x) * 0.5, a.y + (b.y - a.y) * 0.15, b.x, b.y);
      }
      ctx.stroke();
    }
    ctx.restore();
  }

  _locations(ctx) {
    this._labelRects = [];
    for (const loc of LOCATIONS) {
      const p = this.pointFor(loc);
      const color = KIND_COLOR[loc.kind] || '#7a5a2a';
      this._marker(ctx, p.x, p.y, loc.kind, color);
      const label = loc.name;
      ctx.save();
      ctx.font = (loc.atVillage ? '600 ' : '500 ') + '12.5px Georgia, serif';
      const tw = ctx.measureText(label).width;
      // Keep labels inside the parchment: flip to the left near the east edge.
      let lx = p.x + 14, align = 'left';
      if (lx + tw > MAP_W - 46) { lx = p.x - 14; align = 'right'; }
      const left = align === 'left' ? lx : lx - tw;
      // Nudge the label vertically until it no longer sits on another one.
      let ly = p.y;
      for (const dy of [0, -15, 15, -30, 30, -45]) {
        const box = { x: left - 2, y: ly + dy - 8, w: tw + 4, h: 16 };
        if (!this._labelRects.some((r) => box.x < r.x + r.w && box.x + box.w > r.x && box.y < r.y + r.h && box.y + box.h > r.y)) {
          ly = p.y + dy;
          this._labelRects.push(box);
          break;
        }
      }
      ctx.textAlign = align;
      ctx.textBaseline = 'middle';
      // Cream halo keeps text legible over terrain.
      ctx.lineWidth = 3.2;
      ctx.strokeStyle = 'rgba(240,229,201,.92)';
      ctx.strokeText(label, lx, ly);
      ctx.fillStyle = '#3f2c12';
      ctx.fillText(label, lx, ly);
      ctx.restore();
      this.hits.push({ id: loc.id, loc, x: p.x, y: p.y, r: 15 });
    }
  }

  _marker(ctx, x, y, kind, color) {
    ctx.save();
    ctx.translate(x, y);
    ctx.strokeStyle = color;
    ctx.fillStyle = 'rgba(246,238,214,.95)';
    ctx.lineWidth = 1.3;
    // Marker cups: a small shield with a glyph inside.
    ctx.beginPath();
    ctx.arc(0, 0, 8, 0, Math.PI * 2);
    ctx.fill();
    ctx.stroke();
    ctx.fillStyle = color;
    ctx.strokeStyle = color;
    ctx.lineWidth = 1.2;
    switch (kind) {
      case 'city':
        ctx.beginPath();
        ctx.moveTo(-4.6, 4.4); ctx.lineTo(-4.6, -1.6);
        ctx.lineTo(-2.4, -1.6); ctx.lineTo(-2.4, -3.6); ctx.lineTo(0, -5.4);
        ctx.lineTo(2.4, -3.6); ctx.lineTo(2.4, -1.6); ctx.lineTo(4.6, -1.6);
        ctx.lineTo(4.6, 4.4); ctx.closePath();
        ctx.stroke();
        break;
      case 'village':
      case 'town':
        ctx.beginPath();
        ctx.moveTo(-4.4, 0); ctx.lineTo(0, -4.4); ctx.lineTo(4.4, 0);
        ctx.stroke();
        ctx.strokeRect(-3.2, 0, 6.4, 4);
        break;
      case 'dungeon':
        ctx.beginPath();
        ctx.arc(0, 1.4, 3.6, Math.PI, Math.PI * 2);
        ctx.lineTo(3.6, 4.4); ctx.lineTo(-3.6, 4.4);
        ctx.closePath();
        ctx.stroke();
        break;
      case 'shrine':
        ctx.beginPath();
        ctx.moveTo(-3.4, 4.4); ctx.lineTo(-3.4, -2.6); ctx.lineTo(0, -5);
        ctx.lineTo(3.4, -2.6); ctx.lineTo(3.4, 4.4);
        ctx.stroke();
        break;
      case 'camp':
        ctx.beginPath();
        ctx.moveTo(-4.4, 4.2); ctx.lineTo(0, -4.2); ctx.lineTo(4.4, 4.2);
        ctx.closePath();
        ctx.stroke();
        break;
      case 'landmark':
        ctx.beginPath();
        ctx.moveTo(0, -5); ctx.lineTo(0, 4.6);
        ctx.moveTo(-3, 1.6); ctx.lineTo(3, 1.6);
        ctx.stroke();
        break;
      default:
        ctx.beginPath();
        ctx.moveTo(0, -4.6); ctx.lineTo(3.2, 0); ctx.lineTo(0, 4.4); ctx.lineTo(-3.2, 0);
        ctx.closePath();
        ctx.stroke();
    }
    ctx.restore();
  }

  _player(ctx) {
    const p = this.pointForPlayer();
    if (!p) return;
    ctx.save();
    ctx.fillStyle = 'rgba(235,60,50,.95)';
    ctx.strokeStyle = '#f6efd8';
    ctx.lineWidth = 2;
    ctx.beginPath();
    ctx.arc(p.x, p.y, 6, 0, Math.PI * 2);
    ctx.fill();
    ctx.stroke();
    ctx.font = '600 13px Georgia, serif';
    ctx.textAlign = 'center';
    ctx.lineWidth = 3;
    ctx.strokeStyle = 'rgba(246,239,216,.95)';
    ctx.strokeText('You are here', p.x, p.y + 22);
    ctx.fillStyle = '#5e1c10';
    ctx.fillText('You are here', p.x, p.y + 22);
    ctx.restore();
  }

  _cartouche(ctx) {
    ctx.save();
    // Crescent behind the wordmark.
    ctx.translate(112, 88);
    ctx.fillStyle = '#3a2a12';
    ctx.beginPath();
    ctx.arc(0, 0, 30, 0, Math.PI * 2);
    ctx.fill();
    ctx.globalCompositeOperation = 'destination-out';
    ctx.beginPath();
    ctx.arc(12, -6, 26, 0, Math.PI * 2);
    ctx.fill();
    ctx.globalCompositeOperation = 'source-over';
    ctx.restore();

    ctx.save();
    ctx.fillStyle = '#3b2a10';
    ctx.textAlign = 'left';
    ctx.textBaseline = 'alphabetic';
    ctx.font = '700 42px Georgia, "Times New Roman", serif';
    ctx.fillText('ECLIPSE', 152, 84);
    ctx.font = '600 14px Georgia, serif';
    ctx.letterSpacing = '4px';
    ctx.fillText('REALMS OF ETERNITY', 154, 106);
    ctx.letterSpacing = '0px';
    ctx.strokeStyle = 'rgba(92,62,28,.6)';
    ctx.lineWidth = 1.2;
    ctx.beginPath();
    ctx.moveTo(152, 114);
    ctx.lineTo(392, 114);
    ctx.stroke();
    ctx.restore();
  }

  _compass(ctx) {
    const cx = MAP_W - 190, cy = 112, r = 50;
    ctx.save();
    ctx.translate(cx, cy);
    ctx.strokeStyle = 'rgba(76,52,22,.8)';
    ctx.fillStyle = 'rgba(239,228,200,.6)';
    ctx.lineWidth = 1.4;
    ctx.beginPath(); ctx.arc(0, 0, r, 0, Math.PI * 2); ctx.fill(); ctx.stroke();
    ctx.beginPath(); ctx.arc(0, 0, r * 0.72, 0, Math.PI * 2); ctx.stroke();
    for (let i = 0; i < 16; i++) {
      const a = (i / 16) * Math.PI * 2;
      const len = i % 4 === 0 ? r * 0.9 : r * 0.62;
      ctx.beginPath();
      ctx.moveTo(Math.cos(a) * r * 0.16, Math.sin(a) * r * 0.16);
      ctx.lineTo(Math.cos(a) * len, Math.sin(a) * len);
      ctx.stroke();
    }
    // North pointer.
    ctx.fillStyle = '#4a3216';
    ctx.beginPath();
    ctx.moveTo(0, -r * 0.82); ctx.lineTo(7, 0); ctx.lineTo(-7, 0);
    ctx.closePath(); ctx.fill();
    ctx.font = '700 15px Georgia, serif';
    ctx.textAlign = 'center';
    ctx.fillText('N', 0, -r - 9);
    ctx.font = '600 11px Georgia, serif';
    ctx.fillText('S', 0, r + 17);
    ctx.fillText('E', r + 12, 4);
    ctx.fillText('W', -r - 12, 4);
    ctx.restore();
  }

  _legend(ctx) {
    const x = 44, y = MAP_H - 236, w = 316, h = 190;
    ctx.save();
    ctx.fillStyle = 'rgba(240,230,204,.9)';
    ctx.strokeStyle = 'rgba(92,62,28,.7)';
    ctx.lineWidth = 1.4;
    ctx.beginPath();
    ctx.rect(x, y, w, h);
    ctx.fill();
    ctx.stroke();
    ctx.beginPath();
    ctx.rect(x + 6, y + 6, w - 12, h - 12);
    ctx.strokeStyle = 'rgba(92,62,28,.4)';
    ctx.lineWidth = 0.9;
    ctx.stroke();

    ctx.fillStyle = '#3f2c12';
    ctx.font = '700 15px Georgia, serif';
    ctx.textAlign = 'left';
    ctx.fillText('Legend', x + 18, y + 28);
    ctx.strokeStyle = 'rgba(92,62,28,.5)';
    ctx.beginPath(); ctx.moveTo(x + 18, y + 34); ctx.lineTo(x + w - 18, y + 34); ctx.stroke();

    const items = [
      ['city', 'Major Location'], ['village', 'Village / Town'], ['dungeon', 'Dungeon'],
      ['shrine', 'Shrine'], ['camp', 'Camp'], ['landmark', 'Landmark'],
    ];
    ctx.font = '12px Georgia, serif';
    items.forEach(([kind, label], i) => {
      const col = i % 2, row = Math.floor(i / 2);
      const ix = x + 24 + col * 152, iy = y + 56 + row * 26;
      this._marker(ctx, ix, iy - 4, kind, KIND_COLOR[kind] || '#7a5a2a');
      ctx.fillStyle = '#4a3216';
      ctx.textAlign = 'left';
      ctx.fillText(label, ix + 15, iy);
    });
    // Road swatch.
    const ry = y + 56 + 3 * 26;
    ctx.save();
    ctx.strokeStyle = 'rgba(120,86,40,.75)';
    ctx.setLineDash([7, 6]);
    ctx.lineWidth = 1.4;
    ctx.beginPath(); ctx.moveTo(x + 20, ry - 4); ctx.lineTo(x + 36, ry - 4); ctx.stroke();
    ctx.restore();
    ctx.fillStyle = '#4a3216';
    ctx.font = '12px Georgia, serif';
    ctx.fillText('Road', x + 44, ry);
    ctx.fillStyle = 'rgba(214,60,50,.95)';
    ctx.beginPath(); ctx.arc(x + 168, ry - 4, 5, 0, Math.PI * 2); ctx.fill();
    ctx.fillStyle = '#4a3216';
    ctx.fillText('Your position', x + 180, ry);
    ctx.restore();
  }

  _motto(ctx) {
    ctx.save();
    ctx.textAlign = 'center';
    ctx.font = '600 15px Georgia, serif';
    const text = 'Explore  \u00b7  Fight  \u00b7  Discover  \u00b7  Uncover the Truth';
    const w = ctx.measureText(text).width + 46;
    const x = MAP_W / 2, y = MAP_H - 46;
    ctx.fillStyle = 'rgba(240,230,204,.9)';
    ctx.strokeStyle = 'rgba(92,62,28,.7)';
    ctx.lineWidth = 1.3;
    ctx.beginPath();
    ctx.rect(x - w / 2, y - 20, w, 32);
    ctx.fill();
    ctx.stroke();
    ctx.fillStyle = '#3f2c12';
    ctx.fillText(text, x, y + 3);
    ctx.restore();
  }
}
