// ECLIPSE — Realms of Eternity: the five trade towns.
//
// One town per realm. All coordinates are tile offsets inside the town
// footprint, so the world builder can drop a town anywhere it finds room.
// Each town has shops, NPCs and building plots the player can buy.

export const TOWNS = [
  {
    id: 'oakhaven',
    name: 'Oakhaven',
    region: 0,
    w: 22,
    h: 18,
    desc: 'A market town under the old oaks. Herbs, cloth and quiet money.',
    buildings: [
      { name: 'The Green Flask (Alchemist)', x: 1, y: 1, w: 5, h: 4, door: 's' },
      { name: 'Thread & Thimble (Tailor)', x: 12, y: 1, w: 5, h: 4, door: 's' },
      { name: 'The Quiet Page (Bookshop)', x: 1, y: 13, w: 5, h: 4, door: 'n' },
      { name: 'Oakhaven Hall', x: 12, y: 13, w: 5, h: 4, door: 'n' },
    ],
    plots: [
      { id: 'oakhaven_plot_a', name: 'Oakhaven Plot — North', x: 1, y: 6, w: 4, h: 3, price: 250 },
      { id: 'oakhaven_plot_b', name: 'Oakhaven Plot — East', x: 17, y: 6, w: 4, h: 3, price: 320 },
    ],
    npcs: [
      { id: 'alchemist', name: 'Wren Ashby', role: 'Alchemist', emoji: '⚗', x: 3.5, y: 9.5, shop: 'alchemist' },
      { id: 'tailor', name: 'Sable Reed', role: 'Tailor', emoji: '🧵', x: 14.5, y: 9.5, shop: 'tailor' },
      { id: 'bookseller', name: 'Ivo Quill', role: 'Bookseller', emoji: '📚', x: 3.5, y: 12.5, shop: 'bookshop' },
      { id: 'herbalist', name: 'Nia Fen', role: 'Herbalist', emoji: '🌿', x: 8.5, y: 12.5, shop: 'provisions' },
      { id: 'oak_guard', name: 'Watchman Dorn', role: 'Town Watch', emoji: '🛡', x: 10.5, y: 5.5, dialog: 'guard' },
      { id: 'oak_bard', name: 'Lark of the Green', role: 'Bard', emoji: '🎻', x: 18.5, y: 12.5, dialog: 'bard' },
    ],
  },
  {
    id: 'mirefall',
    name: 'Mirefall',
    region: 1,
    w: 22,
    h: 18,
    desc: 'A swamp trading post on stilts. Poison, relics and old debts.',
    buildings: [
      { name: 'The Crooked Curio (Curios)', x: 1, y: 1, w: 5, h: 4, door: 's' },
      { name: 'Fen Apothecary', x: 12, y: 1, w: 5, h: 4, door: 's' },
      { name: 'Mirefall Docks', x: 1, y: 13, w: 5, h: 4, door: 'n' },
      { name: 'The Drowned Bell (Inn)', x: 12, y: 13, w: 5, h: 4, door: 'n' },
    ],
    plots: [
      { id: 'mirefall_plot_a', name: 'Mirefall Plot — Stilt Lot', x: 1, y: 6, w: 4, h: 3, price: 300 },
      { id: 'mirefall_plot_b', name: 'Mirefall Plot — Reed Bank', x: 17, y: 6, w: 4, h: 3, price: 380 },
    ],
    npcs: [
      { id: 'curio', name: 'Madge Crowe', role: 'Curio Dealer', emoji: '🕯', x: 3.5, y: 9.5, shop: 'curio' },
      { id: 'apothecary', name: 'Pell of the Fen', role: 'Apothecary', emoji: '⚗', x: 14.5, y: 9.5, shop: 'alchemist' },
      { id: 'ferryman', name: 'Old Rook', role: 'Ferryman', emoji: '🛶', x: 3.5, y: 12.5, dialog: 'ferry' },
      { id: 'mire_innkeep', name: 'Hessa Vane', role: 'Innkeeper', emoji: '🍺', x: 14.5, y: 12.5, dialog: 'inn' },
      { id: 'mire_smith', name: 'Grit', role: 'Bog Smith', emoji: '🔨', x: 8.5, y: 12.5, shop: 'armory' },
      { id: 'mire_witch', name: 'The Reed Witch', role: 'Witch', emoji: '🧙', x: 18.5, y: 12.5, dialog: 'witch' },
    ],
  },
  {
    id: 'sunspire',
    name: 'Sunspire Bazaar',
    region: 2,
    w: 22,
    h: 18,
    desc: 'A desert bazaar of awnings and glass. Everything has two prices.',
    buildings: [
      { name: 'Glass & Gold (Jeweler)', x: 1, y: 1, w: 5, h: 4, door: 's' },
      { name: 'Caravan House', x: 12, y: 1, w: 5, h: 4, door: 's' },
      { name: 'The Salt Market', x: 1, y: 13, w: 5, h: 4, door: 'n' },
      { name: 'Sunspire Stables', x: 12, y: 13, w: 5, h: 4, door: 'n' },
    ],
    plots: [
      { id: 'sunspire_plot_a', name: 'Bazaar Plot — Shade Side', x: 1, y: 6, w: 4, h: 3, price: 420 },
      { id: 'sunspire_plot_b', name: 'Bazaar Plot — Well Side', x: 17, y: 6, w: 4, h: 3, price: 500 },
    ],
    npcs: [
      { id: 'jeweler', name: 'Sahib Oren', role: 'Jeweler', emoji: '💎', x: 3.5, y: 9.5, shop: 'jeweler' },
      { id: 'caravan', name: 'Yara of the Road', role: 'Caravan Master', emoji: '🐪', x: 14.5, y: 9.5, shop: 'curio' },
      { id: 'saltmonger', name: 'Besh', role: 'Salt Monger', emoji: '🧂', x: 3.5, y: 12.5, shop: 'provisions' },
      { id: 'stablehand', name: 'Kito', role: 'Stablehand', emoji: '🐎', x: 14.5, y: 12.5, shop: 'stable' },
      { id: 'sun_smith', name: 'Azra the Fletcher', role: 'Fletcher', emoji: '🏹', x: 8.5, y: 12.5, shop: 'fletcher' },
      { id: 'sun_guard', name: 'Watch Captain Ilyas', role: 'Town Watch', emoji: '🛡', x: 10.5, y: 5.5, dialog: 'guard' },
    ],
  },
  {
    id: 'winterhearth',
    name: 'Winterhearth',
    region: 3,
    w: 22,
    h: 18,
    desc: 'A hold of stone and fur. The forge never goes out, and neither does the watch.',
    buildings: [
      { name: 'Frostforge Armory', x: 1, y: 1, w: 5, h: 4, door: 's' },
      { name: 'The Fur & Flask', x: 12, y: 1, w: 5, h: 4, door: 's' },
      { name: 'Winterhearth Hall', x: 1, y: 13, w: 5, h: 4, door: 'n' },
      { name: 'The Long Hearth (Inn)', x: 12, y: 13, w: 5, h: 4, door: 'n' },
    ],
    plots: [
      { id: 'winterhearth_plot_a', name: 'Hearth Plot — Wall Side', x: 1, y: 6, w: 4, h: 3, price: 360 },
      { id: 'winterhearth_plot_b', name: 'Hearth Plot — Forge Side', x: 17, y: 6, w: 4, h: 3, price: 440 },
    ],
    npcs: [
      { id: 'frost_smith', name: 'Hagen Coal', role: 'Armorer', emoji: '🛡', x: 3.5, y: 9.5, shop: 'armory' },
      { id: 'furrier', name: 'Sigrid Vell', role: 'Furrier', emoji: '🧥', x: 14.5, y: 9.5, shop: 'tailor' },
      { id: 'hearth_innkeep', name: 'Bryn', role: 'Innkeeper', emoji: '🍺', x: 14.5, y: 12.5, dialog: 'inn' },
      { id: 'hearth_healer', name: 'Sister Halda', role: 'Healer', emoji: '👩‍⚕️', x: 3.5, y: 12.5, dialog: 'healer' },
      { id: 'ice_trader', name: 'Torv', role: 'Ice Trader', emoji: '❄', x: 8.5, y: 12.5, shop: 'curio' },
      { id: 'hearth_guard', name: 'Watchman Eir', role: 'Town Watch', emoji: '🛡', x: 10.5, y: 5.5, dialog: 'guard' },
    ],
  },
  {
    id: 'cinderhold',
    name: 'Cinderhold',
    region: 4,
    w: 22,
    h: 18,
    desc: 'A forge town on the edge of the lava. Weapons, ember glass and hard bargains.',
    buildings: [
      { name: 'The Molten Anvil (Weapons)', x: 1, y: 1, w: 5, h: 4, door: 's' },
      { name: 'Ember Glass Works', x: 12, y: 1, w: 5, h: 4, door: 's' },
      { name: 'Cinderhold Barracks', x: 1, y: 13, w: 5, h: 4, door: 'n' },
      { name: 'The Slag Tap (Inn)', x: 12, y: 13, w: 5, h: 4, door: 'n' },
    ],
    plots: [
      { id: 'cinderhold_plot_a', name: 'Cinder Plot — Anvil Row', x: 1, y: 6, w: 4, h: 3, price: 480 },
      { id: 'cinderhold_plot_b', name: 'Cinder Plot — Ash Terrace', x: 17, y: 6, w: 4, h: 3, price: 560 },
    ],
    npcs: [
      { id: 'cinder_smith', name: 'Rhoda Slag', role: 'Weaponsmith', emoji: '⚒', x: 3.5, y: 9.5, shop: 'smith' },
      { id: 'glasswright', name: 'Emberwright Sol', role: 'Glasswright', emoji: '🔥', x: 14.5, y: 9.5, shop: 'curio' },
      { id: 'slag_innkeep', name: 'Gorm', role: 'Innkeeper', emoji: '🍺', x: 14.5, y: 12.5, dialog: 'inn' },
      { id: 'cinder_healer', name: 'Mender Ash', role: 'Mender', emoji: '👩‍⚕️', x: 3.5, y: 12.5, dialog: 'healer' },
      { id: 'ember_broker', name: 'Vex the Broker', role: 'Ember Broker', emoji: '💠', x: 8.5, y: 12.5, shop: 'jeweler' },
      { id: 'cinder_guard', name: 'Watchman Kade', role: 'Town Watch', emoji: '🛡', x: 10.5, y: 5.5, dialog: 'guard' },
    ],
  },
];

export const TOWN_BY_ID = Object.fromEntries(TOWNS.map((t) => [t.id, t]));
