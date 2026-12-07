# Changelog

All notable changes to the Godot project. Format: milestone, then date.

## [0.1.0-m0] — 2026-12-07 — Milestone 0: project foundation

### Added

- Godot 4.7 project (`project.godot`) with GL Compatibility renderer, 1280×720
  viewport, nearest-neighbour texture filtering, physics layer names and a full
  input map (keyboard, mouse, gamepad) including journal and codex actions.
- Autoloads: `EventBus` (typed signals), `GameState` (profile, flags, save schema),
  `DataRegistry` (strict data loading/validation), `SceneRouter` (all transitions).
- `data/classes/classes.json` — all eleven classes with base, secondary and growth
  statistics, weapons, passives, abilities, ultimates and three skill branches each.
- `StatsService` — layered statistic pipeline (base → growth → attributes →
  equipment → passives → buffs → debuffs) with ratio caps and XP curve.
- Main menu with working New Game (Soldier probe), reasoned-disable on Continue,
  and working Quit; on-screen data diagnostics.
- Milestone 0 probe scene with gravity, acceleration, variable jump, coyote time,
  jump buffering, camera smoothing and a live stats/position readout.
- Headless test suite: 92 assertions plus an integration flow test
  (menu → profile → scene change), verified with Godot 4.7.2 headless.
- Planning documentation: game design, story bible, world bible, class design,
  combat design, quest database, asset catalog, technical architecture, folder and
  scene architecture, milestones, risks and conflicts, QA and balancing, test report.

### Known limitations

- No class selection UI yet (Milestone 1); New Game deliberately starts a Soldier.
- No saves yet (Milestone 11); Continue is disabled and says why.
- No art or audio assets; placeholders only.
- Immortal tripling rule applied to flat statistics only — see conflict C-02.

### Notes

- The existing browser build at the repository root was not modified by this
  milestone (conflict C-01).
