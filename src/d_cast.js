// ECLIPSE — Realms of Eternity
// Story world data: the seven Seals, the realms, the twenty-four named locations,
// the chapters, the cast and their dialogue, the inscriptions and the three endings.
//
// Locations are anchored as fractions of an existing region so they sit on the
// terrain that already exists: a location never moves the world, it names it.

// =====================================================================
// THE CAST — story NPCs, their dialogue trees and their standing with you
// =====================================================================
// A dialogue node: { text, lines?: {mage|druid|...: text}, choices: [{ text, cls?, next?, act? }] }
// act: { startQuest, completeQuest, lore, cinematic, end, faction, rep }
export const STORY_NPCS = [
  {
    id: 'elder_maren', name: 'Elder Maren', role: 'Keeper of Greenheart', emoji: '🧓', color: '#c8b090',
    at: 'greenheart', ox: 3.2, oy: 6.4,
    greeting: 'You are late, and the sun is early. Sit. No — stand. It is that kind of morning.',
    dialog: {
      root: {
        text: 'The Eclipse is back, child. I have lived through one. I did not expect to live through the second, and I am vexed about it.',
        lines: { skeleton: 'You are dead, and yet you are here asking me questions. The Eclipse does that: it makes the impossible merely rude.' },
        choices: [
          { text: 'What is the Eclipse?', next: 'what' },
          { text: 'What do you need from me?', next: 'ask' },
          { text: 'You look like you have already decided something.', next: 'decided', cls: 'assassin' },
          { text: 'I have no time for elders.', next: 'rude' },
        ],
      },
      what: {
        text: 'Seven Seals held the world together. Seven guardians swore to keep them. One of the seven decided the world was the problem. That was the First Eclipse, and it took the sky for a thousand years.',
        choices: [{ text: 'And the second?', next: 'ask' }, { text: 'Who was the traitor?', next: 'traitor' }],
      },
      traitor: {
        text: 'Nexus. Do not say the name at night; the marsh listens. He was the Guardian of the Empty Throne and the only one of them who never lied about what he wanted.',
        choices: [{ text: 'What do you need from me?', next: 'ask' }],
      },
      decided: {
        text: 'I have decided to send the only person in this village who has not yet learned to be afraid of me. That is a compliment. Do not let it go to your head.',
        choices: [{ text: 'What do you need?', next: 'ask' }],
      },
      rude: {
        text: 'Then leave, and when the forest asks your name, give it mine. I am too old to be eaten and too stubborn to be forgotten.',
        choices: [{ text: '...Fine. What do you need?', next: 'ask' }, { text: 'Leave.', act: { end: true } }],
      },
      ask: {
        text: 'Three things. Walk the Whispering Woods and see what walks back. Find the Ancient Tree Shrine, and let it look at you. Then come and tell me what it saw.',
        choices: [{ text: 'I will go.', act: { startQuest: 'st_p2', end: true } }, { text: 'Ask me again later.', act: { end: true } }],
      },
    },
  },
  {
    id: 'lira', name: 'Lira Vane', role: 'Woods-runner', emoji: '🏹', color: '#8fbf6a',
    at: 'greenheart', ox: 6.4, oy: 5.2,
    greeting: 'You walk like someone who has not been shot at yet. Give it a day.',
    dialog: {
      root: {
        text: 'The woods are wrong. Not dangerous — wrong. The spiders are counting and the trees are hiding their faces.',
        lines: { archer: 'You have a bow. Good. When the spiders count, they count out loud, and I would rather they did not count to me.' },
        choices: [
          { text: 'Counting what?', next: 'count' },
          { text: 'Can you teach me the woods?', next: 'teach' },
          { text: 'Stay behind me and you will be fine.', next: 'brave', cls: 'soldier' },
        ],
      },
      count: { text: 'Themselves, mostly. Then the trees. Then, if you stand still long enough, you.', choices: [{ text: 'I will look into it.', act: { end: true } }] },
      teach: {
        text: 'Follow the roots, not the road. Roots go where the water is honest. If a path bends toward the shrine and you did not choose to walk it, walk faster.',
        choices: [{ text: 'Noted.', act: { end: true } }],
      },
      brave: { text: 'Brave is a lovely word for a shield. I will be in the trees, being sensible.', choices: [{ text: 'Fair.', act: { end: true } }] },
    },
  },
  {
    id: 'captain_rooke', name: 'Captain Rooke', role: 'Village Watch', emoji: '🛡️', color: '#9a9a8a',
    at: 'greenheart', ox: 9.4, oy: 6.8,
    greeting: 'Fourteen guards for nine roofs. The Regency calls that an investment.',
    dialog: {
      root: {
        text: 'I have orders from the Capital to hold this village until relieved. I have been holding it for eleven years. Nobody is coming, are they.',
        choices: [
          { text: 'What are the orders, exactly?', next: 'orders' },
          { text: 'The Regency is lying to you.', next: 'lie' },
        ],
      },
      orders: { text: 'Hold the village. Report the Mark. Do not enter the Whispering Woods after dusk. Two of those are easy.', choices: [{ text: 'The Mark?', next: 'lie' }] },
      lie: {
        text: 'Then a liar pays my guards in honest silver, which is more than the sun has done lately. If you find proof, bring it — and bring it quietly. Half my watch would sell the other half to keep their families fed.',
        choices: [{ text: 'I will be quiet.', act: { end: true } }],
      },
    },
  },
  {
    id: 'seer_yune', name: 'Seer Yune', role: 'Blind Ward of the Shrine', emoji: '👁️', color: '#c0a8d8',
    at: 'ancient_shrine', ox: 0, oy: 1.6,
    greeting: 'You smell of the Mark already. Stand still. It is deciding whether to like you.',
    dialog: {
      root: {
        text: 'The Shrine remembers Aethron. Aethron was the Guardian of Eternity, which is a very grand title for a man whose job was to say no. He said no to Nexus. It cost him everything.',
        lines: { necromancer: 'The dead at your heel are unusually quiet. They know a Guardian when they smell one.' },
        choices: [
          { text: 'Can the Mark save this village?', next: 'save' },
          { text: 'Where is Aethron now?', next: 'aethron' },
          { text: 'I do not want this power.', next: 'refuse' },
        ],
      },
      save: { text: 'No. It can save the world, badly, and it can save one village perfectly, and you will spend the rest of your life learning which is which.', choices: [{ text: 'Continue.', next: 'aethron' }] },
      aethron: {
        text: 'Inside the first Seal, in the dark, keeping a very old promise. If the Mark starts to feel like a gift, remember: gifts do not usually arrive with a receipt.',
        choices: [{ text: 'What must I do?', next: 'task' }],
      },
      refuse: {
        text: 'Then the Shrine will take it back, and Nexus will open the seventh Seal, and the village will be spared because nobody will be left to name it. Would you like a moment to reconsider the heroics?',
        choices: [{ text: '...What must I do?', next: 'task' }],
      },
      task: {
        text: 'The Corrupted Guardian is the First Seal\'s keeper and it has been eating the woods for a year. End it. The Seal will answer the hand that frees it.',
        choices: [{ text: 'I will end it.', act: { startQuest: 'st_p4', end: true } }, { text: 'Not yet.', act: { end: true } }],
      },
    },
  },
  {
    id: 'regent_cass', name: 'Regent Cass', role: 'Regent of the Eternal Kingdom', emoji: '👑', color: '#d8c088',
    at: 'eclipse_capital', ox: 0, oy: 2,
    greeting: 'Greenheart sends its rat just as the crops fail. The Regency and the eclipse have the same sense of timing.',
    dialog: {
      root: {
        text: 'The Seal is broken, the harvest is short, and I am told the woods are counting. I govern the part of the world that still answers letters.',
        choices: [{ text: 'Why does Greenheart starve?', next: 'grain' }, { text: 'Who took the grain?', next: 'grain' }],
      },
      grain: {
        text: 'I did. It went to the Capital to buy a silence you benefit from. Say it plainly and I will deny it plainly, and then we can discuss what you are actually here for.',
        choices: [{ text: 'I am here about the Seal.', act: { startQuest: 'st_c1_1', end: true } }],
      },
    },
  },
  {
    id: 'sahib_oren', name: 'Sahib Oren', role: 'Concord Broker', emoji: '🧿', color: '#c8a060',
    at: 'merchant_oasis', ox: 0, oy: 1.6,
    greeting: 'Water is thirty. But I like your face, so it is thirty-five.',
    dialog: {
      root: {
        text: 'The Concord moves grain, salt and rumours. The rumour going cheap today is that the Golden Seal is not buried in the pyramid at all.',
        choices: [{ text: 'Where is it then?', next: 'where' }, { text: 'How much for the map?', next: 'price' }],
      },
      where: { text: 'Ask the pyramid. It is a very literal building and it has been counting down for seven hundred years.', choices: [{ text: 'Noted.', act: { end: true } }] },
      price: { text: 'Everything you have, and a favour you will regret. That is the Concord\'s standard rate, and I am being generous.', choices: [{ text: 'I will earn it.', act: { startQuest: 'st_c2_1', end: true } }] },
    },
  },
  {
    id: 'clerk_vexa', name: 'Clerk Vexa', role: 'Census of the Patient Dead', emoji: '💀', color: '#d8d4c0',
    at: 'undead_kingdom', ox: 0, oy: 1.8,
    greeting: 'Name. Date of death. Do not lie, the census can tell.',
    dialog: {
      root: {
        text: 'You are listed. That is not a threat, it is a filing error, and the King hates filing errors more than he hates the living.',
        choices: [{ text: 'What is the Crown?', next: 'crown' }, { text: 'Take me off the list.', next: 'remove' }],
      },
      crown: { text: 'A crown that will not rust, holding a kingdom that will not end. Solkar made it. Solkar makes things that outlive their reasons.', choices: [{ text: 'I will break it.', act: { startQuest: 'st_c3_1', end: true } }] },
      remove: { text: 'Only the King can amend the census. Only a fool argues policy with a King. You will have to be one of those two things.', choices: [{ text: 'I will be the fool.', act: { startQuest: 'st_c3_1', end: true } }] },
    },
  },
  {
    id: 'hermit_dun', name: 'Hermit Dun', role: 'Crater Watcher', emoji: '🧊', color: '#a8c8df',
    at: 'skyfall_peak', ox: 1.4, oy: 0,
    greeting: 'Eleven years I have watched this crater and it has never once watched back. Until last night.',
    dialog: {
      root: {
        text: 'The prophecy is written in the ice and it is not about you. That is the part everyone leaves out: it names the Mark, not the bearer.',
        choices: [{ text: 'What does it say?', next: 'says' }, { text: 'Predictions are for cowards.', next: 'coward', cls: 'soldier' }],
      },
      says: { text: 'Seven seals, seven guardians, one door. The eighth hand will open it and the hand will not be asked. Cheerful stuff. It has been thawing since the Eclipse and I have had to read it twice.', choices: [{ text: 'Who wrote it?', next: 'who' }] },
      who: { text: 'Aethron. He wrote it the same night Nexus killed him, which is either very impressive or a coincidence that has been ruining my sleep.', choices: [{ text: 'I will find him.', act: { startQuest: 'st_c4_1', end: true } }] },
      coward: { text: 'Then you are exactly who the ice was waiting for. It is very good at knowing how people will refuse.', choices: [{ text: 'What does it say?', next: 'says' }] },
    },
  },
  {
    id: 'smith_kara', name: 'Kara Emberfall', role: 'Cinder Smith of the Deeps', emoji: '🔨', color: '#d07a4a',
    at: 'lava_caves', ox: 0, oy: 1.6,
    greeting: 'Bring me something the fire cannot eat and we will talk about heroes.',
    dialog: {
      root: {
        text: 'The Legion pays me to keep their knights sharp. I keep them sharp and they keep my daughters fed. Judge me if you like; the forge is warm and your morals are not.',
        choices: [{ text: 'Who pays the Legion?', next: 'pays' }, { text: 'Your daughters know what you make.', next: 'know', cls: 'healer' }],
      },
      pays: { text: 'Nexus does not pay. Nexus arranges. The Legion owes him a debt it can only settle by burning a specific thing in a specific place, and I was not told which.', choices: [{ text: 'Then I will ask Azgorath.', act: { startQuest: 'st_c5_1', end: true } }] },
      know: { text: 'Yes. And they still say goodnight to me. That is the only absolution I will get, and I have decided it is enough.', choices: [{ text: 'It is not nothing.', act: { startQuest: 'st_c5_1', end: true } }] },
    },
  },
  {
    id: 'dragonknight_ves', name: 'Ves', role: 'Knight of the Broken Sky', emoji: '🐉', color: '#e0b040',
    at: 'dragons_roost', ox: 0, oy: 1.8,
    greeting: 'Stop. You are standing on a hoard, and my dragon has opinions about knees.',
    dialog: {
      root: {
        text: 'Vorthax ate nine skies. Do not be impressed; they were small skies, badly defended, and one of them was mine.',
        choices: [{ text: 'Then why serve him?', next: 'serve' }, { text: 'Aethron named you in the ice.', next: 'named' }],
      },
      serve: { text: 'Because the alternative is Nexus, and between a dragon that eats and an emperor that erases, I chose the one I could negotiate with.', choices: [{ text: 'I can offer you another option.', act: { startQuest: 'st_c6_1', end: true } }] },
      named: { text: 'Then Aethron was more optimistic than I remember. He always did think a knight could be persuaded by a sentence.', choices: [{ text: 'Help me end this.', act: { startQuest: 'st_c6_1', end: true } }] },
    },
  },
  {
    id: 'witch_oswyn', name: "Oswyn the Marsh-Witch", role: 'Keeper of Debts', emoji: '🕯️', color: '#9be36a',
    at: 'witch_hut', ox: 0, oy: 1.4,
    greeting: 'You are in my ledger. Two lines down, in the sceptical ink.',
    dialog: {
      root: {
        text: 'The marsh keeps everything it is given. Varkon came here to be forgotten and the marsh has been very polite about pretending.',
        choices: [{ text: 'Who is Varkon?', next: 'varkon' }, { text: 'What do you want?', next: 'want' }],
      },
      varkon: { text: 'A general who was ordered to die and refused on a technicality. The marsh obliged. Now he commands drowned soldiers and honours the order he never received.', choices: [{ text: 'Give me the way to him.', act: { startQuest: 'st_c1_4', end: true } }] },
      want: { text: 'A truthful sentence, spoken once, about something you would rather lie about. I collect those. They keep the roof on.', choices: [{ text: 'Later.', act: { end: true } }] },
    },
  },
  {
    id: 'mags', name: 'Mags', role: 'Crossroads Fixer', emoji: '🗡️', color: '#a06a9a',
    at: 'bandit_crossroads', ox: 0, oy: 1.6,
    greeting: 'Four roads and none of them yours. State business.',
    dialog: {
      root: {
        text: 'The Regency hires us to make the roads dangerous, then taxes the caravans for protection. It is a very stable arrangement. I would like to ruin it out of pride.',
        choices: [{ text: 'Who signs the orders?', next: 'signs' }, { text: 'Help me ruin it.', next: 'help' }],
      },
      signs: { text: 'The Regent. Ink, seal, everything. Say a word about it in the Capital and the guard you spoke to will be buried with your name on his lips.', choices: [{ text: 'Then I will say it loudly.', act: { startQuest: 'st_c1_1', end: true } }] },
      help: { text: 'There is a ledger in the capital archive that names the exact payments. Bring it here and half the Crossroads will swear to you. The other half will sell you. That is politics.', choices: [{ text: 'I will find the ledger.', act: { startQuest: 'st_c1_1', end: true } }] },
    },
  },
  {
    id: 'priest_null', name: 'The Null Priest', role: 'Last Voice of the Empty Throne', emoji: '🌀', color: '#c48bff',
    at: 'sunken_temple', ox: 0, oy: 1.6,
    greeting: 'You are loud. Everything you are is loud. Stand in the corner and be quiet a moment.',
    dialog: {
      root: {
        text: 'Nexus was not the villain of the first Eclipse. He was the only Guardian honest enough to say the Seals were a cage. The others called that betrayal and then died of it.',
        choices: [{ text: 'What is the seventh Seal really?', next: 'seal' }, { text: 'You are lying.', next: 'lie' }],
      },
      seal: { text: 'A door. It was always a door. The other six held the world together; the seventh held the world open. Nexus was told never to open it, and never told why.', choices: [{ text: 'And Aethron?', next: 'aethron' }] },
      aethron: { text: 'Aethron is the reason nobody told him why. Ask the man himself. He is still in there, keeping the promise that everyone else broke.', choices: [{ text: 'I will.', act: { startQuest: 'st_f1', end: true } }] },
      lie: { text: 'I do not lie. I am a priest of absence. Lying implies a preference for something.', choices: [{ text: 'What is the seventh Seal?', next: 'seal' }] },
    },
  },
  {
    id: 'foreman_brul', name: 'Foreman Brul', role: 'Deeps Warden', emoji: '⛏️', color: '#9a8a6a',
    at: 'dwarven_mines', ox: 0, oy: 1.6,
    greeting: 'Shaft Nine is bricked. It will stay bricked. Iron is behind that wall and I am still willing to be poor.',
    dialog: {
      root: {
        text: 'We dug until we heard something digging back. Then we bricked it and stopped calling it a mine and started calling it a tomb.',
        choices: [{ text: 'What was digging?', next: 'digging' }, { text: 'The Seals are failing. I need that iron.', next: 'iron', cls: 'soldier' }],
      },
      digging: { text: 'Something with too many hands and a very good sense of rhythm. It has been keeping the beat for eleven years. I do not think it is getting tired.', choices: [{ text: 'Brick it back up.', act: { end: true } }] },
      iron: { text: 'Then bring me the bricked-up heartbeat and I will open it myself and take the shame. Deal?', choices: [{ text: 'Deal.', act: { startQuest: 'st_c4_1', end: true } }] },
    },
  },
  {
    id: 'widow_sera', name: 'Widow Sera', role: 'Grave-keeper', emoji: '🕯️', color: '#b8b0a0',
    at: 'graveyard', ox: 0, oy: 1.4,
    greeting: 'Do not read the stones aloud. They rewrite themselves and I have to re-engrave.',
    dialog: {
      root: {
        text: 'Every grave here has the same date carved on it. The day of the Second Eclipse, one year from now. I carve them in advance to be helpful. Nobody has objected yet.',
        choices: [{ text: 'Including mine?', next: 'mine' }, { text: 'Who told you the date?', next: 'told' }],
      },
      mine: { text: 'Not yet. But the stone to the left of yours is warm and it is new. I would take that as advice, if I were the sort who gave it.', choices: [{ text: 'I will change the date.', act: { startQuest: 'st_c3_1', end: true } }] },
      told: { text: 'A man in grey with a crown on a chain. He said it twice, politely, like a delivery.', choices: [{ text: 'Nexus.', act: { end: true } }] },
    },
  },
];

