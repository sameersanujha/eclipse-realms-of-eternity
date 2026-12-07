# Quest Database

## 1. Data schema

Quests are resources/JSON entries, one file per quest group — never one giant
script (rule 12). Canonical shape:

```json
{
  "id": "q001_a_new_beginning",
  "type": "main",
  "chapter": 1,
  "name": "A New Beginning",
  "description": "...",
  "giver": "elder_maren",
  "location": "greenheart",
  "prerequisites": [],
  "level_requirement": 1,
  "objectives": [
    { "id": "o1", "type": "talk", "target": "elder_maren", "count": 1, "label": "Speak with Elder Maren" }
  ],
  "rewards": { "xp": 120, "gold": 30, "items": ["potion_minor"] },
  "failure": null,
  "unlocks": ["q002_training_day"],
  "persistent": true
}
```

Objective types: kill, kill_faction, boss, collect, deliver, talk, visit,
discover, activate, puzzle, protect, survive, choice.

Quest states: `available → active → completed | failed`, with `hidden` for
undiscovered secret quests. Progress is stored by objective id so re-entering a
scene never double-counts.

## 2. Village quests (Q001–Q010, Milestone 7 acceptance set)

| ID | Name | Type | Objectives | Rewards |
| --- | --- | --- | --- | --- |
| Q001 | A New Beginning | Main | Talk Maren; visit the shrine | 120 XP, 30 g, minor potion |
| Q002 | Training Day | Side | Defeat 5 training dummies; talk to Rooke | 80 XP, 20 g |
| Q003 | Missing Supplies | Side | Kill 6 goblins at the crossroads; collect 4 crates | 160 XP, 90 g |
| Q004 | Wolf Problem | Side | Kill 10 wolves north of the fence | 180 XP, 110 g |
| Q005 | The Blacksmith's Request | Side | Deliver 8 iron to Borin | 140 XP, 120 g, iron blade |
| Q006 | A Strange Noise | Side | Investigate the well; defeat the cellar slime | 200 XP, 150 g |
| Q007 | Lost Child | Side | Find the child in Whispering Woods; escort home | 220 XP, 160 g |
| Q008 | The Old Shrine | Side | Activate three root seals; talk to Yune | 260 XP, 180 g, rare ring |
| Q009 | Shadows at Dawn | Side | Survive the dawn ambush (wave 3) | 300 XP, 220 g |
| Q010 | Defend Greenheart | Main | Protect the gate for 4 minutes; defeat the guardian | 600 XP, 400 g, Seal fragment |

Failure conditions exist for Q007 and Q010 (child dies / gate falls) and are
recorded as story flags rather than silently retried.

## 3. Story quests

37 main missions across the prologue and nine chapters, keyed `st_p1…st_c9_n`.
Design intent: each chapter has 3–5 main missions, at least one of which is a
boss approach and one of which is a discovery/travel mission. The chapter climax
is always a boss with a quest flag for the ending calculator.

## 4. Side quests

70 side quests, ten per realm, types: rescue, treasure, hunt, puzzle, escort,
investigate, dungeon, craft, class, legendary. Each has a giver, a location and a
reward that includes reputation with at least one faction. The full authored text
already exists in the browser build's `src/d_side_quests.js` and will be ported to
`data/quests/side_quests.json` in Milestone 6 with ids preserved
(`sq_ek_1` … `sq_vr_10`).

## 5. Class questlines

Each class has a 5-step questline starting at level 5 and completing at level 20
(the ultimate unlock). The Immortal's questline is the secret unlock chain: seven
Seal Fragments, the Eternal Guardian, and the Mark's origin.

## 6. Journal requirements (Milestone 6)

Tabs: Active, Completed, Failed, Main, Side, Class, Hidden. Each entry shows the
giver, location, objective progress, reward preview and a "track" toggle that
drives the HUD tracker and map marker. Journal state is part of the save schema.

## 7. Anti-patterns banned by the brief

- A quest may not exist without functional objectives (rule 5).
- A quest may not reward an item that has no behaviour (rule 9).
- Hidden quests must be discoverable through at least two different cues.
