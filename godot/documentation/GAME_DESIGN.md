# ECLIPSE: Realms of Eternity — Game Design Document

Version 0.1 (Milestone 0). Engine: Godot 4.7 stable, GDScript.

## 1. One-line pitch

A 2D side-scrolling open-world dark fantasy action RPG: seven broken Seals, seven
connected realms, eleven playable classes and a secret one that rewrites the rules.

## 2. Design pillars

1. **Responsive first.** Movement and attacks answer within a frame; every tuning
   value lives in one place per system.
2. **Class identity over class count.** Ten classes must feel like ten games, not
   ten stat lines.
3. **Connected world, not a level list.** Biomes share borders, shortcuts and
   fast-travel; the map is one geography.
4. **Show, then explain.** Lore arrives through inscriptions, architecture and
   boss behaviour before any exposition dump.
5. **Honest progression.** Every number on the character sheet is traceable to a
   layer (base, growth, attributes, equipment, passive, buff, debuff).

## 3. Core loop

Explore a region → fight its population → complete chapter and side objectives →
earn levels, gear and Seals → unlock the next region and its mechanics → return
with new movement or class tools to reach what was previously gated.

Session-level loop: 15–30 minute chunks that each end with a discovery, a boss
phase or a story beat.

## 4. Scope

| Area | Target for 1.0 |
| --- | --- |
| Biomes | 7 + Dragon's Domain |
| Locations | 40+ distinct scenes, each with content |
| Chapters | 9 |
| Classes | 10 normal + Immortal |
| Level cap | 70 |
| Bosses | 9 major (3 phases where specified) + secret bosses |
| Main missions | 37 |
| Side quests | 70 (10 per realm) |
| Endings | 3 + secret Immortal variant |
| Playtime | 25–35 h first run |

Non-goals for 1.0: multiplayer, procedural worlds, mod support, console
certification, voice acting.

## 5. System ownership

| System | Owner script(s) | Milestone |
| --- | --- | --- |
| Input and movement | `scripts/player/` | 2 |
| Statistics | `scripts/stats/stats_service.gd` | 3 |
| Combat and damage | `scripts/combat/` | 4 |
| Items and crafting | `scripts/inventory/`, `scripts/crafting/` | 5 |
| Quests and dialogue | `scripts/quests/`, `scripts/dialogue/` | 6 |
| Village | `scenes/locations/eternal_kingdom/greenheart/` | 7 |
| Enemies and bosses | `scripts/enemies/`, `scripts/bosses/` | 8 |
| World and events | `scripts/world/`, `scripts/events/` | 9–10 |
| UI, audio, saves | `scripts/ui/`, `scripts/save/` | 11 |

## 6. Difficulty and accessibility defaults

- Three difficulties: Story (enemy damage ×0.6), Standard (×1.0), Eclipse (×1.4,
  bosses gain one extra mechanic).
- Damage numbers, screen shake, flash intensity and particle density are
  separately configurable.
- Input remapping incl. gamepad; no QTE requires frame-perfect input.

## 7. Milestone 0 scope (this build)

Included: project configuration, four autoload services, validated class data for
all eleven classes, the statistic pipeline with layer separation, a main menu
whose buttons all act, a movement probe scene, and a headless test suite.

Deliberately excluded: class selection UI (M1), full controller (M2), combat
(M4), saves (M11), any art or audio assets.

## 8. Definition of "professional quality" for this project

Measured by whether systems interlock: gear changes the character sheet, the
character sheet changes combat outcomes, combat outcomes drive quests, quests change
the world, and the world persists in a save that survives a crash. Feature counts
are not a quality metric.
