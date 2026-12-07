# ECLIPSE: Realms of Eternity — Godot project

2D open-world dark fantasy action RPG. This directory is the **Godot 4** build of
the game; the repository root still contains the earlier browser/JS build, which is
left untouched (see `documentation/RISKS_AND_DEPENDENCIES.md`, conflict C-01).

Status: **Milestone 0 — foundation only.** Menu, validated data, statistic pipeline
and a movement probe. No class selection, combat, saves or art yet.

## Requirements

- Godot **4.7 stable** (verified with `4.7.2.stable.official`).

## Run

```bash
godot --path godot            # open/run from the repository root
godot --path godot --editor   # or open this folder in the Godot editor
```

## Test (headless)

```bash
godot --headless --path godot --import
godot --headless --path godot res://tests/tests.tscn        # 92 assertions
godot --headless --path godot res://tests/smoke_flow.tscn   # menu -> New Game -> probe
```

Exit code 0 means every check passed.

## Layout

| Path | Contents |
| --- | --- |
| `data/classes/classes.json` | the eleven playable classes; validated at boot |
| `scenes/menus/main_menu.tscn` | main scene |
| `scenes/core/m0_sandbox.tscn` | milestone 0 movement probe |
| `scripts/core/` | EventBus, GameState, DataRegistry, SceneRouter |
| `scripts/stats/stats_service.gd` | the only statistic calculator |
| `tests/` | headless unit and flow tests |
| `documentation/` | design, story, world, class, combat, quest, asset, architecture, milestone, risk and QA documents |

## Documentation map

- `documentation/GAME_DESIGN.md` — pillars, scope, milestones mapping
- `documentation/STORY_BIBLE.md` — lore, chapters, endings
- `documentation/WORLD_BIBLE.md` — biomes, locations, connections
- `documentation/CLASS_DESIGN.md` — classes, stats, Immortal rules
- `documentation/COMBAT_DESIGN.md` — damage pipeline, statuses, boss framework
- `documentation/QUEST_DATABASE.md` — quest schema, Q001–Q010, side quest plan
- `documentation/ASSET_CATALOG.md` — licence register and art specification
- `documentation/TECHNICAL_ARCHITECTURE.md` — services, layers, save/input design
- `documentation/FOLDER_SCENE_ARCHITECTURE.md` — as-built and target trees
- `documentation/DEVELOPMENT_MILESTONES.md` — acceptance criteria per milestone
- `documentation/RISKS_AND_DEPENDENCIES.md` — open decisions and conflicts
- `documentation/QA_AND_BALANCING.md` — test layers and balancing method
- `documentation/TEST_REPORT.md` — what was actually run and what was not

## Rules this project holds itself to

No buttons without actions, no quests without objectives, no items without
behaviour, no fake saves, no giant scripts, no unverified claims of completion.
