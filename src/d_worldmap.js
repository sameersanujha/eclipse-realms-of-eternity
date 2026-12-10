// ECLIPSE — Realms of Eternity
// Story world data: the seven Seals, the realms, the twenty-four named locations,
// the chapters, the cast and their dialogue, the inscriptions and the three endings.
//
// Locations are anchored as fractions of an existing region so they sit on the
// terrain that already exists: a location never moves the world, it names it.

// =====================================================================
// THE SEALS
// =====================================================================
export const SEALS = [
  { id: 'seal_green', name: 'Seal of Root and Rain', realm: 'eternal_kingdom', guardian: 'Corrupted Forest Guardian',
    location: 'ancient_shrine', bossId: 'forest_guardian', color: '#7fbf88',
    desc: 'The first Seal, cut from the heartwood of the World Tree before the kingdoms had names.' },
  { id: 'seal_gold', name: 'Seal of Sun and Dust', realm: 'golden_expanse', guardian: 'Solkar the Endless',
    location: 'buried_pyramid', bossId: 'solkar', color: '#e0b050',
    desc: 'A disc of beaten gold that kept the desert honest. It has been lying ever since.' },
  { id: 'seal_bone', name: 'Seal of Bone and Census', realm: 'undead_lands', guardian: 'The Skeleton King',
    location: 'skeleton_keep', bossId: 'skeleton_king', color: '#d8d4c0',
    desc: 'The dead obey it. That is the whole of the law, and the whole of the horror.' },
  { id: 'seal_frost', name: 'Seal of Frost and Silence', realm: 'frostpeak', guardian: 'Glacius',
    location: 'frozen_citadel', bossId: 'glacius', color: '#a8d8ff',
    desc: 'Cold enough to freeze a promise. The mountains have been keeping one ever since.' },
  { id: 'seal_ember', name: 'Seal of Ember and War', realm: 'demon_realm', guardian: 'Azgorath', location: 'inferno_fortress',
    bossId: 'azorath', color: '#ff7a3a',
    desc: 'Forged in a wound. It has never stopped being hot.' },
  { id: 'seal_marsh', name: 'Seal of Rot and Memory', realm: 'cursed_marsh', guardian: 'General Varkon',
    location: 'corrupted_swamp', bossId: 'varkon', color: '#9be36a',
    desc: 'Nothing in the marsh is dead. That is the trouble with it.' },
  { id: 'seal_void', name: 'Seal of the Empty Throne', realm: 'void_realm', guardian: 'Nexus', location: 'nexus_abyss',
    bossId: 'nexus', color: '#c48bff',
    desc: 'The seventh Seal was never a lock. It was a door, and Nexus was told never to open it.' },
];

// =====================================================================
// REALMS — the political map laid over the eight existing biomes
// =====================================================================
export const REALMS = [
  { id: 'eternal_kingdom', name: 'The Eternal Kingdom', biome: 0, seal: 'seal_green', color: '#4f8f3a',
    desc: 'Greenheart and the Eclipse Capital. The last hearths under a sun that no longer sets cleanly.',
    ruler: 'The Regency of Greenheart', danger: 1 },
  { id: 'golden_expanse', name: 'The Golden Expanse', biome: 2, seal: 'seal_gold', color: '#c9a86a',
    desc: 'Sunscorch and the buried temples of a god who fell. Trade roads, bandit crossroads, one honest oasis.',
    ruler: 'The Oasis Concord', danger: 3 },
  { id: 'undead_lands', name: 'The Undead Lands', biome: 5, seal: 'seal_bone', color: '#8a8468',
    desc: 'A kingdom that never adjourned. The census is still being taken, and you are behind on yours.',
    ruler: 'The Skeleton King', danger: 4 },
  { id: 'frostpeak', name: 'The Frostpeak Mountains', biome: 3, seal: 'seal_frost', color: '#a8c8df',
    desc: 'Skyfall, the Frozen Citadel and the dwarven deeps. The cold here keeps its promises.',
    ruler: 'The Frost Assembly (silent)', danger: 4 },
  { id: 'demon_realm', name: 'The Demon Realm', biome: 4, seal: 'seal_ember', color: '#a8402a',
    desc: 'The Demon Wastes and Inferno. A wound in the world that grew opinions.',
    ruler: 'Azgorath, the Ember Tyrant', danger: 5 },
  { id: 'cursed_marsh', name: 'The Cursed Marsh', biome: 1, seal: 'seal_marsh', color: '#5a8a3a',
    desc: 'Drowned forest, a witch with a ledger, and a general who never received his orders to die.',
    ruler: 'None that admits it', danger: 2 },
  { id: 'void_realm', name: 'The Void Realm', biome: 7, seal: 'seal_void', color: '#7a5aa8',
    desc: 'Where the world ran out. The Sunken Temple, the Void Gate, and the Abyss that answers.',
    ruler: 'Nexus, Void Emperor', danger: 6 },
  { id: 'dragons_domain', name: "The Dragon's Domain", biome: 6, seal: null, color: '#e0b040',
    desc: 'The high volcanic roost above the clouds. Vorthax keeps the last unbroken sky.',
    ruler: 'Vorthax, World Eater', danger: 6 },
];

