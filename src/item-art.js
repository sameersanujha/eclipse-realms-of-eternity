// ECLIPSE — Realms of Eternity: painted item art, rank and power.
//
// Icons live in one packed atlas (assets/items/atlas.webp, 5 x 4 cells). This
// module decorates the satchel after the UI renders it, so it works with the
// shipped module without editing it: grid cells, equipped slots, the detail
// card and merchant wares all get their painted icon, rarity tint, tier badge
// and a power score.
import { UI } from './ui.js';
import { RARITY_BY_ID, RARITIES } from './data.js';

export const ATLAS = 'assets/items/atlas.webp';
export const ATLAS_COLS = 5;
export const ATLAS_ROWS = 4;

// Atlas cell order, row by row. Must match tools/slice_items.py.
export const ICON_ORDER = [
  'blade_steel', 'blade_runed', 'dagger', 'axe', 'bow',
  'spear', 'staff', 'hammer', 'scythe', 'armor_leather',
  'armor_plate', 'amulet', 'potion_crimson', 'potion_sapphire', 'ingot',
  'bone', 'ore', 'crystal', 'shadow_silk', 'ember',
];

const ART = {
  weapon: {
    shortsword: 'blade_steel', longsword: 'blade_steel', greatsword: 'blade_runed',
    woodbow: 'bow', hunterbow: 'bow', shadowbow: 'bow',
    ironspear: 'spear', dragonspear: 'spear', lightningspear: 'spear',
    firestaff: 'staff', icestaff: 'staff', arcanestaff: 'staff',
    poisondagger: 'dagger', assassinblade: 'dagger',
    warhammer: 'hammer', battleaxe: 'axe', soulreaper: 'scythe',
    demonslayer: 'blade_runed', godsword: 'blade_runed',
  },
  armor: {
    leather: 'armor_leather', hunter: 'armor_leather', scholar: 'armor_leather', shadow: 'armor_leather',
    chain: 'armor_plate', plate: 'armor_plate', dragon: 'armor_plate', divine: 'armor_plate',
  },
  trinket: { charm: 'amulet', amulet: 'amulet', sigil: 'amulet', relic: 'amulet', godtear: 'amulet' },
  potion: {
    health: 'potion_crimson', mana: 'potion_sapphire', strength: 'potion_crimson',
    defense: 'potion_sapphire', luck: 'potion_crimson', speed: 'potion_sapphire',
    critical: 'potion_crimson', immortality: 'potion_sapphire',
  },
  material: {
    iron: 'ore', bone: 'bone', essence: 'crystal', shadow: 'shadow_silk',
    ember: 'ember', fragment: 'crystal',
  },
};

const ROMAN = ['I', 'II', 'III', 'IV', 'V', 'VI', 'VII', 'VIII', 'IX', 'X'];
export const POWER_SCALE = 1600;

export function roman(n) {
  return ROMAN[Math.max(1, Math.min(10, Math.round(n || 1))) - 1];
}

export function itemArtKey(item) {
  if (!item) return null;
  const map = ART[item.kind];
  return (map && map[item.baseId]) || null;
}

/** CSS for an item's atlas cell (background-image + background-position). */
export function itemArtStyle(item) {
  const key = itemArtKey(item);
  const idx = key ? ICON_ORDER.indexOf(key) : -1;
  if (idx < 0) return '';
  const x = (idx % ATLAS_COLS) / (ATLAS_COLS - 1) * 100;
  const y = Math.floor(idx / ATLAS_COLS) / (ATLAS_ROWS - 1) * 100;
  return `background-image:url(${ATLAS});background-position:${x.toFixed(4)}% ${y.toFixed(4)}%`;
}

/** Where the item sits on the ladder: 1..7 following rarity. */
export function itemRank(item) {
  const ids = ['common', 'uncommon', 'rare', 'epic', 'legendary', 'mythical', 'divine'];
  const i = ids.indexOf(item && item.rarity);
  return { index: i + 1, roman: roman(i + 1), max: ids.length };
}

const WEIGHTS = {
  atk: 3.2, def: 2.6, hp: 0.55, mana: 0.18, crit: 2.2, lifesteal: 2,
  attackSpeed: 1.3, manaRegen: 2.4, luck: 1.1, speed: 0.9,
  fire: 1.4, poison: 1.4, ice: 1.4,
};

