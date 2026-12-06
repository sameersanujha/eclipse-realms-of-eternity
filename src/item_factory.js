// Compatibility shim: entities.js calls game.makeItem() on run start, but the
// published game.js can lag behind. Installs the factory only when missing, so
// a newer game.js simply takes over. Assignments are explicit because function
// declarations inside a block are block-scoped in ES modules.
import { Game } from './game.js';
import {
  WEAPON_BASES, ARMOR_BASES, TRINKET_BASES, POTIONS, MATERIALS, RARITIES, RARITY_BY_ID, AFFIXES,
} from './data.js';
import { pick, uid, randInt } from './utils.js';

if (!Game.prototype.makeItem) {
  Game.prototype.makeItem = function makeItem(opts = {}) {

  const rng = this.rng;
  if (opts.potion) {
    const base = POTIONS.find((p) => p.id === opts.potion) || POTIONS[0];
    return {
      uid: uid(), kind: 'potion', baseId: base.id, name: base.name, icon: base.icon,
      color: base.color, desc: base.desc, effect: base.effect, price: base.price,
      tier: base.tier, stackable: true, count: opts.count || 1, rarity: 'common',
    };
  }
  if (opts.material) {
    const base = MATERIALS.find((m) => m.id === opts.material) || MATERIALS[0];
    return {
      uid: uid(), kind: 'material', baseId: base.id, name: base.name, icon: base.icon,
      desc: base.desc, tier: base.tier, stackable: true, count: opts.count || 1,
      color: base.id === 'fragment' ? '#f0d060' : '#b8b4a6', rarity: base.id === 'fragment' ? 'divine' : 'common',
      price: base.tier * 30,
    };
  }
  let base = null, kind = 'weapon';
  if (opts.baseId) {
    base = WEAPON_BASES.find((b) => b.id === opts.baseId);
    if (base) kind = 'weapon';
    if (!base) { base = ARMOR_BASES.find((b) => b.id === opts.baseId); if (base) kind = 'armor'; }
    if (!base) { base = TRINKET_BASES.find((b) => b.id === opts.baseId); if (base) kind = 'trinket'; }
  }
  const tier = opts.tier || 1;
  const rarityId = opts.rarity || this.rollRarity(0, false);
  const rarity = RARITY_BY_ID[rarityId] || RARITIES[0];
  if (!base) {
    const pool = kind === 'armor' ? ARMOR_BASES : kind === 'trinket' ? TRINKET_BASES : WEAPON_BASES;
    const eligible = pool.filter((b) => b.tier <= Math.max(1, Math.ceil(tier * 1.2)));
    base = pick(rng, eligible.length ? eligible : pool);
  }
  if (ARMOR_BASES.includes(base)) kind = 'armor';
  else if (TRINKET_BASES.includes(base)) kind = 'trinket';
  else kind = 'weapon';

  const lvlBonus = 1 + ((opts.level || 1) - 1) * 0.02;
  const stats = {};
  const tierMul = 1 + (tier - 1) * 0.34;
  if (kind === 'weapon') {
    stats.atk = Math.round(base.atk * tierMul * rarity.mult * lvlBonus);
    if (base.manaRegen) stats.manaRegen = base.manaRegen;
    if (base.lifesteal) stats.lifesteal = Math.round(base.lifesteal * 100);
    if (base.crit) stats.crit = base.crit;
  } else if (kind === 'armor') {
    stats.def = Math.round(base.def * tierMul * rarity.mult * lvlBonus);
    if (base.hp) stats.hp = Math.round(base.hp * tier * rarity.mult * 4);
    if (base.mana) stats.mana = Math.round(base.mana * rarity.mult);
    if (base.speed) stats.speed = base.speed;
    if (base.crit) stats.crit = base.crit;
  } else {
    if (base.atk) stats.atk = Math.round(base.atk * rarity.mult * tierMul);
    if (base.def) stats.def = Math.round(base.def * rarity.mult * tierMul);
    if (base.hp) stats.hp = Math.round(base.hp * rarity.mult * 4);
    if (base.mana) stats.mana = Math.round(base.mana * rarity.mult);
    if (base.luck) stats.luck = Math.round(base.luck * rarity.mult);
    if (base.crit) stats.crit = base.crit;
    if (base.manaRegen) stats.manaRegen = base.manaRegen;
  }

  const affixes = [];
  const pool = [...AFFIXES];
  for (let i = 0; i < rarity.affixes; i++) {
    if (!pool.length) break;
    const idx = randInt(rng, 0, pool.length - 1);
    const af = pool.splice(idx, 1)[0];
    affixes.push(af);
    for (const [k, v] of Object.entries(af.add)) {
      const scaled = Math.round(v * (1 + (tier - 1) * 0.45) * (0.7 + rng() * 0.6));
      stats[k] = (stats[k] || 0) + scaled;
    }
    for (const [k, v] of Object.entries(af.pct || {})) {
      stats[k] = (stats[k] || 0) + Math.round((kind === 'weapon' ? (stats.atk || 1) : 20) * v);
    }
  }
  // ensure weapon has its kind metadata for combat
  const name = `${rarity.id !== 'common' ? rarity.name + ' ' : ''}${base.name}${affixes[0] ? ' ' + affixes[0].name : ''}`;
  const item = {
    uid: uid(), kind, baseId: base.id, name, icon: base.icon || '⚔',
    color: rarity.color, rarity: rarity.id, tier, stats, affixes,
    weaponKind: base.kind, attackSpeedBase: base.speed, rangeBase: base.range,
    element: base.element || 'none',
    desc: kind === 'weapon'
      ? `${base.cat.charAt(0).toUpperCase() + base.cat.slice(1)} · ${(base.speed).toFixed(2)} atk/s · ${base.range} reach`
      : kind === 'armor' ? 'Armor — worn on the body.' : 'Trinket — a small, stubborn advantage.',
    value: Math.round((base.tier * 45 + tier * 30) * rarity.mult * (1 + (opts.level || 1) * 0.05)),
    stackable: false,
  };
  return item;
  };
}

if (!Game.prototype.rollRarity) {
  Game.prototype.rollRarity = function rollRarity(bonus = 0, bossLoot = false) {

  const luck = 1 + this.player.s.luck / 220;
  const weights = RARITIES.map((r) => {
    let w = r.weight;
    if (r.id === 'mythical') w *= (1 + bonus * 0.5) * luck * (bossLoot ? 2.4 : 1);
    else if (r.id === 'divine') w *= (1 + bonus * 0.8) * luck * (bossLoot ? 3.2 : 1);
    else if (r.id === 'legendary') w *= (1 + bonus * 0.3) * luck * (bossLoot ? 1.8 : 1);
    else if (r.id === 'epic') w *= (1 + bonus * 0.15) * luck;
    else w *= luck;
    return w;
  });
  let total = weights.reduce((a, b) => a + b, 0);
  let roll = this.rng() * total;
  for (let i = 0; i < RARITIES.length; i++) {
    roll -= weights[i];
    if (roll <= 0) return RARITIES[i].id;
  }
  return 'common';
  };
}
