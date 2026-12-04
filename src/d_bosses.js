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
