// ECLIPSE — Realms of Eternity: content module (split for reliable publishing)
// ---------------- BIOMES ----------------
export const BIOMES = [
  {
    id: 0, name: 'Green Kingdom', tier: 1, col: 0, row: 0, color: '#4f8f3a', tint: 'rgba(20,48,20,.06)',
    musicRoot: 174, musicMode: 'major', hazard: null, bossId: null,
    enemyTable: [['goblin', 6], ['mutant_wolf', 3], ['troll', 1]],
    desc: 'The cradle of the realms. Villages, orchards and the last safe hearths under the sun.',
    dungeon: { name: 'Old Barrow', w: 24, h: 16, ox: 8, oy: 4 },
  },
  {
    id: 1, name: 'Dark Forest', tier: 2, col: 1, row: 0, color: '#244a2c', tint: 'rgba(10,30,14,.14)',
    musicRoot: 155, musicMode: 'minor', hazard: 'poison', bossId: null,
    enemyTable: [['corrupted_druid', 4], ['poisonous_plant', 5], ['evil_treant', 2], ['poison_insect', 4], ['giant_spider', 3]],
    desc: 'The woods remember a promise and it has gone sour. Spores drift like snow.',
    dungeon: { name: 'Heartwood Hollow', w: 26, h: 18, ox: 12, oy: 20 },
  },
  {
    id: 2, name: 'Desert Kingdom', tier: 6, col: 2, row: 0, color: '#c9a86a', tint: 'rgba(90,60,20,.10)',
    musicRoot: 196, musicMode: 'phrygian', hazard: 'heat', bossId: 'azrael',
    enemyTable: [['evil_soldier', 5], ['dark_assassin', 4], ['shadow_archer', 4], ['black_mage', 3], ['cursed_knight', 2]],
    desc: 'Sun-bleached temples to a god who fell. The sand keeps his wings polished.',
    dungeon: { name: 'Temple of the Fallen', w: 28, h: 20, ox: 11, oy: 20 },
  },
  {
    id: 3, name: 'Frozen Mountains', tier: 5, col: 3, row: 0, color: '#a8c8df', tint: 'rgba(120,170,210,.12)',
    musicRoot: 138, musicMode: 'minor', hazard: 'cold', bossId: 'malachar',
    enemyTable: [['skeleton', 4], ['skeleton_archer', 4], ['zombie', 4], ['ghost', 3], ['death_knight', 2]],
    desc: 'Ice holds an eternal lich in a tomb of its own making. The cold is his heartbeat.',
    dungeon: { name: 'Tomb of Malachar', w: 26, h: 18, ox: 12, oy: 20 },
  },
  {
    id: 4, name: 'Demon Lands', tier: 4, col: 0, row: 1, color: '#6a2418', tint: 'rgba(110,25,12,.14)',
    musicRoot: 116, musicMode: 'phrygian', hazard: 'lava', bossId: 'inferno',
    enemyTable: [['hellhound', 5], ['demon_warrior', 4], ['demon_archer', 4], ['fire_mage', 3], ['demon_knight', 2], ['succubus', 1]],
    desc: 'A wound in the world. Rivers of fire, and something in the flames that remembers being a king.',
    dungeon: { name: 'Molten Throne', w: 28, h: 20, ox: 11, oy: 20 },
  },
  {
    id: 5, name: 'Undead Kingdom', tier: 3, col: 1, row: 1, color: '#57503c', tint: 'rgba(60,55,38,.12)',
    musicRoot: 146, musicMode: 'minor', hazard: 'necrotic', bossId: 'skeleton_king',
    enemyTable: [['skeleton', 5], ['skeleton_archer', 4], ['zombie', 5], ['ghost', 3], ['vampire', 2], ['lich', 1]],
    desc: 'A kingdom of the patient dead, ruled by a crown that will not rust.',
    dungeon: { name: 'Throne of Bones', w: 26, h: 18, ox: 12, oy: 20 },
  },
  {
    id: 6, name: 'Sky Islands', tier: 7, col: 2, row: 1, color: '#b9cfe0', tint: 'rgba(150,180,215,.12)',
    musicRoot: 208, musicMode: 'major', hazard: 'void', bossId: 'vorthax',
    enemyTable: [['wyvern', 5], ['young_dragon', 4], ['dragon_knight', 3], ['ancient_dragon', 1]],
    desc: 'Floating shards of a broken heaven. Dragons nest where the clouds were once a road.',
    dungeon: { name: 'Aerie of Vorthax', w: 28, h: 20, ox: 11, oy: 20 },
  },
  {
    id: 7, name: 'Void Realm', tier: 8, col: 3, row: 1, color: '#3a2a52', tint: 'rgba(50,20,90,.16)',
    musicRoot: 98, musicMode: 'phrygian', hazard: 'void', bossId: 'nexus',
    enemyTable: [['shadow_creature', 5], ['void_warrior', 4], ['corrupted_mage', 4], ['dimensional_monster', 3], ['cosmic_horror', 1]],
    desc: 'Where the world ran out. Time pools like water. Something emperor-shaped waits at the bottom.',
    dungeon: { name: 'Nexus Spire', w: 30, h: 22, ox: 10, oy: 19 },
  },
];

// ---------------- FACTIONS ----------------
export const FACTIONS = [
  { id: 'demon_legion', name: 'Demon Legion', color: '#d1452a', icon: '👹', desc: 'Fire-born legions who serve the Inferno and dream of a burning sky.', rivals: ['undead_army', 'dragon_dominion'] },
  { id: 'undead_army', name: 'Undead Army', color: '#b8b48e', icon: '💀', desc: 'The patient dead, bound to the Skeleton King\'s crown and his endless census.', rivals: ['demon_legion', 'beast_clan'] },
  { id: 'dark_kingdom', name: 'Dark Kingdom', color: '#7a5aa8', icon: '⚔️', desc: 'Black banners and blacker deeds. Mercenaries who sold a kingdom to a crown.', rivals: ['beast_clan', 'dragon_dominion'] },
  { id: 'beast_clan', name: 'Beast Clan', color: '#8a6a3a', icon: '🐺', desc: 'Old bloods and older hungers. They do not hate you; they simply are hungry.', rivals: ['dark_kingdom', 'corrupted_nature'] },
  { id: 'corrupted_nature', name: 'Corrupted Nature', color: '#5a8a3a', icon: '🌿', desc: 'Gardens that learned to hunt. The green remembers every axe ever raised.', rivals: ['beast_clan', 'undead_army'] },
  { id: 'void_cult', name: 'Void Cult', color: '#8a5ad0', icon: '🌀', desc: 'Whisperers of the space between. They call it the Nexus and they call it home.', rivals: ['dragon_dominion', 'demon_legion'] },
  { id: 'dragon_dominion', name: 'Dragon Dominion', color: '#c8a020', icon: '🐉', desc: 'Wyrm-kings of the shattered sky, hoarding the last light of the world.', rivals: ['void_cult', 'dark_kingdom'] },
];
