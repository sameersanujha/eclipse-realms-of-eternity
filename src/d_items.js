// ECLIPSE — Realms of Eternity: content module (split for reliable publishing)
// ---------------- ITEMS ----------------
export const WEAPON_BASES = [
  { id: 'shortsword', name: 'Short Sword', cat: 'sword', kind: 'melee', atk: 8, speed: 2.4, range: 52, tier: 1, icon: '🗡' },
  { id: 'longsword', name: 'Longsword', cat: 'sword', kind: 'melee', atk: 14, speed: 1.9, range: 60, tier: 2, icon: '⚔' },
  { id: 'greatsword', name: 'Greatsword', cat: 'sword', kind: 'melee', atk: 24, speed: 1.25, range: 74, tier: 3, icon: '⚔' },
  { id: 'woodbow', name: 'Wooden Bow', cat: 'bow', kind: 'bow', atk: 7, speed: 1.4, range: 400, tier: 1, icon: '🏹' },
  { id: 'hunterbow', name: 'Hunter Bow', cat: 'bow', kind: 'bow', atk: 12, speed: 1.6, range: 440, tier: 2, icon: '🏹' },
  { id: 'shadowbow', name: 'Shadow Bow', cat: 'bow', kind: 'bow', atk: 19, speed: 1.8, range: 470, tier: 3, icon: '🏹', element: 'dark' },
  { id: 'ironspear', name: 'Iron Spear', cat: 'spear', kind: 'spear', atk: 10, speed: 1.6, range: 104, tier: 1, icon: '🗡' },
  { id: 'dragonspear', name: 'Dragon Spear', cat: 'spear', kind: 'spear', atk: 18, speed: 1.5, range: 118, tier: 3, icon: '🗡', element: 'fire' },
  { id: 'lightningspear', name: 'Lightning Spear', cat: 'spear', kind: 'spear', atk: 23, speed: 1.5, range: 122, tier: 4, icon: '🗡', element: 'lightning' },
  { id: 'firestaff', name: 'Fire Staff', cat: 'staff', kind: 'staff', atk: 11, speed: 1.2, range: 420, tier: 2, icon: '🔮', element: 'fire', manaRegen: 2 },
  { id: 'icestaff', name: 'Ice Staff', cat: 'staff', kind: 'staff', atk: 13, speed: 1.2, range: 420, tier: 3, icon: '🔮', element: 'ice', manaRegen: 2 },
  { id: 'arcanestaff', name: 'Arcane Staff', cat: 'staff', kind: 'staff', atk: 16, speed: 1.2, range: 430, tier: 4, icon: '🔮', element: 'arcane', manaRegen: 4 },
  { id: 'poisondagger', name: 'Poison Dagger', cat: 'dagger', kind: 'dagger', atk: 9, speed: 3.2, range: 44, tier: 2, icon: '⚔', element: 'poison' },
  { id: 'assassinblade', name: 'Assassin Blade', cat: 'dagger', kind: 'dagger', atk: 15, speed: 3.6, range: 46, tier: 3, icon: '⚔' },
  { id: 'warhammer', name: 'Warhammer', cat: 'heavy', kind: 'heavy', atk: 28, speed: 0.9, range: 66, tier: 3, icon: '🔨' },
  { id: 'battleaxe', name: 'Battleaxe', cat: 'heavy', kind: 'heavy', atk: 25, speed: 1.05, range: 68, tier: 3, icon: '🪓' },
  { id: 'soulreaper', name: 'Soul Reaper', cat: 'scythe', kind: 'heavy', atk: 30, speed: 1.15, range: 80, tier: 4, icon: '🌙', element: 'dark', lifesteal: 0.08 },
  { id: 'demonslayer', name: 'Demon Slayer', cat: 'greatsword', kind: 'melee', atk: 34, speed: 1.3, range: 80, tier: 4, icon: '⚔', element: 'fire' },
  { id: 'godsword', name: 'God Sword', cat: 'greatsword', kind: 'melee', atk: 46, speed: 1.5, range: 92, tier: 5, icon: '✨', element: 'holy', unique: true },
];
export const ARMOR_BASES = [
  { id: 'leather', name: 'Leather Vest', def: 4, hp: 1, tier: 1, icon: '🧥' },
  { id: 'hunter', name: "Hunter's Coat", def: 6, hp: 0, speed: 2, tier: 1, icon: '🧥' },
  { id: 'chain', name: 'Chainmail', def: 8, hp: 2, tier: 2, icon: '🧥' },
  { id: 'scholar', name: 'Scholar Robes', def: 5, hp: 0, mana: 20, tier: 2, icon: '🥼' },
  { id: 'plate', name: 'Plate Armor', def: 13, hp: 4, speed: -2, tier: 3, icon: '🛡' },
  { id: 'shadow', name: 'Shadow Garb', def: 8, hp: 0, speed: 4, crit: 4, tier: 3, icon: '🥼' },
  { id: 'dragon', name: 'Dragonscale Mail', def: 18, hp: 8, tier: 4, icon: '🛡' },
  { id: 'divine', name: 'Aegis of Dawn', def: 24, hp: 14, tier: 5, icon: '✨' },
];
export const TRINKET_BASES = [
  { id: 'charm', name: 'Lucky Charm', luck: 6, tier: 1, icon: '🍀' },
  { id: 'amulet', name: 'Amulet of Warding', def: 3, hp: 2, tier: 2, icon: '💎' },
  { id: 'sigil', name: 'Mana Sigil', mana: 24, manaRegen: 2, tier: 2, icon: ' Rossi' },
  { id: 'relic', name: 'Ancient Relic', atk: 3, crit: 4, tier: 3, icon: '🏛' },
  { id: 'godtear', name: "God's Tear", atk: 8, luck: 12, mana: 60, tier: 5, icon: '💧' },
];
export const POTIONS = [
  { id: 'health', name: 'Health Potion', icon: '🧪', color: '#c0303c', desc: 'Restore 40% of max health.', effect: { heal: 0.4 }, tier: 1, price: 40 },
  { id: 'mana', name: 'Mana Potion', icon: '🧪', color: '#3a6fd8', desc: 'Restore 45% of max mana.', effect: { mana: 0.45 }, tier: 1, price: 40 },
  { id: 'strength', name: 'Strength Potion', icon: '⚗', color: '#e0703a', desc: '+40% attack for 20s.', effect: { buff: { atkPct: 0.4 }, duration: 20 }, tier: 2, price: 90 },
  { id: 'defense', name: 'Defense Potion', icon: '⚗', color: '#8a9ad0', desc: '+50% armor for 20s.', effect: { buff: { defPct: 0.5 }, duration: 20 }, tier: 2, price: 90 },
  { id: 'luck', name: 'Luck Potion', icon: '⚗', color: '#8ac46a', desc: '+100% loot chance for 45s.', effect: { buff: { luckPct: 1 }, duration: 45 }, tier: 2, price: 110 },
  { id: 'speed', name: 'Speed Potion', icon: '⚗', color: '#c8e08a', desc: '+35% movement speed for 30s.', effect: { buff: { speedPct: 0.35 }, duration: 30 }, tier: 2, price: 100 },
  { id: 'critical', name: 'Critical Draught', icon: '⚗', color: '#f0c060', desc: '+25% critical chance for 20s.', effect: { buff: { critBonus: 0.25 }, duration: 20 }, tier: 3, price: 140 },
  { id: 'immortality', name: 'Draught of Immortality', icon: '🍷', color: '#ffe9a8', desc: 'Become immune to damage for 6 seconds.', effect: { buff: { invuln: true }, duration: 6 }, tier: 4, price: 400 },
];
export const MATERIALS = [
  { id: 'iron', name: 'Iron Shard', icon: '🔩', tier: 1, desc: 'Common metal from broken things.' },
  { id: 'bone', name: 'Ancient Bone', icon: '🦴', tier: 1, desc: 'Old, but still load-bearing.' },
  { id: 'essence', name: 'Arcane Essence', icon: '🔹', tier: 2, desc: 'Distilled magic, faintly warm.' },
  { id: 'shadow', name: 'Shadow Silk', icon: '🕸', tier: 2, desc: 'Spun from the space between.' },
  { id: 'ember', name: 'Everember', icon: '🔥', tier: 3, desc: 'A fire that never agreed to go out.' },
  { id: 'fragment', name: 'Fragment of Eternity', icon: '💎', tier: 4, desc: 'A shard of the throne itself. The Immortal seeks five.' },
];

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
