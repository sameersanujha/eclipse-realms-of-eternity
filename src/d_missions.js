// ECLIPSE — Realms of Eternity: mission data (split for reliable publishing)
// 37 main missions in d_main_quests.js, 70 side quests and the Immortal quest
// in d_side_quests.js. This module keeps the original import surface.
import { STORY_QUESTS } from './d_main_quests.js';
import { SIDE_QUESTS, IMMORTAL_QUEST } from './d_side_quests.js';
export { STORY_QUESTS, SIDE_QUESTS, IMMORTAL_QUEST };

export const ALL_STORY_QUESTS = [...STORY_QUESTS, ...SIDE_QUESTS, IMMORTAL_QUEST];
export const QUEST_STORY_BY_ID = Object.fromEntries(ALL_STORY_QUESTS.map((q) => [q.id, q]));
