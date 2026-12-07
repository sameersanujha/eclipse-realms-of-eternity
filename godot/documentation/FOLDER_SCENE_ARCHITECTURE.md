# Folder and Scene Architecture

## 1. As-built tree (Milestone 0)

```
godot/
  project.godot
  icon.svg
  data/
    classes/classes.json          # 11 classes, validated at boot
  scenes/
    menus/main_menu.tscn          # running main scene
    core/m0_sandbox.tscn          # M0 movement probe
  scripts/
    core/event_bus.gd             # autoload
    core/game_state.gd            # autoload
    core/data_registry.gd         # autoload
    core/scene_router.gd          # autoload
    core/m0_sandbox.gd
    menus/main_menu.gd
    player/player_foundation.gd   # M0 probe, replaced by full controller in M2
    stats/stats_service.gd        # class_name StatsService
  tests/
    tests.tscn / test_runner.gd   # 92 assertions
    smoke_flow.tscn / smoke_flow.gd / scene_watcher.gd
  documentation/                  # this planning set
```

## 2. Target tree (filled as milestones land)

```
godot/
  assets/{characters,enemies,bosses,npcs,environments,weapons,magic,ui,audio,fonts}
  scenes/
    core/        boot, loading, debug_overlay
    player/      player.tscn, states/
    enemies/     base_enemy.tscn, variants/
    bosses/      boss_base.tscn, <boss>/
    npcs/        npc_base.tscn
    locations/   eternal_kingdom/{greenheart,eclipse_capital,...}, golden_expanse/...
    dungeons/    temple_base.tscn, crypt_base.tscn, ...
    menus/       main_menu, class_select, settings
    ui/          hud, inventory, skill_tree, journal, map, shop, crafting, codex
    effects/     hit_spark, spell_default, level_up
  scripts/
    core/ player/ combat/ stats/ abilities/ inventory/ equipment/ crafting/
    quests/ dialogue/ enemies/ bosses/ world/ events/ save/ ui/ audio/
  data/
    classes/ stats/ skills/ weapons/ items/ enemies/ bosses/ quests/ npcs/
    regions/ events/ combat/ balance/
  levels/
    eternal_kingdom/ golden_expanse/ frostpeak/ undead_lands/ cursed_marsh/
    demon_realm/ void_realm/ dungeons/
```

## 3. Scene contracts

| Scene | Owner | Contract |
| --- | --- | --- |
| `player/player.tscn` | M2 | `CharacterBody2D`; children: `Hitbox`, `Hurtbox`, `Interactor`, `Camera2D`, `AnimationTree`; emits `died`, `damaged`, `interacted` |
| `enemies/base_enemy.tscn` | M8 | state machine + `Perception` Area2D + `LootTable`; data comes from an `EnemyDefinition` resource |
| `bosses/boss_base.tscn` | M8 | `BossController` with `BossPhase` resources, arena hazard hooks, intro/outro animations |
| `scenes/ui/hud.tscn` | M11 | listens to `EventBus` only; never polls gameplay nodes |
| `locations/<region>/<place>.tscn` | M7/M9 | contains `EntryPoints`, `Waypoint`, `EncounterZones`, `Secrets`, `Exits` |
| `dungeons/*_base.tscn` | M8 | modular room slots + `DungeonState` node that tracks keys, doors, mini-boss |

## 4. Reusable components

- `component/health.gd`, `component/hurtbox.gd`, `component/hitbox.gd`
- `component/interactable.gd` (Area2D + prompt label, used by NPCs, chests, shrine)
- `component/waypoint.gd`, `component/encounter_zone.gd`, `component/secret_area.gd`
- `ui/panel_frame.tscn` (9-slice) reused by every window

## 5. Naming and ids

- Scene ids mirror data ids: `greenheart` scene ↔ `greenheart` location entry.
- Signals: past tense (`died`, `opened`, `quest_completed`).
- Node names are unique within a scene where scripts reference them by path.

## 6. Rule: no orphan scenes

Every scene in the tree must be reachable from a running entry point (menu, world
router, or a documented dev test). A scene added for testing lives under `tests/`.
