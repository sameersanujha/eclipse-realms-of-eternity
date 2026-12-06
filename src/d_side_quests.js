// ECLIPSE — Realms of Eternity
// The mission spine: 37 main missions across the prologue and seven chapters,
// plus ten side quests for each of the seven realms.
//
// Objective types understood by the story layer:
//   kill  {biome, count}      kill  {faction, count}     boss {bossId}
//   collect {itemId, count}   visit {location}           talk {npc}
//   seal  {sealId}            choice {choiceId}
// The first four are also handled by the existing quest runtime in game.js,
// which is why story quests can simply join the QUESTS table.

const K = (biome, count, label, extra = {}) => ({ type: 'kill', biome, count, label, ...extra });
const KF = (faction, count, label) => ({ type: 'kill', faction, count, label });
const B = (bossId, label) => ({ type: 'boss', bossId, count: 1, label });
const V = (location, label) => ({ type: 'visit', location, count: 1, label });
const T = (npc, label) => ({ type: 'talk', npc, count: 1, label });
const C = (itemId, count, label) => ({ type: 'collect', itemId, count, label });
const S = (sealId, label) => ({ type: 'seal', sealId, count: 1, label });
const CH = (choiceId, label) => ({ type: 'choice', choiceId, count: 1, label });

const itemReward = (tier, rarity) => ({ item: { tier, rarity } });

// =====================================================================
// SIDE QUESTS — ten per realm, kept in the world's own lore
// =====================================================================
const sq = (id, realm, kind, name, desc, location, objectives, rewards, giver = null) => ({
  id, type: 'side', realm, kind, name, desc, location, giver, objectives, rewards,
});

