// ECLIPSE — Realms of Eternity: content module (split for reliable publishing)
// ---------------- ENEMY TYPES ----------------
// base: hp, atk, def, speed, detectRange, attackRange, magic, crit, luck
const E = (id, name, faction, shape, palette, base, attack, extra = {}) =>
  ({ id, name, faction, shape, palette, base, attack, ...extra });

export const ENEMY_TYPES = [
  // BEAST CLAN (Green Kingdom)
  E('goblin', 'Goblin Skirmisher', 'beast_clan', 'humanoid', ['#5a7a3a', '#8a9a5a', '#c8b48a'], [26, 5, 1, 62, 170, 30, 0, 3, 2], 'melee', { small: true }),
  E('goblin_archer', 'Goblin Archer', 'beast_clan', 'humanoid', ['#5a7a3a', '#8a9a5a', '#c8b48a'], [24, 6, 1, 58, 210, 260, 0, 5, 4], 'ranged', { projectile: 'arrow' }),
  E('mutant_wolf', 'Mutant Wolf', 'beast_clan', 'beast', ['#4a3a2a', '#6a5440', '#8a6a4a'], [34, 7, 2, 96, 240, 34, 0, 6, 3], 'melee', { leap: true }),
  E('troll', 'Troll Brute', 'beast_clan', 'humanoid', ['#5a6a48', '#7a8a62', '#a8a87a'], [86, 12, 6, 46, 190, 40, 0, 4, 2], 'melee', { big: true, slam: true }),
  E('ogre', 'Ogre Crusher', 'beast_clan', 'humanoid', ['#6a6a4a', '#8a8a62', '#b0b088'], [108, 15, 8, 42, 200, 44, 0, 3, 2], 'melee', { big: true, slam: true }),
  E('giant_spider', 'Giant Spider', 'beast_clan', 'spider', ['#3a2a3a', '#5a445a', '#8a2a4a'], [44, 9, 3, 74, 260, 120, 0, 8, 4], 'ranged', { projectile: 'venom', poison: true }),

  // UNDEAD ARMY
  E('skeleton', 'Skeleton Warrior', 'undead_army', 'undead', ['#cfc9a8', '#9a9478', '#5a5646'], [30, 6, 3, 66, 180, 30, 0, 4, 3], 'melee'),
  E('skeleton_archer', 'Skeleton Archer', 'undead_army', 'undead', ['#cfc9a8', '#9a9478', '#5a5646'], [26, 7, 2, 62, 240, 250, 0, 6, 4], 'ranged', { projectile: 'bone_arrow' }),
  E('zombie', 'Shambling Zombie', 'undead_army', 'undead', ['#5a6a4a', '#7a8a5a', '#3a4a2a'], [60, 6, 3, 34, 150, 30, 0, 1, 1], 'melee', { poisonOnHit: 2 }),
  E('ghost', 'Wailing Ghost', 'undead_army', 'flying', ['#a8b8d8', '#d8e4f4', '#4a5a7a'], [34, 8, 1, 70, 280, 140, 6, 5, 3], 'magic', { projectile: 'spirit', phase: true }),
  E('vampire', 'Vampire Noble', 'undead_army', 'undead', ['#3a1a2a', '#7a2a44', '#d8c0b0'], [72, 13, 6, 82, 280, 36, 0, 10, 5], 'melee', { lifesteal: 0.25 }),
  E('death_knight', 'Death Knight', 'undead_army', 'knight', ['#2a2a34', '#4a4a5a', '#8a2a3a'], [128, 19, 12, 58, 280, 42, 0, 7, 4], 'melee', { big: true, slam: true, shield: 0.15 }),
  E('lich', 'Lich Adept', 'undead_army', 'undead', ['#4a2a5a', '#7a4a9a', '#c8a8f0'], [88, 18, 7, 50, 320, 300, 22, 8, 6], 'magic', { projectile: 'soul_bolt', summon: 'skeleton' }),

  // DARK KINGDOM
  E('evil_soldier', 'Dark Soldier', 'dark_kingdom', 'humanoid', ['#3a3a48', '#5a5a6a', '#8a2a2a'], [52, 11, 8, 64, 210, 32, 0, 5, 3], 'melee', { shield: 0.1 }),
  E('dark_assassin', 'Dark Assassin', 'dark_kingdom', 'humanoid', ['#22222c', '#3a3a4a', '#7a2a4a'], [48, 16, 4, 108, 300, 30, 0, 14, 8], 'melee', { dodge: true }),
  E('shadow_archer', 'Shadow Archer', 'dark_kingdom', 'humanoid', ['#2a2a38', '#4a4a5a', '#6a3a6a'], [44, 13, 4, 70, 320, 300, 0, 9, 6], 'ranged', { projectile: 'shadow_arrow' }),
  E('cursed_knight', 'Cursed Knight', 'dark_kingdom', 'knight', ['#3a2a3a', '#5a4a5a', '#9a3a3a'], [110, 16, 12, 60, 280, 40, 0, 7, 4], 'melee', { big: true, shield: 0.2 }),
  E('black_mage', 'Black Mage', 'dark_kingdom', 'humanoid', ['#2a1a3a', '#4a2a5a', '#8a4a9a'], [58, 15, 5, 56, 340, 300, 18, 8, 6], 'magic', { projectile: 'dark_orb' }),

  // CORRUPTED NATURE
  E('poisonous_plant', 'Poisonous Bloom', 'corrupted_nature', 'plant', ['#3a5a2a', '#5a8a3a', '#8ac854'], [44, 7, 4, 24, 180, 200, 8, 4, 2], 'ranged', { projectile: 'spore', poison: true }, true),
  E('corrupted_druid', 'Corrupted Druid', 'corrupted_nature', 'humanoid', ['#3a4a2a', '#5a7a3a', '#9ac46a'], [64, 12, 6, 62, 280, 240, 12, 6, 5], 'magic', { projectile: 'thorn' }),
  E('evil_treant', 'Evil Treant', 'corrupted_nature', 'plant', ['#2a3a1a', '#4a5a2a', '#6a8a3a'], [160, 18, 18, 28, 240, 52, 0, 4, 3], 'melee', { big: true, slam: true, rooted: true }),
  E('swamp_monster', 'Swamp Horror', 'corrupted_nature', 'blob', ['#2a3a24', '#3a4a30', '#6a8a4a'], [120, 14, 10, 46, 240, 44, 0, 3, 2], 'melee', { poisonOnHit: 5 }),
  E('poison_insect', 'Thornwing Swarm', 'corrupted_nature', 'insect', ['#4a3a1a', '#6a5a24', '#9ac454'], [26, 9, 2, 100, 260, 26, 0, 12, 6], 'melee', { poisonOnHit: 3 }),

  // DEMON LEGION
  E('hellhound', 'Hellhound', 'demon_legion', 'beast', ['#5a2218', '#8a3626', '#e0603a'], [40, 11, 3, 104, 260, 32, 0, 8, 3], 'melee', { burn: 3, leap: true }),
  E('demon_warrior', 'Demon Warrior', 'demon_legion', 'humanoid', ['#5a2218', '#8a3626', '#e0603a'], [76, 15, 8, 70, 220, 36, 0, 7, 4], 'melee'),
  E('demon_archer', 'Demon Archer', 'demon_legion', 'humanoid', ['#5a2218', '#8a3626', '#e0603a'], [62, 14, 5, 66, 320, 290, 0, 9, 5], 'ranged', { projectile: 'flame_arrow', burn: 3 }),
  E('fire_mage', 'Flame Magus', 'demon_legion', 'humanoid', ['#5a1a12', '#8a2a1a', '#f27a3a'], [60, 17, 4, 56, 340, 300, 24, 8, 6], 'magic', { projectile: 'fireball', burn: 5 }),
  E('demon_knight', 'Demon Knight', 'demon_legion', 'knight', ['#4a1a12', '#7a2a1a', '#c04a2a'], [140, 21, 14, 62, 300, 44, 4, 8, 4], 'melee', { big: true, slam: true, shield: 0.15 }),
  E('succubus', 'Succubus', 'demon_legion', 'flying', ['#6a2a3a', '#9a3a54', '#ff8aa8'], [70, 16, 5, 96, 340, 200, 18, 12, 8], 'magic', { projectile: 'shadow_orb', drain: true }),
  E('demon_general', 'Demon General', 'demon_legion', 'knight', ['#3a1210', '#6a2218', '#ff5a2a'], [260, 30, 20, 60, 360, 50, 10, 10, 6], 'melee', { big: true, slam: true, summon: 'hellhound' }),

  // VOID CULT
  E('shadow_creature', 'Shadow Creature', 'void_cult', 'blob', ['#22182e', '#3a2a4e', '#8a5ad0'], [46, 13, 4, 78, 280, 34, 8, 8, 5], 'melee', { phase: true }),
  E('void_warrior', 'Void Warrior', 'void_cult', 'humanoid', ['#2a2038', '#453060', '#b07cff'], [90, 20, 10, 74, 300, 38, 8, 10, 6], 'melee', { shield: 0.15 }),
  E('corrupted_mage', 'Corrupted Magus', 'void_cult', 'humanoid', ['#2a1a3a', '#4a2a62', '#c48bff'], [66, 19, 5, 54, 360, 310, 26, 9, 7], 'magic', { projectile: 'void_bolt' }),
  E('dimensional_monster', 'Dimensional Horror', 'void_cult', 'blob', ['#1a1428', '#2e2444', '#7a5ad0'], [150, 24, 12, 50, 360, 46, 20, 6, 5], 'melee', { big: true, slam: true, blink: true }),
  E('cosmic_horror', 'Cosmic Horror', 'void_cult', 'blob', ['#14101f', '#241a38', '#a07cff'], [340, 36, 18, 44, 420, 60, 30, 8, 8], 'magic', { big: true, projectile: 'void_bolt', summon: 'shadow_creature' }),

  // DRAGON DOMINION
  E('wyvern', 'Wyvern', 'dragon_dominion', 'flying', ['#3a4a3a', '#5a7a5a', '#c8a020'], [58, 15, 6, 110, 320, 34, 6, 9, 5], 'melee', { fly: true, dive: true }),
  E('young_dragon', 'Young Dragon', 'dragon_dominion', 'dragon', ['#5a3a1a', '#8a5a24', '#e0b040'], [150, 22, 12, 74, 340, 44, 10, 8, 5], 'melee', { big: true, breath: 'fire' }),
  E('dragon_knight', 'Dragon Knight', 'dragon_dominion', 'knight', ['#4a4238', '#6a6250', '#c8a020'], [160, 24, 18, 66, 320, 44, 6, 9, 4], 'melee', { big: true, shield: 0.2, slam: true }),
  E('ancient_dragon', 'Ancient Dragon', 'dragon_dominion', 'dragon', ['#5a2a1a', '#8a4a24', '#f0c050'], [380, 36, 20, 70, 420, 52, 16, 10, 8], 'melee', { big: true, breath: 'fire', summon: 'wyvern' }),
];

