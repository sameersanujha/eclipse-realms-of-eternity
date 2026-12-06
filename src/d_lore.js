// ECLIPSE — Realms of Eternity
// Story world data: the seven Seals, the realms, the twenty-four named locations,
// the chapters, the cast and their dialogue, the inscriptions and the three endings.
//
// Locations are anchored as fractions of an existing region so they sit on the
// terrain that already exists: a location never moves the world, it names it.

import { SEALS } from './d_worldmap.js';

// =====================================================================
// CHAPTERS
// =====================================================================
export const CHAPTERS = [
  { id: 'prologue', index: 0, title: 'PROLOGUE', name: 'The Mark of Eternity', quests: ['st_p1', 'st_p2', 'st_p3', 'st_p4', 'st_p5'],
    desc: 'Greenheart wakes under the returning Eclipse. The Mark chooses you, and the forest answers.' },
  { id: 'ch1', index: 1, title: 'CHAPTER I', name: 'The Shattered Kingdom', quests: ['st_c1_1', 'st_c1_2', 'st_c1_3', 'st_c1_4', 'st_c1_5'],
    desc: 'The Regency is not what it claims. The first Seal is broken and the capital has been buying silence with grain.' },
  { id: 'ch2', index: 2, title: 'CHAPTER II', name: 'Sands of the Forgotten', quests: ['st_c2_1', 'st_c2_2', 'st_c2_3', 'st_c2_4', 'st_c2_5'],
    desc: 'The Golden Expanse remembers a god who fell and a Seal that kept the sun honest.' },
  { id: 'ch3', index: 3, title: 'CHAPTER III', name: 'The Kingdom of the Dead', quests: ['st_c3_1', 'st_c3_2', 'st_c3_3', 'st_c3_4', 'st_c3_5'],
    desc: 'The census is real, the crown is real, and your name is on a list you never signed.' },
  { id: 'ch4', index: 4, title: 'CHAPTER IV', name: 'The Frozen Prophecy', quests: ['st_c4_1', 'st_c4_2', 'st_c4_3', 'st_c4_4', 'st_c4_5'],
    desc: 'Skyfall Peak keeps a prophecy in ice. Glacius has been guarding it, and lying about it.' },
  { id: 'ch5', index: 5, title: 'CHAPTER V', name: 'The Infernal War', quests: ['st_c5_1', 'st_c5_2', 'st_c5_3', 'st_c5_4', 'st_c5_5'],
    desc: 'Azgorath was never corrupted. He was hired. The Demon Realm is a battlefield with a payroll.' },
  { id: 'ch6', index: 6, title: 'CHAPTER VI', name: 'The Last Guardian', quests: ['st_c6_1', 'st_c6_2', 'st_c6_3', 'st_c6_4', 'st_c6_5'],
    desc: 'Aethron is alive, or something is wearing him. The Mark was never a gift; it was a summons.' },
  { id: 'final', index: 7, title: 'FINAL CHAPTER', name: 'The Eternal Eclipse', quests: ['st_f1', 'st_f2'],
    desc: 'Seven Seals, one empty throne, and a choice the Guardians died refusing to make.' },
];

// =====================================================================
// THE SEVEN GUARDIAN TRIALS — prerequisite for the Immortal
// =====================================================================
export const SEAL_TRIALS = SEALS.map((s, i) => ({
  id: `trial_${i + 1}`, seal: s.id, name: `Trial of ${['Root', 'Sun', 'Bone', 'Silence', 'Ember', 'Rot', 'Absence'][i]}`,
  guardian: s.guardian, bossId: s.bossId, location: s.location,
  desc: `Restore ${s.name} to its keep and the Guardian of the trial must name you worthy.`,
}));

// =====================================================================
// ENDINGS
// =====================================================================
export const ENDINGS = [
  {
    id: 'restore', name: 'The Restored Dawn', color: '#f0d488',
    requirement: 'Seven Seals restored, Aethron spared',
    desc: 'The Seals are set back into the world and the sun returns. The Eclipse ends. The Guardians take up their vigil again, and you are asked, gently, to leave the throne room and never return.',
    epilogue: 'Greenheart names a road after you. The woods sing, badly at first, and then all at once.',
  },
  {
    id: 'sever', name: 'The Severed Sky', color: '#c48bff',
    requirement: 'Seven Seals destroyed, Nexus\'s argument accepted',
    desc: 'You break the last Seal yourself and the sky opens for good. No more cages, no more Guardians, no more promises kept by force. The world is free, unlit, and entirely yours to survive.',
    epilogue: 'The eclipse becomes the weather. Children are born who do not believe the sun was ever real, and they are right.',
  },
  {
    id: 'become', name: 'The Eternal Eclipse', color: '#7a5aa5',
    requirement: 'Seven Seals gathered, the Empty Throne claimed',
    desc: 'You take the empty throne and the Mark finishes what Nexus started. You are the last Guardian and the only law. The world ends the way it began: quietly, and with someone in charge who meant well.',
    epilogue: 'Somewhere in the dark, a village elder tells a child that the sun is late. The child asks who is keeping it.',
  },
];

// =====================================================================
// CLASS FLAVOUR — class-specific dialogue hooks and story passives
// =====================================================================
export const CLASS_STORY = {
  mage: { title: 'The Eighth Circle', line: 'Your magic recognises the Seal before your eyes do. It has been here before, in another life, wearing your name.', passive: 'Seal-sight: +8% spell damage' },
  druid: { title: 'Root and Rain', line: 'The woods do not fear you. That is not the same as trusting you.', passive: 'Deep roots: regeneration while out of combat' },
  soldier: { title: 'Orders Unreceived', line: 'You have held a line before. The Citadel has held one for eleven years. It will want to talk.', passive: '+10% block and armour' },
  skeleton: { title: 'The Census', line: 'The dead look at you and cannot decide whether to file you under citizen or error.', passive: 'Skeletal resilience: immune to bleed' },
  necromancer: { title: 'A Quiet Ledger', line: 'Your servants are unusually polite near the Shrine. Something there outranks you.', passive: '+1 summon, +15% minion health' },
  demon: { title: 'A Debt in Embers', line: 'The Legion salutes you before it remembers to attack. That is going to be useful and awful.', passive: 'Ember blood: fire damage heals you' },
  spearman: { title: 'Reach and Reason', line: 'Every Guardian kept the world at arm\'s length. You understand the instinct.', passive: '+1m melee reach' },
  archer: { title: 'The Counting Woods', line: 'You have counted things your whole life. The spiders are amateurs.', passive: '+12% critical range damage' },
  healer: { title: 'The Promise of the Dawn', line: 'You have kept people alive who had no business being alive. The Shrine notices.', passive: '+20% healing, revive once per run' },
  assassin: { title: 'A Knife for a Door', line: 'Nexus opened a door. You have spent your life learning to close them quietly.', passive: 'Backstabs deal +30%' },
  immortal: { title: 'The Last Guardian', line: 'You are what the Mark becomes when it stops being polite.', passive: 'Resurrection, +25% all damage' },
};