export const NPC_BY_ID = Object.fromEntries(STORY_NPCS.map((n) => [n.id, n]));

// =====================================================================
// INSCRIPTIONS — lore found in the world
// =====================================================================
export const INSCRIPTIONS = [
  { id: 'ins_1', title: 'The First Vow', at: 'ancient_shrine', text: 'We seven do not rule. We refuse. There is no throne here; there is only a door we have agreed not to open.' },
  { id: 'ins_2', title: 'Nexus, to Aethron', at: 'sunken_temple', text: 'You call it keeping the world. I call it locking everyone inside it and calling the lock love.' },
  { id: 'ins_3', title: 'Aethron, to Nexus', at: 'sunken_temple', text: 'If I am wrong, kill me and be right. Only do it in the open, so the others can see what the truth costs.' },
  { id: 'ins_4', title: 'The Regency Ledger (torn page)', at: 'eclipse_capital', text: 'Greenheart grain: 400 measures. Purpose: silence. Signed: Cass. Witnessed: none.' },
  { id: 'ins_5', title: 'Solkar\'s Note', at: 'buried_pyramid', text: 'I made the crown to outlast a kingdom. I did not think to ask whether the kingdom would want to keep going.' },
  { id: 'ins_6', title: 'Citadel Standing Order', at: 'frozen_citadel', text: 'Hold the wall until relieved. It is now the eleventh year. The wall holds. Nothing inside it has been relieved.' },
  { id: 'ins_7', title: 'Glacius\' Prophecy', at: 'skyfall_peak', text: 'Seven Seals, seven keepers, one door. The eighth hand will open it and the hand will not be asked.' },
  { id: 'ins_8', title: 'Market Weight', at: 'merchant_oasis', text: 'Water is life. Life is thirty gold. The Concord has never been accused of imprecision.' },
  { id: 'ins_9', title: 'Legion Payroll', at: 'inferno_fortress', text: 'Azgorath, Ember Tyrant. Contracted: burn the seventh Seal. Term: eternal. Payment: deferred.' },
  { id: 'ins_10', title: 'Marshstone', at: 'corrupted_swamp', text: 'Nothing here dies. Everything here stops. Note the difference; the difference is the trouble.' },
  { id: 'ins_11', title: 'Vorthax\'s Hoard-Roll', at: 'dragons_roost', text: 'Nine skies eaten. One pedestal empty. The sky was never the meal.' },
  { id: 'ins_12', title: 'The Empty Throne', at: 'nexus_abyss', text: 'I did not want the world. I wanted the world to look at what it was. It refused, so I opened the door and made it look.' },
];