export const SIDE_QUESTS = [
  // ---------- ETERNAL KINGDOM ----------
  sq('sq_ek_1', 'eternal_kingdom', 'rescue', 'The Orchard Children', 'Three children followed a light into the woods and the light followed them back.', 'whispering_woods',
    [K(1, 10, 'Clear the woods around the orchard')], { xp: 180, gold: 150, rep: { corrupted_nature: -5 } }, 'lira'),
  sq('sq_ek_2', 'eternal_kingdom', 'treasure', 'The Well Cellar', 'Greenheart\'s old Seal ledger was moved to a cellar behind the well and then, sensibly, forgotten.', 'greenheart',
    [V('greenheart', 'Find the old cellar')], { xp: 120, gold: 200 }, 'elder_maren'),
  sq('sq_ek_3', 'eternal_kingdom', 'hunt', 'Wolves at the Line', 'The watch cannot hold the north fence and the wolves have noticed.', 'greenheart',
    [K(0, 12, 'Cull the wolves at the fence')], { xp: 200, gold: 160, rep: { beast_clan: -6 } }, 'captain_rooke'),
  sq('sq_ek_4', 'eternal_kingdom', 'puzzle', 'The Shrine Rotation', 'The shrine\'s root-ring turns only if walked in the order the roots were cut.', 'ancient_shrine',
    [V('ancient_shrine', 'Study the root-ring')], { xp: 240, gold: 180, items: [itemReward(2, 'rare')] }, 'seer_yune'),
  sq('sq_ek_5', 'eternal_kingdom', 'escort', 'Grain to the Crossroads', 'The Concord will pay for grain delivered through a road the Regency has made dangerous.', 'bandit_crossroads',
    [V('bandit_crossroads', 'Escort the grain cart')], { xp: 220, gold: 260, rep: { dark_kingdom: -4 } }, 'mags'),
  sq('sq_ek_6', 'eternal_kingdom', 'investigate', 'Who Paid the Watch', 'Half the village watch has been paid twice and nobody will say by whom.', 'greenheart',
    [T('captain_rooke', 'Ask Rooke about the silver')], { xp: 260, gold: 190 }, 'captain_rooke'),
  sq('sq_ek_7', 'eternal_kingdom', 'dungeon', 'The Old Barrow', 'A barrow under the orchard has been breathing. It should not be breathing.', 'greenheart',
    [K(0, 16, 'Clear the Old Barrow')], { xp: 300, gold: 240, items: [itemReward(3, 'uncommon')] }),
  sq('sq_ek_8', 'eternal_kingdom', 'craft', 'A Gate for the Fence', 'Bran Ember can forge a proper gate if someone brings him honest iron.', 'greenheart',
    [C('iron', 10, 'Deliver iron to the smith')], { xp: 180, gold: 220 }, 'elder_maren'),
  sq('sq_ek_9', 'eternal_kingdom', 'class', 'The Marked Hand', 'The shrine answers differently to each class. Yune wants to see what yours does.', 'ancient_shrine',
    [V('ancient_shrine', 'Return to the shrine')], { xp: 340, gold: 260, items: [itemReward(3, 'rare')] }, 'seer_yune'),
  sq('sq_ek_10', 'eternal_kingdom', 'legendary', 'Root and Rain', 'The first Seal left a splinter in the shrine. It has been waiting for a bearer.', 'ancient_shrine',
    [K(1, 22, 'Prove yourself to the shrine'), S('seal_green', 'Restore the first Seal')], { xp: 600, gold: 500, items: [itemReward(4, 'legendary')] }, 'seer_yune'),

  // ---------- GOLDEN EXPANSE ----------
  sq('sq_ge_1', 'golden_expanse', 'rescue', 'Lost in the Dunes', 'A Concord surveyor went out with water for two days and a map of a different desert.', 'sunscorch_desert',
    [V('sunscorch_desert', 'Find the surveyor\'s trail'), K(2, 10, 'Fight through the dunes')], { xp: 260, gold: 240 }, 'sahib_oren'),
  sq('sq_ge_2', 'golden_expanse', 'treasure', 'The Second Well', 'The oasis has a well that goes down, not up. The Concord does not discuss it.', 'merchant_oasis',
    [V('merchant_oasis', 'Descend the second well')], { xp: 220, gold: 300 }, 'sahib_oren'),
  sq('sq_ge_3', 'golden_expanse', 'hunt', 'The Sand That Bites', 'Something under the dunes has been taking camels one leg at a time.', 'sunscorch_desert',
    [K(2, 14, 'Hunt the dune-thing')], { xp: 280, gold: 240 }),
  sq('sq_ge_4', 'golden_expanse', 'puzzle', 'The Pyramid\'s Count', 'The inner chamber counts down from seven. Two numbers are missing from the walls.', 'buried_pyramid',
    [V('buried_pyramid', 'Read the count')], { xp: 320, gold: 260, items: [itemReward(3, 'rare')] }),
  sq('sq_ge_5', 'golden_expanse', 'escort', 'Water Ration', 'The Concord will sell water to a village it has been refusing for a year, for a price paid in reputation.', 'merchant_oasis',
    [V('merchant_oasis', 'Escort the water carts')], { xp: 300, gold: 340 }, 'sahib_oren'),
  sq('sq_ge_6', 'golden_expanse', 'investigate', 'The Fallen\'s Feathers', 'Someone has been polishing Azrael\'s temple. Someone with a budget.', 'buried_pyramid',
    [K(2, 12, 'Question the temple\'s keepers')], { xp: 340, gold: 280 }),
  sq('sq_ge_7', 'golden_expanse', 'dungeon', 'Temple of the Fallen', 'The deeper temple is still sealed by a god who does not accept visitors.', 'buried_pyramid',
    [B('azrael', 'Break the temple seal')], { xp: 700, gold: 520, items: [itemReward(4, 'epic')] }),
  sq('sq_ge_8', 'golden_expanse', 'craft', 'Sunglass Blades', 'Kara has a recipe that needs sunglass and will not say where she learned it.', 'lava_caves',
    [C('essence', 6, 'Gather essence for the forge')], { xp: 260, gold: 300 }, 'smith_kara'),
  sq('sq_ge_9', 'golden_expanse', 'class', 'The Concord Contract', 'The Concord only writes contracts for people it has decided to respect.', 'merchant_oasis',
    [T('sahib_oren', 'Negotiate your own contract')], { xp: 380, gold: 400, rep: { dark_kingdom: -6 } }, 'sahib_oren'),
  sq('sq_ge_10', 'golden_expanse', 'legendary', 'Solkar\'s Ledger', 'The Seal-keeper kept an account of everything he made and what it cost. It is still balanced.', 'buried_pyramid',
    [B('solkar', 'Recover the ledger from Solkar')], { xp: 900, gold: 700, items: [itemReward(4, 'legendary')] }),

  // ---------- UNDEAD LANDS ----------
  sq('sq_ul_1', 'undead_lands', 'rescue', 'The Uncounted', 'A family has been waiting in the census queue for eleven years. They are still alive. Probably.', 'undead_kingdom',
    [V('undead_kingdom', 'Find the uncounted family')], { xp: 300, gold: 240 }, 'clerk_vexa'),
  sq('sq_ul_2', 'undead_lands', 'treasure', 'Grave-Silver', 'The graveyard pays its dues in silver that nobody has spent.', 'graveyard',
    [V('graveyard', 'Recover the grave-silver')], { xp: 240, gold: 320 }, 'widow_sera'),
  sq('sq_ul_3', 'undead_lands', 'hunt', 'The Warm Grave', 'One grave is dug from the inside. Whatever is in it is still improving the hole.', 'graveyard',
    [K(5, 14, 'Put the graveyard back to sleep')], { xp: 320, gold: 260, rep: { undead_army: -8 } }, 'widow_sera'),
  sq('sq_ul_4', 'undead_lands', 'puzzle', 'The Census Riddle', 'The tax office will amend your entry if you answer one question correctly, which nobody ever has.', 'undead_kingdom',
    [T('clerk_vexa', 'Answer the census clerk')], { xp: 360, gold: 300 }, 'clerk_vexa'),
  sq('sq_ul_5', 'undead_lands', 'escort', 'A Body Home', 'A dead soldier has been trying to get back to Greenheart for a decade. He has the paperwork.', 'undead_kingdom',
    [V('greenheart', 'Escort the soldier home')], { xp: 340, gold: 280, rep: { undead_army: 5 } }, 'clerk_vexa'),
  sq('sq_ul_6', 'undead_lands', 'investigate', 'The Same Date', 'Every headstone carries the date of the Second Eclipse. Someone was very certain.', 'graveyard',
    [T('widow_sera', 'Ask who set the date')], { xp: 300, gold: 240 }, 'widow_sera'),
  sq('sq_ul_7', 'undead_lands', 'dungeon', 'The Throne of Bones', 'The Keep\'s lower floors are still counting. It is not a metaphor.', 'skeleton_keep',
    [K(5, 18, 'Clear the lower Keep')], { xp: 600, gold: 460, items: [itemReward(4, 'epic')] }),
  sq('sq_ul_8', 'undead_lands', 'craft', 'Bone Setting', 'The census will pay well for bone work done properly. It has standards.', 'undead_kingdom',
    [C('bone', 8, 'Deliver bone to the census office')], { xp: 260, gold: 280 }, 'clerk_vexa'),
  sq('sq_ul_9', 'undead_lands', 'class', 'The Dead Know You', 'The dead recognise your class before they recognise your face, and they want to talk about it.', 'skeleton_keep',
    [K(5, 16, 'Hear the dead out')], { xp: 420, gold: 360 }, 'clerk_vexa'),
  sq('sq_ul_10', 'undead_lands', 'legendary', 'The Crown That Will Not Rust', 'Take the crown and the census ends. Or wear it, and decide what gets counted.', 'skeleton_keep',
    [B('skeleton_king', 'Claim the Skeleton King\'s crown')], { xp: 1000, gold: 800, items: [itemReward(5, 'legendary')] }),

  // ---------- FROSTPEAK ----------
  sq('sq_fp_1', 'frostpeak', 'rescue', 'The Frozen Caravan', 'A caravan is standing upright in a crevasse with its drivers still holding the reins.', 'frostpeak',
    [V('frostpeak', 'Reach the frozen caravan')], { xp: 320, gold: 260 }),
  sq('sq_fp_2', 'frostpeak', 'treasure', 'Blue Ice', 'Skyfall\'s crater has star-metal in it and a hermit who will trade for it.', 'skyfall_peak',
    [V('skyfall_peak', 'Mine the crater')], { xp: 300, gold: 340 }, 'hermit_dun'),
  sq('sq_fp_3', 'frostpeak', 'hunt', 'The Standing Garrison', 'The citadel\'s garrison has been standing to attention for eleven years. It has stopped asking why.', 'frozen_citadel',
    [K(3, 16, 'Release the garrison')], { xp: 380, gold: 300 }),
  sq('sq_fp_4', 'frostpeak', 'puzzle', 'The Crater\'s Notches', 'The crater has seven notches. One is still empty and the ice keeps growing around it.', 'skyfall_peak',
    [V('skyfall_peak', 'Study the notches')], { xp: 380, gold: 320 }, 'hermit_dun'),
  sq('sq_fp_5', 'frostpeak', 'escort', 'Iron Down the Mountain', 'Brul will send iron down with you if you can keep it from freezing to the cart.', 'dwarven_mines',
    [V('dwarven_mines', 'Escort the iron cart')], { xp: 340, gold: 380 }, 'foreman_brul'),
  sq('sq_fp_6', 'frostpeak', 'investigate', 'The Repainted Hall', 'Every portrait in the citadel has been repainted with the same face. It is not a noble face.', 'frozen_citadel',
    [V('frozen_citadel', 'Examine the portraits')], { xp: 360, gold: 260 }),
  sq('sq_fp_7', 'frostpeak', 'dungeon', 'Tomb of Malachar', 'A lich built his own tomb and then improved it for a thousand years. It has opinions.', 'frozen_citadel',
    [B('malachar', 'Break into the tomb')], { xp: 1100, gold: 800, items: [itemReward(5, 'legendary')] }),
  sq('sq_fp_8', 'frostpeak', 'craft', 'Frostiron Edge', 'The deeps smith will work frostiron for anyone who can hold it long enough.', 'dwarven_mines',
    [C('iron', 12, 'Bring frostiron to the deeps')], { xp: 300, gold: 360 }, 'foreman_brul'),
  sq('sq_fp_9', 'frostpeak', 'class', 'The Cold and Your Class', 'The ice answers some classes and simply freezes others. Dun has theories.', 'skyfall_peak',
    [T('hermit_dun', 'Hear Dun\'s theory')], { xp: 460, gold: 360 }, 'hermit_dun'),
  sq('sq_fp_10', 'frostpeak', 'legendary', 'Glacius\'s Lie', 'Glacius kept a prophecy and lied about where. The lie is worth more than the prophecy.', 'frozen_citadel',
    [B('glacius', 'Take the lie from Glacius')], { xp: 1200, gold: 900, items: [itemReward(5, 'legendary')] }),

  // ---------- DEMON REALM ----------
  sq('sq_dr_1', 'demon_realm', 'rescue', 'Kara\'s Daughters', 'Two daughters, one forge, and a contract that has just come due.', 'lava_caves',
    [V('lava_caves', 'Find Kara\'s daughters')], { xp: 360, gold: 300 }, 'smith_kara'),
  sq('sq_dr_2', 'demon_realm', 'treasure', 'The Legion Payroll', 'A strongbox of deferred payments sits in a fortress nobody has been paid to defend.', 'inferno_fortress',
    [V('inferno_fortress', 'Open the payroll strongbox')], { xp: 380, gold: 460 }),
  sq('sq_dr_3', 'demon_realm', 'hunt', 'Ash-Hounds', 'The wastes have hounds that eat embers and follow anything warm.', 'demon_wastes',
    [K(4, 16, 'Cull the ash-hounds')], { xp: 380, gold: 320, rep: { demon_legion: -10 } }),
  sq('sq_dr_4', 'demon_realm', 'puzzle', 'The Cold Forge', 'The Inferno forge burns cold when nobody is watching. Someone has been watching very hard.', 'inferno_fortress',
    [V('inferno_fortress', 'Study the cold forge')], { xp: 400, gold: 340 }),
  sq('sq_dr_5', 'demon_realm', 'escort', 'The Standard', 'A Legion standard is planted where no battle happened. The soldiers want it back; the reason matters more.', 'demon_wastes',
    [V('demon_wastes', 'Escort the standard')], { xp: 400, gold: 340 }),
  sq('sq_dr_6', 'demon_realm', 'investigate', 'Who Signs the Contract', 'Every contract in the fortress carries the same signature. It is older than the paper.', 'inferno_fortress',
    [V('inferno_fortress', 'Compare the signatures')], { xp: 440, gold: 360 }, 'smith_kara'),
  sq('sq_dr_7', 'demon_realm', 'dungeon', 'Molten Throne', 'The throne room of the Ember Tyrant is still warm, which is the only thing in the wastes that is.', 'inferno_fortress',
    [K(4, 20, 'Clear the Molten Throne')], { xp: 800, gold: 600, items: [itemReward(5, 'epic')] }),
  sq('sq_dr_8', 'demon_realm', 'craft', 'Cinder Iron', 'Kara will teach cinder work to someone who brings her the ore and does not flinch.', 'lava_caves',
    [C('ember', 8, 'Bring ember-ore to Kara')], { xp: 340, gold: 380 }, 'smith_kara'),
  sq('sq_dr_9', 'demon_realm', 'class', 'The Legion Salute', 'The Legion salutes your class before it remembers to attack. That is useful and awful.', 'demon_wastes',
    [K(4, 14, 'Test the Legion\'s courtesy')], { xp: 500, gold: 420 }),
  sq('sq_dr_10', 'demon_realm', 'legendary', 'The Ember Seal', 'Azgorath\'s forge holds the Seal of Ember and one unfinished blade that has been waiting for a hand.', 'inferno_fortress',
    [B('azorath', 'Take the Ember Seal from Azgorath')], { xp: 1400, gold: 1000, items: [itemReward(5, 'legendary')] }),

  // ---------- CURSED MARSH ----------
  sq('sq_cm_1', 'cursed_marsh', 'rescue', 'The Bell Beneath', 'A sunken bell rings when the eclipse turns. Someone is still down there pulling the rope.', 'corrupted_swamp',
    [V('corrupted_swamp', 'Find the sunken bell')], { xp: 320, gold: 260 }),
  sq('sq_cm_2', 'cursed_marsh', 'treasure', 'Witchglass', 'The marsh grows glass where something died badly. Oswyn collects it and will not say why.', 'witch_hut',
    [V('witch_hut', 'Trade with Oswyn')], { xp: 280, gold: 340 }, 'witch_oswyn'),
  sq('sq_cm_3', 'cursed_marsh', 'hunt', 'Drowned Soldiers', 'Varkon\'s soldiers are still obeying an order that was cancelled before they drowned.', 'corrupted_swamp',
    [K(1, 18, 'Release the drowned soldiers')], { xp: 400, gold: 320, rep: { beast_clan: -6 } }),
  sq('sq_cm_4', 'cursed_marsh', 'puzzle', 'The Fifth Leg', 'Oswyn\'s hut has a fifth leg it uses only at night. She would like to know what it is doing.', 'witch_hut',
    [V('witch_hut', 'Watch the hut at night')], { xp: 380, gold: 300 }, 'witch_oswyn'),
  sq('sq_cm_5', 'cursed_marsh', 'escort', 'A Truth for the Roof', 'Oswyn will fix her roof for one truthful sentence spoken about something you would rather lie about.', 'witch_hut',
    [T('witch_oswyn', 'Pay Oswyn\'s price')], { xp: 360, gold: 320 }, 'witch_oswyn'),
  sq('sq_cm_6', 'cursed_marsh', 'investigate', 'The Order That Never Came', 'Varkon insists he was never told to die. The records agree, which is worse.', 'corrupted_swamp',
    [V('corrupted_swamp', 'Find Varkon\'s orders')], { xp: 420, gold: 340 }),
  sq('sq_cm_7', 'cursed_marsh', 'dungeon', 'Heartwood Hollow', 'The woods grew a hollow shaped like a wound and then filled it with spiders.', 'whispering_woods',
    [K(1, 20, 'Clear Heartwood Hollow')], { xp: 600, gold: 460, items: [itemReward(4, 'rare')] }),
  sq('sq_cm_8', 'cursed_marsh', 'craft', 'Hexwork', 'Oswyn trades hexes for rot and rot is the only thing the marsh is good at.', 'witch_hut',
    [C('essence', 6, 'Gather rot for Oswyn')], { xp: 300, gold: 340 }, 'witch_oswyn'),
  sq('sq_cm_9', 'cursed_marsh', 'class', 'The Ledger Line', 'Oswyn keeps a ledger of debts. Your class has its own line in it and she will read it aloud.', 'witch_hut',
    [T('witch_oswyn', 'Read your line in the ledger')], { xp: 460, gold: 380 }, 'witch_oswyn'),
  sq('sq_cm_10', 'cursed_marsh', 'legendary', 'Varkon\'s Sword', 'The general carries a blade he was issued before the marsh and never returned.', 'corrupted_swamp',
    [B('varkon', 'Take Varkon\'s sword')], { xp: 900, gold: 700, items: [itemReward(4, 'legendary')] }),

  // ---------- VOID REALM ----------
  sq('sq_vr_1', 'void_realm', 'rescue', 'The Queue at the Gate', 'People are still walking through the Void Gate. They have been queuing since before the world had a floor.', 'void_gate',
    [V('void_gate', 'Turn the queue back')], { xp: 420, gold: 340 }),
  sq('sq_vr_2', 'void_realm', 'treasure', 'Void Salt', 'Void salts hold a memory of a place that never existed. The Null Priest trades in them.', 'sunken_temple',
    [V('sunken_temple', 'Gather void salts')], { xp: 380, gold: 440 }, 'priest_null'),
  sq('sq_vr_3', 'void_realm', 'hunt', 'The Loud Things', 'The Null Priest says you are loud. He is also right about the creatures.', 'sunken_temple',
    [K(7, 16, 'Quiet the void-things')], { xp: 520, gold: 420, rep: { void_cult: -10 } }),
  sq('sq_vr_4', 'void_realm', 'puzzle', 'The Murals', 'The temple murals show Nexus and Aethron as friends. Somebody has tried very hard to scratch it out and failed.', 'sunken_temple',
    [V('sunken_temple', 'Study the murals')], { xp: 460, gold: 380 }, 'priest_null'),
  sq('sq_vr_5', 'void_realm', 'escort', 'A Prayer in the Dark', 'The Null Priest wants to pray at the Gate. He has not left the temple in a thousand years.', 'void_gate',
    [V('void_gate', 'Escort the Null Priest')], { xp: 500, gold: 400 }, 'priest_null'),
  sq('sq_vr_6', 'void_realm', 'investigate', 'The Seventh Seal', 'The Gate is thinner than a door should be. It is the Seal, worn through by being argued with.', 'void_gate',
    [V('void_gate', 'Examine the Gate')], { xp: 520, gold: 420 }),
  sq('sq_vr_7', 'void_realm', 'dungeon', 'Nexus Spire', 'The spire is not a building. It is the inside of an argument, arranged vertically.', 'nexus_abyss',
    [K(7, 22, 'Climb the spire')], { xp: 1400, gold: 1000, items: [itemReward(5, 'epic')] }),
  sq('sq_vr_8', 'void_realm', 'craft', 'Gate Shards', 'Gate shards hold a door open for exactly as long as you can hold your nerve.', 'void_gate',
    [C('shadow', 8, 'Collect gate shards')], { xp: 420, gold: 480 }),
  sq('sq_vr_9', 'void_realm', 'class', 'The Eighth Hand', 'The prophecy names an eighth hand. The void is very interested in whether it is yours.', 'nexus_abyss',
    [V('nexus_abyss', 'Offer your hand to the Abyss')], { xp: 800, gold: 600 }, 'priest_null'),
  sq('sq_vr_10', 'void_realm', 'legendary', 'The Empty Throne', 'There is a second throne in the Abyss, smaller, and it fits. That is not a compliment.', 'nexus_abyss',
    [B('nexus', 'Sit the Empty Throne')], { xp: 2400, gold: 1800, items: [itemReward(5, 'divine')] }),
];

