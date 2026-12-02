// ECLIPSE — Realms of Eternity: content module
// faction quests generated from factions
export const FACTION_QUESTS = FACTIONS.map((f) => ({
  id: 'fq_' + f.id, type: 'faction', faction: f.id, name: `Enemies of the ${f.name}`,
  desc: `The enemies of the ${f.name} will pay in steel. Prove yourself to them.`,
  objectives: [{ type: 'kill', count: 25, faction: f.rivals[0], label: `Slay 25 servants of ${FACTIONS.find((x) => x.id === f.rivals[0]).name}` }],
  rewards: { xp: 400, gold: 320, rep: { [f.id]: 12 }, items: [itemReward(4, 'rare')] },
  requireRep: 20,
}));
QUESTS.push(...FACTION_QUESTS);
const itemReward = (tier, rarity) => ({ item: { tier, rarity } });
export const QUESTS = [
  {
    id: 'main1', type: 'main', name: 'Ashes of the Green Kingdom', auto: true,
    desc: 'Something is wrong in the Dark Forest. The birds have stopped singing and started counting.',
    objectives: [{ type: 'kill', count: 10, biome: 1, label: 'Slay creatures of the Dark Forest' }],
    rewards: { xp: 160, gold: 140, items: [itemReward(2, 'uncommon')] }, next: 'main2',
  },
  {
    id: 'main2', type: 'main', name: "The Skeleton King's Crown",
    desc: 'In the Undead Kingdom a crown still rules a kingdom of the patient dead. Take it.',
    objectives: [{ type: 'boss', bossId: 'skeleton_king', count: 1, label: 'Defeat the Skeleton King' }],
    rewards: { xp: 320, gold: 260, items: [itemReward(3, 'rare')] }, next: 'main3',
  },
  {
    id: 'main3', type: 'main', name: "Inferno's Heart",
    desc: 'The Demon Lands are an open wound. Something inside it has learned to want.',
    objectives: [{ type: 'boss', bossId: 'inferno', count: 1, label: 'Defeat Inferno' }],
    rewards: { xp: 460, gold: 380, items: [itemReward(3, 'epic')] }, next: 'main4',
  },
  {
    id: 'main4', type: 'main', name: "Malachar's Phylactery",
    desc: 'The Frozen Mountains hold an eternal lich in a tomb of his own design. Knock.',
    objectives: [{ type: 'boss', bossId: 'malachar', count: 1, label: 'Defeat Malachar' }],
    rewards: { xp: 620, gold: 500, items: [itemReward(4, 'epic')] }, next: 'main5',
  },
  {
    id: 'main5', type: 'main', name: "The Fallen's Feather",
    desc: 'Azrael fell a long time ago. His temple has been waiting for someone to finish the argument.',
    objectives: [{ type: 'boss', bossId: 'azrael', count: 1, label: 'Defeat Azrael' }],
    rewards: { xp: 800, gold: 640, items: [itemReward(4, 'legendary')] }, next: 'main6',
  },
  {
    id: 'main6', type: 'main', name: 'Wings of Vorthax',
    desc: 'The Sky Islands are the bones of a heaven. The dragon nesting there ate the rest.',
    objectives: [{ type: 'boss', bossId: 'vorthax', count: 1, label: 'Defeat Vorthax' }],
    rewards: { xp: 1000, gold: 800, items: [itemReward(5, 'legendary')] }, next: 'main7',
  },
  {
    id: 'main7', type: 'main', name: 'Nexus Unbound',
    desc: 'At the bottom of the Void Realm the last emperor keeps an empty throne warm.',
    objectives: [{ type: 'boss', bossId: 'nexus', count: 1, label: 'Defeat Nexus' }],
    rewards: { xp: 1400, gold: 1100, items: [itemReward(5, 'mythical')] }, next: 'main8',
  },
  {
    id: 'main8', type: 'main', name: "Eternity's Gate", secret: true,
    desc: 'Five fragments of eternity. One sealed sanctum. The last thing that ever said no to a god.',
    objectives: [
      { type: 'collect', itemId: 'fragment', count: 5, label: 'Gather Fragments of Eternity' },
      { type: 'boss', bossId: 'eternal_guardian', count: 1, label: 'Defeat the Eternal Guardian' },
    ],
    rewards: { xp: 2500, gold: 2000, items: [itemReward(5, 'divine')], unlockImmortal: true },
  },
  {
    id: 'side_forge', type: 'side', name: 'Forge Work', auto: true,
    desc: 'The village smith needs iron and bone. Anything with edges will do.',
    objectives: [{ type: 'collect', itemId: 'iron', count: 8, label: 'Deliver Iron Shards to the Smith' }],
    rewards: { xp: 120, gold: 180, items: [itemReward(2, 'rare')] },
  },
  {
    id: 'side_woods', type: 'side', name: 'The Wood Remembers',
    desc: 'The corrupted green is not evil — it is angry. Thin it out.',
    objectives: [{ type: 'kill', count: 20, faction: 'corrupted_nature', label: 'Slay 20 servants of Corrupted Nature' }],
    rewards: { xp: 260, gold: 220, rep: { corrupted_nature: -8 }, items: [itemReward(3, 'uncommon')] },
  },
  {
    id: 'side_void', type: 'side', name: 'Do Not Read the Runes',
    desc: 'A cult in the Void Realm is writing something on the inside of the sky.',
    objectives: [{ type: 'kill', count: 20, faction: 'void_cult', label: 'Silence 20 Void Cultists' }],
    rewards: { xp: 340, gold: 300, rep: { void_cult: -10 }, items: [itemReward(4, 'rare')] },
  },
];
export const WORLD_EVENTS = [
  { id: 'demon_invasion', name: 'Demon Invasion', desc: 'The Demon Legion is burning the village. Defend it.', color: '#ff6a3a', weight: 14, minTier: 1, duration: 45 },
  { id: 'skeleton_army', name: 'Skeleton Army', desc: 'The dead are marching on the living.', color: '#d8d4c0', weight: 14, minTier: 1, duration: 45 },
  { id: 'dragon_attack', name: 'Dragon Attack', desc: 'Something enormous is circling the village.', color: '#e0b040', weight: 10, minTier: 3, duration: 45 },
  { id: 'bandit_ambush', name: 'Bandit Ambush', desc: 'Dark Kingdom raiders have found you.', color: '#b06a9a', weight: 12, minTier: 1, duration: 30 },
  { id: 'corrupted_outbreak', name: 'Corrupted Outbreak', desc: 'The forest is growing where it should not.', color: '#9be36a', weight: 12, minTier: 2, duration: 40 },
  { id: 'void_portal', name: 'Void Portal', desc: 'A tear in the world. Cultists are coming through.', color: '#c48bff', weight: 8, minTier: 3, duration: 50 },
  { id: 'patrol', name: 'Enemy Patrol', desc: 'A warband is moving through the region.', color: '#e8a03a', weight: 18, minTier: 1, duration: 30 },
  { id: 'night_invasion', name: 'Night Invasion', desc: 'Under the eclipse, the dark feels invited.', color: '#8a8ae0', weight: 6, minTier: 2, duration: 55, nightOnly: true },
];
// colors for shapes
export const ELEMENT_COLORS = {
  fire: '#ff8a3a', ice: '#8fd4ff', lightning: '#e8e85a', nature: '#9be36a', dark: '#c48bff',
  holy: '#ffe9a8', blood: '#e05a5a', void: '#b79bff', necrotic: '#b8b48e', poison: '#9be36a', none: '#e8e4d8',
};