/** One number for comparing two items at a glance. */
export function itemPower(item) {
  if (!item) return 0;
  if (item.effect) return Math.round((item.price || 20) / 3) + (item.tier || 1) * 4;
  let power = (item.tier || 1) * 4;
  for (const [k, v] of Object.entries(item.stats || {})) power += (WEIGHTS[k] || 1) * Math.abs(v);
  return Math.round(power);
}

/** Power as 0..1 of the reference ceiling, eased so low tiers stay readable. */
export function powerFraction(power) {
  const p = Math.max(0, Math.min(POWER_SCALE, power || 0));
  return Math.max(0.03, Math.pow(p / POWER_SCALE, 0.62));
}

/** Hex colour -> rgba() string. */
export function tint(hex, alpha) {
  const h = String(hex || '#c8c4b6').replace('#', '');
  const n = parseInt(h.length === 3 ? h.split('').map((c) => c + c).join('') : h, 16);
  return `rgba(${(n >> 16) & 255},${(n >> 8) & 255},${n & 255},${alpha})`;
}

// ---------------- presentation ----------------

const CSS = `
.item-art{display:block;width:74%;height:74%;background-repeat:no-repeat;background-size:500% 400%;
  pointer-events:none;user-select:none;filter:drop-shadow(0 2px 4px rgba(0,0,0,.75));
  transition:transform .14s ease}
.cell.has-art .item-art{width:86%;height:86%}
.cell.has-art:hover .item-art{transform:translateY(-1px) scale(1.06)}
.cell.has-art .rar{border-color:var(--rar,#3a3730);opacity:.45;box-shadow:inset 0 0 18px -7px var(--rar,#3a3730)}
.cell.has-art:hover .rar{opacity:.85}
.cell .tier{position:absolute;left:4px;top:2px;font-family:var(--mono);font-size:8px;letter-spacing:.6px;
  color:#8b8474;text-shadow:0 1px 2px #000;pointer-events:none}
.eq-slot .item-art{width:26px;height:26px;flex:0 0 26px}
.eq-slot .eq-rank{font-family:var(--mono);font-size:9px;letter-spacing:1px;color:var(--rar,#8b8474)}
.shop-item .item-art{width:34px;height:34px;flex:0 0 34px}
.item-detail .it-head{display:flex;align-items:center;gap:11px;margin-bottom:9px}
.item-detail .it-head .item-art.big{width:54px;height:54px;flex:0 0 54px;border:1px solid #2c2922;
  border-radius:8px;background-color:rgba(255,255,255,.03)}
.item-detail .it-head h3{flex:1;min-width:0}
.item-detail .power{display:flex;justify-content:space-between;align-items:baseline;font-family:var(--mono);
  font-size:9.5px;letter-spacing:1.3px;text-transform:uppercase;color:#8b8474;margin-top:2px}
.item-detail .power b{font-size:14px;letter-spacing:.5px;color:#e8dfc6;font-weight:400}
.item-detail .power-bar{height:4px;margin:3px 0 10px;background:#17160f;border:1px solid #26231d;
  border-radius:3px;overflow:hidden}
.item-detail .power-bar i{display:block;height:100%;border-radius:2px}
`;

function injectStyles() {
  if (document.getElementById('item-art-style')) return;
  const style = document.createElement('style');
  style.id = 'item-art-style';
  style.textContent = CSS;
  document.head.appendChild(style);
}

function artNode(item, cls) {
  const css = itemArtStyle(item);
  if (!css) return null;
  const el = document.createElement('i');
  el.className = cls;
  el.setAttribute('style', css);
  el.setAttribute('aria-hidden', 'true');
  return el;
}

function rarityOf(item) {
  return (item && RARITY_BY_ID[item.rarity]) || RARITIES[0];
}

function decorateCell(cell, item) {
  if (!cell || !item) return;
  const art = artNode(item, 'item-art');
  if (!art) return;
  const rarity = rarityOf(item);
  cell.classList.add('has-art');
  cell.style.setProperty('--rar', rarity.color);
  cell.style.background = `radial-gradient(120% 95% at 50% 118%, ${tint(rarity.color, 0.24)}, rgba(9,10,16,.92) 74%)`;
  cell.title = `${item.name} · Rank ${itemRank(item).roman} · Power ${itemPower(item)}`;
  const ico = cell.querySelector('.ico');
  if (ico) ico.replaceWith(art); else cell.prepend(art);
  if (!cell.querySelector('.tier')) {
    const tier = document.createElement('span');
    tier.className = 'tier';
    tier.textContent = roman(item.tier || 1);
    tier.title = `Tier ${item.tier || 1}`;
    cell.appendChild(tier);
  }
}