// =====================================================================
// THE IMMORTAL UNLOCK — seven trials and one secret endgame challenge
// =====================================================================
export const IMMORTAL_QUEST = {
  id: 'st_immortal', type: 'main', chapter: 'final', secret: true,
  name: 'The Eighteenth Hand',
  desc: 'Seven Guardians must name you worthy, and then the last thing that ever said no to a god must be made to say yes. Only then does the Immortal class open.',
  location: 'nexus_abyss', npcs: [], enemies: ['eternal_guardian'],
  objectives: [
    S('seal_green', 'Trial of Root'), S('seal_gold', 'Trial of Sun'), S('seal_bone', 'Trial of Bone'),
    S('seal_frost', 'Trial of Silence'), S('seal_ember', 'Trial of Ember'), S('seal_marsh', 'Trial of Rot'),
    S('seal_void', 'Trial of Absence'),
    B('eternal_guardian', 'Defeat the Eternal Guardian'),
  ],
  completion: 'The trials are complete and the Throne\'s keeper has said yes. The Immortal wakes.',
  rewards: { xp: 9000, gold: 6000, items: [itemReward(5, 'divine')], unlockImmortal: true },
  unlock: 'All seven Seals restored plus five Fragments of Eternity.',
  consequences: 'The Immortal class becomes selectable in a new game.',
};
