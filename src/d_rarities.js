// ECLIPSE — Realms of Eternity: content module
export const RARITIES = [
  { id: 'common', name: 'Common', color: '#c8c4b6', mult: 1, affixes: 0, weight: 500 },
  { id: 'uncommon', name: 'Uncommon', color: '#6fc06a', mult: 1.15, affixes: 1, weight: 260 },
  { id: 'rare', name: 'Rare', color: '#5b8ae8', mult: 1.35, affixes: 2, weight: 140 },
  { id: 'epic', name: 'Epic', color: '#a06ae0', mult: 1.6, affixes: 3, weight: 64 },
  { id: 'legendary', name: 'Legendary', color: '#e8a03a', mult: 1.95, affixes: 4, weight: 24 },
  { id: 'mythical', name: 'Mythical', color: '#e0503a', mult: 2.4, affixes: 5, weight: 7 },
  { id: 'divine', name: 'Divine', color: '#f0d060', mult: 3.1, affixes: 6, weight: 1.5 },
];
export const RARITY_BY_ID = Object.fromEntries(RARITIES.map((r) => [r.id, r]));

export const AFFIXES = [
  { id: 'crit', name: 'of Sharpening', icon: '🎯', add: { crit: 4 }, pct: {} },
  { id: 'aspd', name: 'of Haste', icon: '⚡', add: { attackSpeed: 8 }, pct: {} },
  { id: 'fire', name: 'of Flame', icon: '🔥', add: { fire: 6 }, pct: {} },
  { id: 'poison', name: 'of Venom', icon: '🟢', add: { poison: 6 }, pct: {} },
  { id: 'leech', name: 'of Thirst', icon: '🩸', add: { lifesteal: 3 }, pct: {} },
  { id: 'mana', name: 'of the Well', icon: '🔵', add: { manaRegen: 2 }, pct: {} },
  { id: 'atk', name: 'of Fury', icon: '⚔', add: { atk: 3 }, pct: { atk: 0.08 } },
  { id: 'def', name: 'of the Wall', icon: '🛡', add: { def: 3 }, pct: { def: 0.08 } },
  { id: 'hp', name: 'of Vitality', icon: '❤', add: { hp: 14 }, pct: {} },
  { id: 'speed', name: 'of the Wind', icon: '💨', add: { speed: 6 }, pct: {} },
  { id: 'luck', name: 'of Fortune', icon: '🍀', add: { luck: 8 }, pct: {} },
  { id: 'ice', name: 'of Frost', icon: '❄', add: { ice: 6 }, pct: {} },
];
