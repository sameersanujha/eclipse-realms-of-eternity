# Technical Architecture

Engine: **Godot 4.7 stable** (`4.7.2.stable.official`), GDScript with typed
variables, GL Compatibility renderer (runs on integrated GPUs and in headless CI).

## 1. Global services (autoloads, four only)

| Autoload | Script | Responsibility | Must not |
| --- | --- | --- | --- |
| `EventBus` | `scripts/core/event_bus.gd` | typed cross-system signals | hold state |
| `GameState` | `scripts/core/game_state.gd` | active profile, flags, seals, save schema | load files |
| `DataRegistry` | `scripts/core/data_registry.gd` | load + strictly validate static data | mutate gameplay |
| `SceneRouter` | `scripts/core/scene_router.gd` | all scene transitions | know about gameplay |

Rule: a fifth autoload needs a written justification in this file. Anything that
can be a node, a resource or a signal stays out of the global scope.

## 2. Layers and dependencies

```
data (JSON)  ->  DataRegistry  ->  GameState / systems
Scene nodes  ->  EventBus signals  ->  listeners (HUD, quest log, audio)
Player input ->  controller states ->  combat  ->  damage.gd ->  EventBus
```

No gameplay script reads `Input` outside the input layer; no UI script reads
`GameState` for values it could receive as a signal payload.

## 3. Statistic pipeline

`StatsService` (static, `class_name`) is the only place statistics are computed:

```
base (data) + growth*(level-1) + attributes + equipment + passives + buffs - debuffs
      -> clamp ratio caps -> final
```

Base dictionaries are copied, never mutated. Equipment removal is tested to restore
exact pre-equipment values. See `documentation/CLASS_DESIGN.md` and
`tests/test_runner.gd` (`_test_stat_layers`).

## 4. Data loading and validation

`DataRegistry` loads `data/classes/classes.json` at boot and:

- rejects duplicate ids,
- requires every field in `REQUIRED_CLASS_FIELDS`,
- enforces the Immortal tripling rule,
- requires exactly 11 classes,
- exposes `errors()` which the main menu prints on screen.

A data error is a red banner in the menu, not a silent null. Adding skills, items,
enemies or quests follows the same pattern: schema constant, required-field list,
per-file validation, headless test.

## 5. Save architecture (schema defined now, implemented M11)

`GameState.SAVE_SCHEMA` is the single list of persisted fields; `SAVE_VERSION`
starts at 1 and every migration is a function `v1_to_v2`. Saves are written to
`user://saves/slot_<n>.json` with a `.bak` copy, a checksum and atomic replace
(write temp → verify → rename). No save is written if validation fails. There are
three manual slots, one autosave slot and one checkpoint slot.

## 6. Input architecture (M2)

Input map is declared in `project.godot` with keyboard, mouse and gamepad events.
The controller is a state machine (`Idle, Run, Jump, Fall, Attack, Dodge, Hurt,
WallSlide, Ladder, Swim`) that reads an `InputSnapshot` struct built once per frame,
so the same controller works for keyboard, pad and future touch. Movement constants
exist once, in `player_foundation.gd`'s constant block, promoted to a
`MovementConfig` resource in M2.

## 7. Performance budgets

| Target | Budget |
| --- | --- |
| Frame time | ≤ 8 ms at 1080p on integrated graphics |
| Draw calls | ≤ 350 per scene |
| Active enemies | 18 (spawn/despawn via activation radius) |
| Particles | quality preset dependent; 0 in "low" |
| Memory | ≤ 900 MB resident |

Profiling is done before optimisation (rule: no blind optimisation). The debug
overlay (M22) shows fps, frame time, active entities, AI states and collision
shapes.

## 8. Testing strategy

- Headless unit tests: `godot --headless --path godot res://tests/tests.tscn`
  (92 assertions at M0).
- Headless flow test: `res://tests/smoke_flow.tscn` — menu → New Game → probe.
- Boot check: `godot --headless --path godot --quit-after 120` must print no errors.
- Later milestones add deterministic combat tests with seeded RNG, save round-trip
  tests across scenes, and a boss-phase state machine test.

## 9. Conventions

- Files: `snake_case.gd`, scenes `snake_case.tscn`, ids `snake_case`.
- Types: `class_name` for services/resources; `extends` only for scene scripts.
- One public entry point per system (`start()`, `compute()`, `open()`).
- Errors: `push_error` with the system name and the offending id; never ignore.
- Commits: feature-scoped, with the milestone in the message.
