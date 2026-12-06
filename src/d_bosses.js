// ECLIPSE — Realms of Eternity: content module (split for reliable publishing)
// ---------------- BOSSES ----------------
export const BOSSES = [
  {
    id: 'skeleton_king', name: 'SKELETON KING', epithet: 'Crown of the Patient Dead', faction: 'undead_army',
    biome: 5, hp: 1100, atk: 34, def: 18, speed: 62, size: 2.1, color: '#d8d4c0',
    palette: ['#cfc9a8', '#8a2a2a', '#3a3a30'],
    desc: 'He was a king before the census, and he has been counting since.',
    phases: [
      { name: 'I — The Court', abilities: ['slam', 'volley'] },
      { name: 'II — The Census', abilities: ['slam', 'summon', 'volley'] },
      { name: 'III — Crowned', abilities: ['slam', 'summon', 'rain', 'volley'] },
    ],
  },
  {
    id: 'inferno', name: 'INFERNO', epithet: 'Demon Overlord', faction: 'demon_legion',
    biome: 4, hp: 1500, atk: 42, def: 24, speed: 72, size: 2.3, color: '#ff6a3a',
    palette: ['#8a2a1a', '#ff6a3a', '#f0b060'],
    desc: 'A wound that grew a will. It wants the sky back.',
    phases: [
      { name: 'I — Embers', abilities: ['slam', 'volley'] },
      { name: 'II — Wildfire', abilities: ['charge', 'rain', 'volley'] },
      { name: 'III — Overlord', abilities: ['rain', 'summon', 'slam', 'beam'] },
    ],
  },
  {
    id: 'malachar', name: 'MALACHAR', epithet: 'The Eternal Lich', faction: 'undead_army',
    biome: 3, hp: 1900, atk: 46, def: 30, speed: 58, size: 2.2, color: '#8fd4ff',
    palette: ['#2a3a52', '#8fd4ff', '#cff0ff'],
    desc: 'He made the tomb first, then the winter, then the hunger.',
    phases: [
      { name: 'I — Frozen Court', abilities: ['volley', 'freeze'] },
      { name: 'II — Necrotic Bloom', abilities: ['summon', 'beam', 'freeze'] },
      { name: 'III — Eternal', abilities: ['rain', 'summon', 'beam', 'freeze'] },
    ],
  },
  {
    id: 'azrael', name: 'AZRAEL', epithet: 'The Fallen God', faction: 'dark_kingdom',
    biome: 2, hp: 2300, atk: 54, def: 36, speed: 80, size: 2.4, color: '#f0d488',
    palette: ['#c8a020', '#3a3040', '#fff0c0'],
    desc: 'A god who fell and decided gravity was a betrayal.',
    phases: [
      { name: 'I — Broken Halo', abilities: ['slam', 'volley'] },
      { name: 'II — Dark Wings', abilities: ['charge', 'rain', 'beam'] },
      { name: 'III — Divine Wrath', abilities: ['beam', 'rain', 'summon', 'freeze'] },
    ],
  },
  {
    id: 'vorthax', name: 'VORTHAX', epithet: 'World Eater Dragon', faction: 'dragon_dominion',
    biome: 6, hp: 2800, atk: 62, def: 42, speed: 88, size: 2.6, color: '#e0b040',
    palette: ['#5a2a1a', '#e0b040', '#ffe0a0'],
    desc: 'It has eaten nine skies and is still hungry for yours.',
    phases: [
      { name: 'I — Wyrm', abilities: ['slam', 'volley'] },
      { name: 'II — Wings of Ruin', abilities: ['charge', 'rain', 'volley'] },
      { name: 'III — World Eater', abilities: ['rain', 'beam', 'summon', 'slam'] },
    ],
  },
  {
    id: 'nexus', name: 'NEXUS', epithet: 'Void Emperor', faction: 'void_cult',
    biome: 7, hp: 3600, atk: 74, def: 50, speed: 74, size: 2.7, color: '#c48bff',
    palette: ['#241a38', '#c48bff', '#f0e0ff'],
    desc: 'The last emperor of a place that never existed. He is very patient and very tired.',
    phases: [
      { name: 'I — Empty Throne', abilities: ['volley', 'freeze'] },
      { name: 'II — Dimensional Collapse', abilities: ['beam', 'summon', 'rain'] },
      { name: 'III — Nexus', abilities: ['rain', 'beam', 'freeze', 'summon', 'charge'] },
    ],
  },
  {
    id: 'forest_guardian', name: 'THE CORRUPTED FOREST GUARDIAN', epithet: 'Keeper of the First Seal', faction: 'corrupted_nature',
    biome: 1, hp: 760, atk: 19, def: 9, speed: 62, size: 1.9, color: '#7fbf6a',
    palette: ['#3a5a2a', '#9be36a', '#c8f0a0'],
    desc: 'It was the guardian of the Seal of Root and Rain. A year of eating the woods has made it agree with the woods.',
    phases: [
      { name: 'I — Rootbound', abilities: ['slam', 'volley'] },
      { name: 'II — The Woods Answer', abilities: ['slam', 'summon', 'volley'] },
      { name: 'III — Rain of Thorns', abilities: ['rain', 'summon', 'slam'] },
    ],
  },
  {
    id: 'varkon', name: 'GENERAL VARKON', epithet: 'The Order Never Received', faction: 'undead_army',
    biome: 1, hp: 980, atk: 24, def: 13, speed: 54, size: 2.0, color: '#7f9a6a',
    palette: ['#2a3a2a', '#8a9a7a', '#c0d0b0'],
    desc: 'He was told to die and refused on a technicality. The marsh has been honouring the technicality ever since.',
    phases: [
      { name: 'I — Drowned Ranks', abilities: ['slam', 'summon'] },
      { name: 'II — No Such Order', abilities: ['charge', 'volley', 'summon'] },
      { name: 'III — The General Himself', abilities: ['beam', 'slam', 'charge', 'summon'] },
    ],
  },
  {
    id: 'solkar', name: 'SOLKAR THE ENDLESS', epithet: 'Keeper of the Golden Seal', faction: 'dark_kingdom',
    biome: 2, hp: 1250, atk: 28, def: 16, speed: 58, size: 2.0, color: '#e0b050',
    palette: ['#8a6a20', '#e0b050', '#fff0b0'],
    desc: 'He made a crown that outlives kingdoms and has been negotiating the terms of his own surrender for nine hundred years.',
    phases: [
      { name: 'I — The Ledger', abilities: ['volley', 'slam'] },
      { name: 'II — Golden Interest', abilities: ['beam', 'summon', 'volley'] },
      { name: 'III — The Balance', abilities: ['rain', 'beam', 'summon', 'slam'] },
    ],
  },
  {
    id: 'glacius', name: 'GLACIUS', epithet: 'The Frozen Lie', faction: 'undead_army',
    biome: 3, hp: 1450, atk: 32, def: 20, speed: 56, size: 2.1, color: '#a8d8ff',
    palette: ['#2a4a6a', '#a8d8ff', '#e8f8ff'],
    desc: 'He was asked to keep a prophecy safe and lied about where he put it. He has been guarding the lie ever since.',
    phases: [
      { name: 'I — White Silence', abilities: ['freeze', 'volley'] },
      { name: 'II — The Garrison', abilities: ['summon', 'freeze', 'slam'] },
      { name: 'III — The Lie Breaks', abilities: ['rain', 'beam', 'freeze', 'summon'] },
    ],
  },
  {
    id: 'azorath', name: 'AZGORATH', epithet: 'The Ember Tyrant', faction: 'demon_legion',
    biome: 4, hp: 1650, atk: 38, def: 22, speed: 68, size: 2.2, color: '#ff7a3a',
    palette: ['#5a1a10', '#ff7a3a', '#ffd0a0'],
    desc: 'He was never corrupted. He was hired, and the payment is marked deferred, and he has never once asked what it buys.',
    phases: [
      { name: 'I — Contract I', abilities: ['slam', 'volley'] },
      { name: 'II — Contract II', abilities: ['charge', 'rain', 'summon'] },
      { name: 'III — Payment Deferred', abilities: ['rain', 'beam', 'summon', 'slam', 'charge'] },
    ],
  },
  {
    id: 'eternal_guardian', name: 'THE ETERNAL GUARDIAN', epithet: 'Keeper of the Throne', faction: 'void_cult',
    biome: 7, hp: 6000, atk: 96, def: 66, speed: 84, size: 3.0, color: '#ffe9a8', hidden: true,
    palette: ['#f0e0a8', '#4a3a20', '#fff8e0'],
    desc: 'The last thing that ever said no to a god.',
    phases: [
      { name: 'I — Vigil', abilities: ['slam', 'volley', 'freeze'] },
      { name: 'II — Judgment', abilities: ['beam', 'rain', 'charge'] },
      { name: 'III — Eternity', abilities: ['rain', 'beam', 'summon', 'freeze', 'charge', 'slam'] },
    ],
  },
];