// =====================================================================
// LOCATIONS — 27 named places on the existing terrain
// fx / fy are fractions of the region; ox / oy are tile offsets inside it.
// =====================================================================
export const LOCATIONS = [
  // ---- the five trade towns (built by src/world.js from src/d_towns.js) ----
  {
    id: 'oakhaven', name: 'Oakhaven', realm: 'eternal_kingdom', biome: 0, kind: 'town',
    fx: 0.72, fy: 0.62, desc: 'A market town under the old oaks. Herbs, cloth and quiet money.',
    enemies: [], npcs: ['alchemist', 'tailor', 'bookseller', 'herbalist', 'oak_guard', 'oak_bard'],
    resource: 'Herbs, cloth, books', secret: 'The alchemist buys marsh herbs at twice the price and asks nothing.',
  },
  {
    id: 'mirefall', name: 'Mirefall', realm: 'cursed_marsh', biome: 1, kind: 'town',
    fx: 0.3, fy: 0.66, desc: 'A swamp trading post on stilts. Poison, relics and old debts.',
    enemies: [], npcs: ['curio', 'apothecary', 'ferryman', 'mire_innkeep', 'mire_smith', 'mire_witch'],
    resource: 'Poison, relics, reed rope', secret: 'The ferryman will not cross the water after dark, and will not say why.',
  },
  {
    id: 'sunspire', name: 'Sunspire Bazaar', realm: 'golden_expanse', biome: 2, kind: 'town',
    fx: 0.74, fy: 0.34, desc: 'A desert bazaar of awnings and glass. Everything has two prices.',
    enemies: [], npcs: ['jeweler', 'caravan', 'saltmonger', 'stablehand', 'sun_smith', 'sun_guard'],
    resource: 'Glass, gems, water', secret: 'The caravan master keeps a map of the dunes that is always one dune out of date.',
  },
  {
    id: 'winterhearth', name: 'Winterhearth', realm: 'frostpeak', biome: 3, kind: 'town',
    fx: 0.34, fy: 0.7, desc: 'A hold of stone and fur. The forge never goes out, and neither does the watch.',
    enemies: [], npcs: ['frost_smith', 'furrier', 'hearth_innkeep', 'hearth_healer', 'ice_trader', 'hearth_guard'],
    resource: 'Frostiron, fur, ice', secret: 'The long hearth is fed from a fire that was lit before the hold was built.',
  },
  {
    id: 'cinderhold', name: 'Cinderhold', realm: 'demon_realm', biome: 4, kind: 'town',
    fx: 0.7, fy: 0.66, desc: 'A forge town on the edge of the lava. Weapons, ember glass and hard bargains.',
    enemies: [], npcs: ['cinder_smith', 'glasswright', 'slag_innkeep', 'cinder_healer', 'ember_broker', 'cinder_guard'],
    resource: 'Ember glass, steel, ash', secret: 'The barracks has a door that opens onto a tunnel that is not on any map.',
  },
  {
    id: 'greenheart', name: 'Greenheart Village', realm: 'eternal_kingdom', biome: 0, kind: 'village',
    atVillage: true, fx: 0.3, fy: 0.36,
    desc: 'Nine roofs, one well, and a tree older than the Regency. Everyone here knows your name, which is the point of it.',
    enemies: [], npcs: ['elder_maren', 'lira', 'captain_rooke'], resource: 'Orchard apples, clean water',
    secret: 'A cellar behind the well holds the village\'s old Seal ledger.',
  },
  {
    id: 'eclipse_capital', name: 'Eclipse Capital', realm: 'eternal_kingdom', biome: 0, kind: 'city',
    fx: 0.66, fy: 0.2, desc: 'White towers with a black sun painted on every banner. The Regency rules from a hall nobody has entered in a decade.',
    enemies: ['skeleton', 'dark_assassin'], npcs: ['regent_cass'], resource: 'Seal archives', secret: 'The throne room has no throne.',
  },
  {
    id: 'whispering_woods', name: 'Whispering Woods', realm: 'eternal_kingdom', biome: 1, kind: 'wilds',
    fx: 0.28, fy: 0.35, desc: 'The woods that used to sing. Now they count under their breath and stop when you look at them.',
    enemies: ['corrupted_druid', 'giant_spider', 'evil_treant'], npcs: [], resource: 'Heartwood, sporeglass',
    secret: 'A hollow trunk holds a shrine to Aethron, scratched out but readable.',
  },
  {
    id: 'ancient_shrine', name: 'Ancient Tree Shrine', realm: 'eternal_kingdom', biome: 1, kind: 'shrine',
    fx: 0.55, fy: 0.62, desc: 'A ring of roots holding a stone bowl. The first Seal was cut here, and the cut still shows.',
    enemies: ['corrupted_druid'], npcs: ['seer_yune'], resource: 'Seal water', secret: 'The Mark of Eternity answers here and nowhere else.',
  },
  {
    id: 'bandit_crossroads', name: 'Bandit Crossroads', realm: 'eternal_kingdom', biome: 0, kind: 'camp',
    fx: 0.45, fy: 0.72, desc: 'Four roads and no law. A gallows with a sign that reads PLEASE.',
    enemies: ['evil_soldier', 'dark_assassin'], npcs: ['mags'], resource: 'Contraband, old maps', secret: 'The gallows post is hollow and full of coins.',
  },
  {
    id: 'sunscorch_desert', name: 'Sunscorch Desert', realm: 'golden_expanse', biome: 2, kind: 'wilds',
    fx: 0.3, fy: 0.55, desc: 'Heat with a grudge. The sand keeps the shape of everyone who ever crossed it.',
    enemies: ['evil_soldier', 'shadow_archer'], npcs: [], resource: 'Sunglass, salt', secret: 'A dune shifts every eclipse, uncovering a door.',
  },
  {
    id: 'buried_pyramid', name: 'Buried Pyramid', realm: 'golden_expanse', biome: 2, kind: 'dungeon',
    fx: 0.65, fy: 0.28, desc: 'Only the cap shows. The rest is a promise the sand is still keeping.',
    enemies: ['cursed_knight', 'black_mage'], npcs: [], resource: 'Seal of Sun and Dust', secret: 'The inner chamber counts down from seven.',
  },
  {
    id: 'sunscorch_ruins', name: 'Sunscorch Ruins', realm: 'golden_expanse', biome: 2, kind: 'dungeon',
    fx: 0.16, fy: 0.28, desc: 'A colonnade half-swallowed by a dune. The columns were carved with a warning nobody can read any more.',
    enemies: ['cursed_knight', 'shadow_archer'], npcs: [], resource: 'Sun-glass, old coin',
    secret: 'The sand inside the ruin is colder than the sand outside.',
  },
  {
    id: 'merchant_oasis', name: 'Merchant Oasis', realm: 'golden_expanse', biome: 2, kind: 'town',
    fx: 0.52, fy: 0.7, desc: 'Water, shade, and a price for both. The Concord sells anything twice.',
    enemies: [], npcs: ['sahib_oren'], resource: 'Water, spice, rumours', secret: 'The second well leads down, not up.',
  },
  {
    id: 'frostpeak', name: 'Frostpeak Mountains', realm: 'frostpeak', biome: 3, kind: 'wilds',
    fx: 0.3, fy: 0.5, desc: 'Peaks that hold the sky up badly. The wind here has an accent and it is laughing at you.',
    enemies: ['skeleton', 'death_knight'], npcs: [], resource: 'Frostiron, blue ice', secret: 'A frozen caravan still sits upright in a crevasse.',
  },
  {
    id: 'frozen_citadel', name: 'Frozen Citadel', realm: 'frostpeak', biome: 3, kind: 'dungeon',
    fx: 0.66, fy: 0.26, desc: 'A fortress with its garrison still inside, perfectly preserved, still standing to attention.',
    enemies: ['skeleton_archer', 'ghost'], npcs: [], resource: 'Seal of Frost and Silence', secret: 'Every portrait in the hall has been repainted with the same face.',
  },
  {
    id: 'skyfall_peak', name: 'Skyfall Peak', realm: 'frostpeak', biome: 3, kind: 'landmark',
    fx: 0.5, fy: 0.78, desc: 'Where the first Eclipse fell. The rock is still warm and nobody will say why.',
    enemies: ['ghost'], npcs: ['hermit_dun'], resource: 'Fallen star-metal', secret: 'The crater has seven notches, one still empty.',
  },
  {
    id: 'dwarven_mines', name: 'Dwarven Mines', realm: 'frostpeak', biome: 3, kind: 'dungeon',
    fx: 0.22, fy: 0.74, desc: 'The dwarves dug until they heard something digging back. Then they stopped.'
      , enemies: ['death_knight', 'skeleton'], npcs: ['foreman_brul'], resource: 'Iron, rune-stone', secret: 'Shaft Nine is bricked and the brick is newer than the mine.',
  },
  {
    id: 'undead_kingdom', name: 'Undead Kingdom', realm: 'undead_lands', biome: 5, kind: 'city',
    fx: 0.3, fy: 0.45, desc: 'Clean streets, polite citizens, a tax office open at all hours. Nobody breathes.',
    enemies: ['zombie', 'skeleton'], npcs: ['clerk_vexa'], resource: 'Bone dust, grave-silver', secret: 'The census lists your name with a date you have not reached.',
  },
  {
    id: 'skeleton_keep', name: "Skeleton King's Keep", realm: 'undead_lands', biome: 5, kind: 'dungeon',
    fx: 0.68, fy: 0.24, desc: 'A crown on a chair, and a queue of the dead waiting to be counted.',
    enemies: ['skeleton_archer', 'vampire', 'lich'], npcs: [], resource: 'Seal of Bone and Census', secret: 'The throne is warm.',
  },
  {
    id: 'graveyard', name: 'Haunted Graveyard', realm: 'undead_lands', biome: 5, kind: 'wilds',
    fx: 0.46, fy: 0.74, desc: 'Row on row of headstones with the same date. Someone was optimistic.',
    enemies: ['ghost', 'zombie'], npcs: ['widow_sera'], resource: 'Grave-flowers', secret: 'One grave is dug from the inside.',
  },
  {
    id: 'demon_wastes', name: 'Demon Wastes', realm: 'demon_realm', biome: 4, kind: 'wilds',
    fx: 0.3, fy: 0.55, desc: 'Ash to the horizon and a sky the colour of a decision you regret.',
    enemies: ['hellhound', 'demon_warrior'], npcs: [], resource: 'Emberglass, ash-steel', secret: 'A legion standard planted where no battle happened.',
  },
  {
    id: 'inferno_fortress', name: 'Inferno Fortress', realm: 'demon_realm', biome: 4, kind: 'dungeon',
    fx: 0.68, fy: 0.25, desc: 'Black basalt built around a fire that has never needed fuel.',
    enemies: ['demon_knight', 'fire_mage'], npcs: [], resource: 'Seal of Ember and War', secret: 'The forge burns cold when nobody is watching.',
  },
  {
    id: 'lava_caves', name: 'Lava Caves', realm: 'demon_realm', biome: 4, kind: 'dungeon',
    fx: 0.5, fy: 0.76, desc: 'Tunnels that light themselves. The walls pulse like something asleep and annoyed.',
    enemies: ['hellhound', 'succubus'], npcs: ['smith_kara'], resource: 'Molten core, cinder iron', secret: 'A door of cooled lava has a keyhole.',
  },
  {
    id: 'corrupted_swamp', name: 'Corrupted Swamp', realm: 'cursed_marsh', biome: 1, kind: 'wilds',
    fx: 0.72, fy: 0.7, desc: 'Water that remembers being a forest. It is still trying to be one, badly.',
    enemies: ['poisonous_plant', 'poison_insect'], npcs: [], resource: 'Marsh-rot, witchglass', secret: 'A sunken bell tolls when the eclipse turns.',
  },
  {
    id: 'sunken_ruins', name: 'Sunken Ruins', realm: 'cursed_marsh', biome: 1, kind: 'dungeon',
    fx: 0.66, fy: 0.34, desc: 'A drowned chapel with its bell still hanging above the waterline. It rings on its own.',
    enemies: ['poisonous_plant', 'giant_spider'], npcs: [], resource: 'Marsh-rot, drowned silver',
    secret: 'The bell has no clapper, and yet the marsh hears it.',
  },
  {
    id: 'witch_hut', name: "Witch's Hut", realm: 'cursed_marsh', biome: 1, kind: 'landmark',
    fx: 0.4, fy: 0.78, desc: 'A hut on four legs, and a witch who will absolutely tell you what you owe her.',
    enemies: [], npcs: ['witch_oswyn'], resource: 'Hexes, honest bargains', secret: 'The hut has a fifth leg it uses only at night.',
  },
  {
    id: 'dragons_roost', name: "Dragon's Roost", realm: 'dragons_domain', biome: 6, kind: 'dungeon',
    fx: 0.5, fy: 0.3, desc: 'A nest built from the ribs of a heaven. The air up here tastes like the inside of an oven.',
    enemies: ['wyvern', 'young_dragon', 'dragon_knight'], npcs: ['dragonknight_ves'], resource: 'Dragonbone, sky-ore',
    secret: 'Vorthax keeps a hoard with one empty pedestal at the front.',
  },
  {
    id: 'dragon_temple', name: 'Dragon Temple', realm: 'dragons_domain', biome: 6, kind: 'landmark',
    fx: 0.74, fy: 0.5, desc: 'A shrine to the sky, kept by dragonknights who no longer kneel. Offerings are still warm.',
    enemies: ['dragon_knight', 'wyvern'], npcs: ['dragonknight_ves'], resource: 'Sky-ore, dragonbone dust',
    secret: 'The temple has a door sized for a human and a gate sized for something much older.',
  },
  {
    id: 'sunken_temple', name: 'Sunken Temple', realm: 'void_realm', biome: 7, kind: 'dungeon',
    fx: 0.35, fy: 0.35, desc: 'A temple built before the world had a floor. It is still holding its breath.',
    enemies: ['shadow_creature', 'corrupted_mage'], npcs: ['priest_null'], resource: 'Void salts', secret: 'The murals show Nexus and Aethron as friends.',
  },
  {
    id: 'void_gate', name: 'Void Gate', realm: 'void_realm', biome: 7, kind: 'landmark',
    fx: 0.62, fy: 0.62, desc: 'A standing door with nothing behind it, and a queue of people who walked through anyway.',
    enemies: ['void_warrior', 'dimensional_monster'], npcs: [], resource: 'Gate shards', secret: 'The Gate is the seventh Seal, worn thin.',
  },
  {
    id: 'nexus_abyss', name: 'Nexus Abyss', realm: 'void_realm', biome: 7, kind: 'dungeon',
    fx: 0.5, fy: 0.78, desc: 'The bottom of the world, where an emperor keeps an empty throne warm and waits for you to be late.',
    enemies: ['cosmic_horror', 'void_warrior'], npcs: [], resource: 'Seal of the Empty Throne', secret: 'There is a second throne, smaller, and it fits you.',
  },
];

export const LOCATION_BY_ID = Object.fromEntries(LOCATIONS.map((l) => [l.id, l]));