function decorateEquip(slot, item) {
  if (!slot || !item) return;
  const art = artNode(item, 'item-art');
  if (!art) return;
  const ico = slot.querySelector('.ico');
  if (ico) ico.replaceWith(art); else slot.appendChild(art);
  slot.style.setProperty('--rar', rarityOf(item).color);
  slot.title = `Rank ${itemRank(item).roman} · Power ${itemPower(item)}`;
  if (!slot.querySelector('.eq-rank')) {
    const rank = document.createElement('span');
    rank.className = 'eq-rank';
    rank.textContent = itemRank(item).roman;
    slot.appendChild(rank);
  }
}

function decorateDetail(wrap, item) {
  const box = wrap && wrap.querySelector && wrap.querySelector('#itemDetail');
  if (!box || !item) return;
  const rarity = rarityOf(item);
  const art = artNode(item, 'item-art big');
  if (!art) return;
  const sub = box.querySelector('.it-sub');
  if (sub && sub.textContent.indexOf('Rank ') !== 0) {
    sub.textContent = `Rank ${itemRank(item).roman} · ${sub.textContent}`;
  }
  if (!box.querySelector('.it-head')) {
    const head = document.createElement('div');
    head.className = 'it-head';
    const text = document.createElement('div');
    text.style.flex = '1';
    text.style.minWidth = '0';
    const h3 = box.querySelector('h3');
    if (h3) text.appendChild(h3);
    if (sub) text.appendChild(sub);
    head.appendChild(art);
    head.appendChild(text);
    box.prepend(head);

    const power = itemPower(item);
    const label = document.createElement('div');
    label.className = 'power';
    label.innerHTML = `<span>Power</span><b>${power}</b>`;
    const bar = document.createElement('div');
    bar.className = 'power-bar';
    const fill = document.createElement('i');
    fill.style.width = `${Math.round(powerFraction(power) * 100)}%`;
    fill.style.background = `linear-gradient(90deg,${tint(rarity.color, 0.55)},${rarity.color})`;
    bar.appendChild(fill);
    head.after(label, bar);
  }
}

function decorateShop(wrap, ui) {
  const stock = (ui && ui.shopStock) || [];
  const rows = wrap && wrap.querySelectorAll ? wrap.querySelectorAll('.shop-item') : [];
  rows.forEach((row, i) => {
    const entry = stock[i];
    if (!entry || !entry.item) return;
    const art = artNode(entry.item, 'item-art');
    if (!art) return;
    const ico = row.querySelector('.ico');
    if (ico) ico.replaceWith(art); else row.prepend(art);
    const sub = row.querySelector('.s-sub');
    if (sub && sub.textContent.indexOf('Power ') < 0) {
      sub.textContent += ` · Power ${itemPower(entry.item)}`;
    }
    row.title = `Rank ${itemRank(entry.item).roman} · Power ${itemPower(entry.item)}`;
  });
}

let patched = false;

export function installItemArt() {
  if (patched || !UI) return;
  patched = true;
  injectStyles();

  const baseInventory = UI.prototype.renderInventory;
  UI.prototype.renderInventory = function renderInventory(wrap) {
    baseInventory.call(this, wrap);
    try {
      const p = this.game && this.game.player;
      if (!p || !wrap) return;
      const cells = wrap.querySelectorAll('#invGrid .cell');
      p.inventory.forEach((item, i) => decorateCell(cells[i], item));
      const slots = wrap.querySelectorAll('#equipSlots .eq-slot');
      ['weapon', 'armor', 'trinket'].forEach((k, i) => decorateEquip(slots[i], p.equipment[k]));
    } catch (err) { /* art must never break the satchel */ }
  };

  const baseDetail = UI.prototype.showItemDetail;
  UI.prototype.showItemDetail = function showItemDetail(wrap, item, equipped) {
    baseDetail.call(this, wrap, item, equipped);
    try { decorateDetail(wrap, item); } catch (err) { /* ignore */ }
  };

  const baseShop = UI.prototype.renderShop;
  UI.prototype.renderShop = function renderShop(wrap) {
    baseShop.call(this, wrap);
    try { decorateShop(wrap, this); } catch (err) { /* ignore */ }
  };
}

installItemArt();