export const RANKS = [
  { id: 'common', name: 'Common', mult: 1, color: '#b8b4a6', xp: 1 },
  { id: 'advanced', name: 'Advanced', mult: 1.7, color: '#7fbf88', xp: 2.2 },
  { id: 'elite', name: 'Elite', mult: 2.7, color: '#6a9ae0', xp: 4 },
  { id: 'legendary', name: 'Legendary', mult: 4.4, color: '#b07cff', xp: 7.5 },
  { id: 'mythical', name: 'Mythical', mult: 6.8, color: '#e05a4a', xp: 13 },
];
export const RANK_BY_ID = Object.fromEntries(RANKS.map((r) => [r.id, r]));

// ---------------- RARE SPAWNS ----------------
export const RARE_SPAWNS = [
  { id: 'golden_skeleton', name: 'Golden Skeleton King', enemyId: 'death_knight', faction: 'undead_army', rank: 'mythical', mult: 2.2, color: '#f0d060', desc: 'A crown of coins. It counts the living loudly.', divine: true },
  { id: 'ancient_demon', name: 'Ancient Demon', enemyId: 'demon_general', faction: 'demon_legion', rank: 'mythical', mult: 2.0, color: '#ff6a3a', desc: 'Older than the wound it crawled out of.', divine: true },
  { id: 'shadow_assassin', name: 'Shadow Assassin', enemyId: 'dark_assassin', faction: 'dark_kingdom', rank: 'mythical', mult: 2.0, color: '#b07cff', desc: 'You will not hear the blade. You will hear the silence after.', divine: true },
  { id: 'corrupted_dragon', name: 'Corrupted Dragon', enemyId: 'ancient_dragon', faction: 'dragon_dominion', rank: 'mythical', mult: 2.0, color: '#a05ad0', desc: 'Scales like broken mirrors. It flies through its own reflection.', divine: true },
  { id: 'immortal_guardian_echo', name: 'Immortal Guardian Echo', enemyId: 'void_warrior', faction: 'void_cult', rank: 'mythical', mult: 2.4, color: '#f0e0a0', desc: 'An echo of the guardian, wearing the same patience.', divine: true },
];
