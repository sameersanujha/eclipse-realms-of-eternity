# Development Milestones and Acceptance Criteria

Rule: a milestone is complete only when its acceptance checks actually run and
pass. No milestone is started without the previous one's report being accepted.

## M0 — Project setup, architecture, documentation ✅ (this build)

- [x] Godot 4.7 project boots with no errors (`--quit-after 120` clean).
- [x] Four autoload services with documented responsibilities.
- [x] Eleven classes in validated JSON; Immortal tripling enforced.
- [x] Statistic pipeline with layer separation and equipment-removal test.
- [x] Main menu where every control acts (New Game, Continue disabled with reason, Quit).
- [x] Scene routing verified by an automated flow test.
- [x] Headless unit tests: 92 assertions, exit code 0.
- [x] Planning set: 12 documents + CHANGELOG + TEST_REPORT.

Deliberately absent: class selection (M1), full controller (M2), combat, saves, art.

## M1 — Main menu, character creation, class selection

- Animated class carousel with portrait, role, attributes, abilities, passive,
  strengths, weaknesses, difficulty.
- Immortal shown but locked with its unlock condition stated.
- Seed field for world generation; profile creation writes `GameState`.
- Acceptance: selecting each of the 11 classes shows correct data from JSON; locked
  class cannot be confirmed; flow test covers all ten normal classes.

## M2 — Player movement, camera, animation

- State machine with run, jump, variable height, coyote time, jump buffer, double
  jump (unlocked), wall slide/jump, ladder, swim, dash.
- Camera follow with limits, look-ahead, boss framing, shake API.
- Remapping screen persists to `user://input.cfg`.
- Acceptance: automated movement tests (trajectory asserts) + manual checklist.

## M3 — Statistics, XP, levels, progression

- Full stat screen with base/current/bonus columns, attribute spending, level-up.
- XP curve owned by `StatsService`; level cap 70.
- Acceptance: unit tests for growth at 1/10/40/70, attribute spend, cap behaviour.

## M4 — Combat, weapons, magic

- Damage pipeline as specified in COMBAT_DESIGN.md, seeded RNG.
- Melee chain, dodge/block/parry, projectiles, 6 schools, 10 statuses.
- Acceptance: deterministic damage table tests + frame-data tests.

## M5 — Inventory, equipment, crafting, shops

- Stacking, sorting, drag/drop, tooltips, equip/unequip with stat deltas, crafting
  recipes, merchants with distinct stock.
- Acceptance: equip/unequip round-trip leaves stats identical; no item without
  behaviour; shop gold accounting test.

## M6 — Quests, dialogue, NPCs

- Quest runtime supporting all objective types; journal tabs; dialogue trees with
  conditions and reputation gating.
- Acceptance: accept → progress → complete → persist, plus failure path.

## M7 — Greenheart Village complete

- All listed buildings enterable, 8 named NPCs with schedules, Q001–Q010 playable,
  three village states.
- Acceptance: full village playthrough scripted in a flow test.

## M8 — Enemies, AI, dungeons, bosses

- 11-state enemy AI, four variants, 9 bosses with 3 phases, modular dungeons.
- Acceptance: boss phase transitions tested; enemy perception tested.

## M9 — All seven biomes + Dragon's Domain

- 40 locations with content density rule met; fast travel; region gating.
- Acceptance: every scene has collision, exits and a waypoint; traversal test.

## M10 — Dynamic events, factions, world simulation

- Event scheduler with reproducible seeds, 5 factions, day/night, weather.
- Acceptance: same seed produces the same event sequence.

## M11 — UI, audio, save/load, polish

- All 20 UI screens functional; audio buses; three save slots + autosave +
  checkpoint; versioned saves with backup recovery.
- Acceptance: save/load across scenes, corrupt-save recovery, UI keyboard/pad nav.

## M12 — Testing, optimisation, release

- Full QA matrix executed, performance budgets met, Windows export built and run.
- Acceptance: exported build launches, saves, loads and completes the prologue.

## Sequencing note

M1 and M2 can proceed in parallel only if they touch disjoint files; the brief
requires approval between milestones, so they will be delivered one at a time.
